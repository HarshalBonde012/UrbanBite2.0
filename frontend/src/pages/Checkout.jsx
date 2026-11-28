
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  API_BASE,
  getCart,
  getUser,
  getToken,
  saveCart
} from '../api';

// Load Razorpay Checkout script
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const navigate = useNavigate();

  const cart = getCart();
  const user = getUser() || {};

  const [form, setForm] = useState({
    customerName: user.fullName || '',
    email: user.email || '',
    phone: user.phone || '',
    deliveryAddress: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('COD');

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // Calculate subtotal
  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [cart]
  );

  // Delivery charges
  const delivery = cart.length ? 40 : 0;

  // Coupon discount
  const discount = appliedCoupon
    ? Number(appliedCoupon.discountAmount)
    : 0;

  // Final total
  const total = Math.max(0, subtotal + delivery - discount);

  // Handle form changes
  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Handle coupon input
  const handleCouponChange = (e) => {
    setCouponCode(e.target.value);
    setAppliedCoupon(null);
    setCouponMessage('');
    setCouponError('');
  };

  // Create common order payload
  function getOrderPayload() {
    return {
      ...form,
      couponCode: appliedCoupon?.code || null,
      items: cart.map((item) => ({
        foodItemId: Number(item.id),
        quantity: Number(item.quantity)
      }))
    };
  }

  // Apply coupon
  async function applyCoupon() {
    setCouponMessage('');
    setCouponError('');

    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    setCouponLoading(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/coupons/validate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            code: couponCode.trim(),
            subtotal: subtotal.toFixed(2)
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to apply coupon.'
        );
      }

      setAppliedCoupon(data);
      setCouponCode(data.code);
      setCouponMessage(
        data.message || 'Coupon applied successfully.'
      );

    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message || 'Invalid coupon code.');
    } finally {
      setCouponLoading(false);
    }
  }

  // Remove coupon
  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponMessage('');
    setCouponError('');
  }

  // Place COD order
  async function placeCODOrder(payload, token) {
    const response = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to place order.'
      );
    }

    saveCart([]);

    navigate('/order-success', {
      state: { order: data }
    });
  }

  // Start Razorpay online payment
  async function startOnlinePayment(payload, token) {
    // Load Razorpay checkout
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error(
        'Unable to load payment gateway. Please try again.'
      );
    }

    // Create Razorpay order from backend
    const createResponse = await fetch(
      `${API_BASE}/api/payments/create-order`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      }
    );

    const paymentOrder = await createResponse
      .json()
      .catch(() => ({}));

    if (!createResponse.ok) {
      throw new Error(
        paymentOrder.message ||
        'Unable to create online payment.'
      );
    }

    // Open Razorpay Checkout and wait for verification
    return new Promise((resolve, reject) => {
      const options = {
        key: paymentOrder.keyId,

        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: 'UrbanBite',
        description: 'Food Order Payment',

        order_id: paymentOrder.razorpayOrderId,

        prefill: {
          name: form.customerName,
          email: form.email,
          contact: form.phone
        },

        notes: {
          address: form.deliveryAddress
        },

        theme: {
          color: '#202020'
        },

        handler: async function (razorpayResponse) {
          try {
            // Verify payment on backend
            const verifyResponse = await fetch(
              `${API_BASE}/api/payments/verify`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(razorpayResponse)
              }
            );

            const verifyData = await verifyResponse
              .json()
              .catch(() => ({}));

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message ||
                'Payment verification failed.'
              );
            }

            // Build success page order data
            const confirmedOrder = {
              id: verifyData.orderId || paymentOrder.localOrderId,

              customerName: form.customerName,
              email: form.email,
              phone: form.phone,
              deliveryAddress: form.deliveryAddress,

              subtotal: subtotal,
              deliveryFee: delivery,
              discountAmount: discount,
              couponCode: appliedCoupon?.code || null,

              totalAmount: Number(paymentOrder.amount) / 100,

              paymentMethod: 'RAZORPAY',
              paymentStatus: 'PAID',
              status: 'PENDING',
              razorpayPaymentId: razorpayResponse.razorpay_payment_id,

              items: cart.map((item) => ({
                foodItemId: Number(item.id),
                foodName: item.name,
                price: Number(item.price),
                quantity: Number(item.quantity),
                lineTotal:
                  Number(item.price) * Number(item.quantity)
              }))
            };

            resolve(confirmedOrder);

          } catch (err) {
            reject(err);
          }
        },

        modal: {
          ondismiss: function () {
            reject(
              new Error('Payment cancelled. Your cart is still saved.')
            );
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function (response) {
        const description =
          response.error?.description ||
          'Payment failed. Please try again.';

        reject(new Error(description));
      });

      razorpay.open();
    });
  }

  // Main checkout handler
  async function placeOrder(e) {
    e.preventDefault();

    setError('');

    if (!cart.length) {
      setError('Your cart is empty.');
      return;
    }

    const token = getToken();

    if (!token) {
      setError('Please login before placing your order.');
      return;
    }

    setLoading(true);

    try {
      const payload = getOrderPayload();

      if (paymentMethod === 'COD') {
        await placeCODOrder(payload, token);
      } else {
        const confirmedOrder = await startOnlinePayment(
          payload,
          token
        );

        // Clear cart only after successful backend verification
        saveCart([]);

        navigate('/order-success', {
          state: { order: confirmedOrder }
        });
      }

    } catch (err) {
      setError(
        err.message || 'Unable to complete your order.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Empty cart screen
  if (!cart.length) {
    return (
      <div className="empty-state">
        <h1>Your cart is empty.</h1>

        <p>
          Choose a few favourites before checkout.
        </p>

        <Link className="button button-dark" to="/menu">
          Browse menu
        </Link>
      </div>
    );
  }

  return (
    <div className="inner-page">

      {/* Navigation */}
      <header className="inner-nav">
        <Link to="/" className="brand">
          <span className="brand-symbol">U</span>

          <span>
            <b>
              urbanbite<span>.</span>
            </b>

            <small>FOOD · MADE FRESH</small>
          </span>
        </Link>

        <Link to="/menu">
          ← Back to menu
        </Link>
      </header>

      <main className="checkout-wrap">

        {/* Page Introduction */}
        <div className="page-intro">
          <label>ALMOST THERE</label>

          <h1>Checkout.</h1>

          <p>
            Just a few details and your meal is on its way.
          </p>
        </div>

        <div className="checkout-layout">

          {/* Delivery Form */}
          <form
            className="checkout-form"
            onSubmit={placeOrder}
          >
            <h2>Delivery details</h2>

            <label>
              Full name

              <input
                type="text"
                name="customerName"
                value={form.customerName}
                onChange={change}
                required
              />
            </label>

            <label>
              Email address

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={change}
                required
              />
            </label>

            <label>
              Phone number

              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={change}
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />
            </label>

            <label>
              Delivery address

              <textarea
                name="deliveryAddress"
                rows="4"
                value={form.deliveryAddress}
                onChange={change}
                required
                placeholder="House / flat, street, area, city, PIN code"
              />
            </label>

            {/* Payment Method Selection */}
            <div className="payment-note">
              <span>PAYMENT METHOD</span>

              <h3>Choose how you want to pay</h3>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="RAZORPAY"
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />

                <span>
                  <strong>Pay Online</strong>
                  <small>
                    UPI · Credit Card · Debit Card · Net Banking
                  </small>
                </span>
              </label>
            </div>

            {error && (
              <p className="form-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="button button-dark full-button"
              disabled={loading || couponLoading}
            >
              {loading
                ? 'Please wait…'
                : paymentMethod === 'COD'
                  ? `Place order · ₹${total.toFixed(2)}`
                  : `Pay online · ₹${total.toFixed(2)}`}
            </button>

            {paymentMethod === 'RAZORPAY' && (
              <p className="payment-security-note">
                Secure online payment powered by Razorpay.
              </p>
            )}

          </form>

          {/* Order Summary */}
          <aside className="order-summary">

            <h2>Your order</h2>

            {cart.map((item, index) => (
              <div
                className="summary-item"
                key={item.id || index}
              >
                <span>
                  {item.name}{' '}
                  <small>× {item.quantity}</small>
                </span>

                <b>
                  ₹
                  {(
                    Number(item.price) *
                    Number(item.quantity)
                  ).toFixed(2)}
                </b>
              </div>
            ))}

            <div className="summary-row">
              <span>Subtotal</span>
              <b>₹{subtotal.toFixed(2)}</b>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <b>₹{delivery.toFixed(2)}</b>
            </div>

            {/* Coupon Section */}
            <div className="coupon-section">
              <h3>Have a coupon?</h3>

              <div className="coupon-input-row">
                <input
                  type="text"
                  value={couponCode}
                  onChange={handleCouponChange}
                  placeholder="Enter coupon code"
                  disabled={couponLoading || !!appliedCoupon}
                />

                {!appliedCoupon ? (
                  <button
                    type="button"
                    className="button button-dark"
                    onClick={applyCoupon}
                    disabled={couponLoading}
                  >
                    {couponLoading ? 'Checking...' : 'Apply'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="button button-dark"
                    onClick={removeCoupon}
                  >
                    Remove
                  </button>
                )}
              </div>

              {couponMessage && (
                <p className="coupon-success">
                  ✓ {couponMessage}
                </p>
              )}

              {couponError && (
                <p className="coupon-error">
                  {couponError}
                </p>
              )}
            </div>

            {appliedCoupon && (
              <div className="summary-row">
                <span>
                  Discount ({appliedCoupon.code})
                </span>

                <b className="coupon-discount">
                  -₹{discount.toFixed(2)}
                </b>
              </div>
            )}

            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

          </aside>

        </div>
      </main>
    </div>
  );
}
