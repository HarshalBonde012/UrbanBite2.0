
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE, getUser, getToken } from '../api';

const TRACKING_STEPS = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'PREPARING', label: 'Preparing' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { status: 'DELIVERED', label: 'Delivered' }
];

function OrderTracking({ status }) {
  const currentStatus = status || 'PENDING';

  if (currentStatus === 'CANCELLED') {
    return (
      <div className="order-tracking cancelled">
        <h4>Order Cancelled</h4>
        <p>This order has been cancelled.</p>
      </div>
    );
  }

  const currentIndex = TRACKING_STEPS.findIndex(
    step => step.status === currentStatus
  );

  return (
    <div className="order-tracking">
      <h4>Order Tracking</h4>

      <div className="tracking-steps">
        {TRACKING_STEPS.map((step, index) => {
          const completed = index <= currentIndex;
          const active = index === currentIndex;

          return (
            <div
              className={`tracking-step ${completed ? 'completed' : ''} ${active ? 'active' : ''}`}
              key={step.status}
            >
              <div className="tracking-indicator">
                {completed ? '✓' : index + 1}
              </div>

              <div className="tracking-label">
                <strong>{step.label}</strong>
                {active && <small>Current status</small>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const user = getUser() || {};

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadOrders(showLoader = false) {
      if (!user.email) {
        if (isMounted) {
          setError('Customer email is unavailable.');
          setLoading(false);
        }
        return;
      }

      if (showLoader && isMounted) {
        setLoading(true);
      }

      try {
        const token = getToken();

        const response = await fetch(
          `${API_BASE}/api/orders/customer?email=${encodeURIComponent(user.email)}`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {}
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load your orders.');
        }

        const data = await response.json();

        if (isMounted) {
          setOrders(Array.isArray(data) ? data : []);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Something went wrong.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadOrders(true);

    // Refresh order status every 15 seconds
    const intervalId = setInterval(() => {
      loadOrders(false);
    }, 15000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [user.email]);

  function logout() {
    sessionStorage.removeItem('urbanbiteToken');
    sessionStorage.removeItem('urbanbiteUser');
    navigate('/login');
  }

  function formatDate(date) {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  function money(value) {
    return `₹${Number(value || 0).toFixed(2)}`;
  }

  function formatStatus(status) {
    return (status || 'PENDING').replaceAll('_', ' ');
  }

  return (
    <div className="inner-page">

      <header className="inner-nav">
        <Link to="/" className="brand">
          <span className="brand-symbol">U</span>
          <span>
            <b>urbanbite<span>.</span></b>
            <small>FOOD · MADE FRESH</small>
          </span>
        </Link>

        <Link to="/menu">Our menu</Link>
      </header>

      <main className="profile-wrap">

        <div className="page-intro">
          <label>YOUR URBANBITE ACCOUNT</label>
          <h1>My <em>profile.</em></h1>
          <p>Manage your account and track your orders.</p>
        </div>

        {/* Customer Profile */}
        <section className="profile-card">

          <div className="profile-avatar">
            {(user.fullName || 'U').charAt(0).toUpperCase()}
          </div>

          <h2>{user.fullName || 'UrbanBite customer'}</h2>
          <p className="profile-role">CUSTOMER ACCOUNT</p>

          <div className="profile-detail">
            <small>EMAIL ADDRESS</small>
            <b>{user.email || 'Not available'}</b>
          </div>

          <div className="profile-detail">
            <small>PHONE NUMBER</small>
            <b>{user.phone || 'Not provided'}</b>
          </div>

          <button
            className="button button-dark full-button"
            onClick={logout}
          >
            Sign out
          </button>

        </section>

        {/* Customer Order History */}
        <section className="my-orders-section">

          <div className="orders-heading">
            <div>
              <label>YOUR RECENT PURCHASES</label>
              <h2>My <em>orders.</em></h2>
            </div>

            <span>{orders.length} Orders</span>
          </div>

          {loading && (
            <p className="orders-message">
              Loading your orders...
            </p>
          )}

          {!loading && error && (
            <p className="orders-message orders-error">
              {error}
            </p>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="orders-empty">
              <h3>No orders yet.</h3>
              <p>
                Your delicious journey starts with your first order.
              </p>

              <Link to="/menu" className="button button-dark">
                Explore menu
              </Link>
            </div>
          )}

          {!loading && !error && orders.map(order => (

            <article className="my-order-card" key={order.id}>

              {/* Order Header */}
              <div className="my-order-top">
                <div>
                  <small>ORDER ID</small>
                  <strong>#{order.id}</strong>
                </div>

                <span className="order-status">
                  {formatStatus(order.status)}
                </span>
              </div>

              <p className="order-date">
                Placed on {formatDate(order.createdAt)}
              </p>

              {/* Live Order Tracking */}
              <OrderTracking status={order.status} />

              {/* Ordered Items */}
              <div className="my-order-items">
                <h4>Order Items</h4>

                {(order.items || []).map((item, index) => (
                  <div
                    className="my-order-item"
                    key={item.id || index}
                  >
                    <div>
                      <strong>{item.foodName}</strong>
                      <small>Quantity: {item.quantity}</small>
                    </div>

                    <b>{money(item.lineTotal)}</b>
                  </div>
                ))}
              </div>

              {/* Price Details */}
              <div className="my-order-total">
                <span>Subtotal</span>
                <strong>{money(order.subtotal)}</strong>
              </div>

              <div className="my-order-total">
                <span>Delivery Fee</span>
                <strong>{money(order.deliveryFee)}</strong>
              </div>

              {Number(order.discountAmount) > 0 && (
                <div className="my-order-total">
                  <span>
                    Discount {order.couponCode
                      ? `(${order.couponCode})`
                      : ''}
                  </span>
                  <strong className="coupon-discount">
                    -{money(order.discountAmount)}
                  </strong>
                </div>
              )}

              <div className="my-order-total">
                <span>Total Amount</span>
                <strong>{money(order.totalAmount)}</strong>
              </div>

              {/* Payment Details */}
              <div className="my-order-total">
                <span>Payment Method</span>
                <strong>
                  {order.paymentMethod === 'RAZORPAY'
                    ? 'Online Payment (Razorpay)'
                    : 'Cash on Delivery'}
                </strong>
              </div>

              <div className="my-order-total">
                <span>Payment Status</span>
                <strong>{formatStatus(order.paymentStatus)}</strong>
              </div>

              {order.razorpayPaymentId && (
                <div className="my-order-total">
                  <span>Payment ID</span>
                  <strong>{order.razorpayPaymentId}</strong>
                </div>
              )}

            </article>
          ))}

        </section>
      </main>
    </div>
  );
}
