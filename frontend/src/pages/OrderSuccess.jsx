
import { Link, useLocation } from 'react-router-dom';

export default function OrderSuccess() {

  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <main className="success-page">
        <section className="success-card">
          <h1>Order details unavailable.</h1>

          <Link to="/menu" className="button button-dark">
            Back to Menu
          </Link>
        </section>
      </main>
    );
  }

  const discount = Number(order.discountAmount || 0);
  const hasCoupon = order.couponCode && discount > 0;

  const isOnlinePayment =
    order.paymentMethod === 'RAZORPAY';

  const paymentMethod = isOnlinePayment
    ? 'Online Payment (Razorpay)'
    : 'Cash on Delivery';

  const paymentStatus =
    order.paymentStatus ||
    (isOnlinePayment ? 'PAID' : 'PENDING');

  return (
    <main className="success-page">

      <section className="success-card order-success-card">

        <div className="success-icon">✓</div>

        <label>ORDER CONFIRMED</label>

        <h1>Thank you!</h1>

        <p>
          Your order has been received.
          We'll start preparing it fresh.
        </p>

        <div className="success-number">
          Order ID <b>#{order.id}</b>
        </div>

        <div className="success-order-details">

          <h2>Order Summary</h2>

          {(order.items || []).map((item, index) => (

            <div className="success-item" key={item.id || index}>

              <div>
                <strong>{item.foodName || item.name}</strong>
                <small>Quantity: {item.quantity}</small>
              </div>

              <b>
                ₹{Number(item.lineTotal || 0).toFixed(2)}
              </b>

            </div>

          ))}

          <div className="success-total-row">
            <span>Subtotal</span>
            <span>
              ₹{Number(order.subtotal || 0).toFixed(2)}
            </span>
          </div>

          <div className="success-total-row">
            <span>Delivery Fee</span>
            <span>
              ₹{Number(order.deliveryFee || 0).toFixed(2)}
            </span>
          </div>

          {/* Coupon Details */}
          {hasCoupon && (
            <>
              <div className="success-total-row">
                <span>Coupon Applied</span>

                <strong className="coupon-discount">
                  {order.couponCode}
                </strong>
              </div>

              <div className="success-total-row">
                <span>Discount</span>

                <strong className="coupon-discount">
                  -₹{discount.toFixed(2)}
                </strong>
              </div>
            </>
          )}

          <div className="success-grand-total">
            <strong>Total Amount</strong>

            <strong>
              ₹{Number(order.totalAmount || 0).toFixed(2)}
            </strong>
          </div>

          {/* Coupon Confirmation */}
          {hasCoupon && (
            <div className="coupon-success">
              ✓ Coupon {order.couponCode} applied successfully!
              You saved ₹{discount.toFixed(2)}.
            </div>
          )}

          {/* Payment Details */}
          <div className="success-payment">
            <span>Payment Method</span>
            <strong>{paymentMethod}</strong>
          </div>

          <div className="success-payment">
            <span>Payment Status</span>
            <strong>{paymentStatus}</strong>
          </div>

          {isOnlinePayment && order.razorpayPaymentId && (
            <div className="success-payment">
              <span>Razorpay Payment ID</span>
              <strong>{order.razorpayPaymentId}</strong>
            </div>
          )}

          <div className="success-status">
            <span>Order Status</span>
            <strong>{order.status || 'PENDING'}</strong>
          </div>

        </div>

        <Link className="button button-dark" to="/menu">
          Continue Shopping
        </Link>

      </section>

    </main>
  );
}
