
package com.urbanbite.backend.service;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import com.urbanbite.backend.dto.CreateOrderRequest;
import com.urbanbite.backend.entity.CustomerOrder;
import com.urbanbite.backend.repository.CustomerOrderRepository;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    private final RazorpayClient razorpayClient;
    private final OrderService orderService;
    private final CustomerOrderRepository orderRepository;

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    public PaymentService(
            RazorpayClient razorpayClient,
            OrderService orderService,
            CustomerOrderRepository orderRepository) {

        this.razorpayClient = razorpayClient;
        this.orderService = orderService;
        this.orderRepository = orderRepository;
    }

    // Create Razorpay Payment Order
    public Map<String, Object> createPaymentOrder(
            CreateOrderRequest request,
            String authenticatedEmail) {

        try {

            if (authenticatedEmail == null ||
                    authenticatedEmail.isBlank()) {

                throw new IllegalArgumentException(
                        "User authentication is required.");
            }

            if (request == null) {
                throw new IllegalArgumentException(
                        "Order details are required.");
            }

            if (request.getEmail() != null &&
                    !request.getEmail().isBlank() &&
                    !authenticatedEmail.equalsIgnoreCase(
                            request.getEmail().trim())) {

                throw new IllegalArgumentException(
                        "Customer email does not match logged-in user.");
            }

            // Always use authenticated user's email
            request.setEmail(authenticatedEmail);

            BigDecimal total = orderService.calculateTotal(request);

            if (total.compareTo(new BigDecimal("1.00")) < 0) {
                throw new IllegalArgumentException(
                        "Minimum payment amount is ₹1.");
            }

            long amountInPaise = total
                    .movePointRight(2)
                    .longValueExact();

            String receipt = "UB" +
                    UUID.randomUUID().toString().replace("-", "");

            JSONObject orderRequest = new JSONObject();

            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", receipt);

            JSONObject notes = new JSONObject();
            notes.put("project", "UrbanBite");

            orderRequest.put("notes", notes);

            Order razorpayOrder = razorpayClient.orders.create(orderRequest);

            String razorpayOrderId = razorpayOrder.get("id");

            CustomerOrder savedOrder = orderService.createOnlinePaymentOrder(
                    request,
                    razorpayOrderId);

            return Map.of(
                    "keyId", keyId,
                    "razorpayOrderId", razorpayOrderId,
                    "amount", amountInPaise,
                    "currency", "INR",
                    "localOrderId", savedOrder.getId());

        } catch (RazorpayException e) {

            throw new IllegalStateException(
                    "Unable to create Razorpay payment order.",
                    e);
        }
    }

    // Verify Razorpay Payment
    @Transactional
    public Map<String, Object> verifyPayment(
            Map<String, String> paymentData,
            String authenticatedEmail) {

        try {

            String razorpayOrderId = paymentData.get("razorpay_order_id");

            String razorpayPaymentId = paymentData.get("razorpay_payment_id");

            String razorpaySignature = paymentData.get("razorpay_signature");

            if (razorpayOrderId == null ||
                    razorpayPaymentId == null ||
                    razorpaySignature == null ||
                    razorpayOrderId.isBlank() ||
                    razorpayPaymentId.isBlank() ||
                    razorpaySignature.isBlank()) {

                throw new IllegalArgumentException(
                        "Payment verification details are missing.");
            }

            CustomerOrder order = orderRepository
                    .findByRazorpayOrderId(razorpayOrderId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Order not found."));

            // Check logged-in customer ownership
            if (authenticatedEmail == null ||
                    !order.getEmail().equalsIgnoreCase(authenticatedEmail)) {

                throw new IllegalArgumentException(
                        "You are not authorized to verify this order.");
            }

            // Prevent duplicate verification
            if ("PAID".equals(order.getPaymentStatus())) {

                if (razorpayPaymentId.equals(
                        order.getRazorpayPaymentId())) {

                    return Map.of(
                            "success", true,
                            "message", "Payment already verified.",
                            "orderId", order.getId());
                }

                throw new IllegalArgumentException(
                        "This order has already been paid.");
            }

            // Verify Razorpay signature
            JSONObject options = new JSONObject();

            options.put(
                    "razorpay_order_id",
                    order.getRazorpayOrderId());

            options.put(
                    "razorpay_payment_id",
                    razorpayPaymentId);

            options.put(
                    "razorpay_signature",
                    razorpaySignature);

            boolean verified = Utils.verifyPaymentSignature(options, keySecret);

            if (!verified) {
                throw new IllegalArgumentException(
                        "Invalid payment signature.");
            }

            // Fetch actual payment details from Razorpay
            Payment payment = razorpayClient.payments.fetch(razorpayPaymentId);

            String paymentOrderId = payment.get("order_id");

            String paymentStatus = payment.get("status");

            String currency = payment.get("currency");

            Object amountValue = payment.get("amount");

            if (!(amountValue instanceof Number)) {
                throw new IllegalArgumentException(
                        "Invalid payment amount received from Razorpay.");
            }

            long paidAmount = ((Number) amountValue).longValue();

            long expectedAmount = order.getTotalAmount()
                    .movePointRight(2)
                    .longValueExact();

            // Confirm payment belongs to this Razorpay order
            if (!order.getRazorpayOrderId().equals(paymentOrderId)) {
                throw new IllegalArgumentException(
                        "Payment order ID mismatch.");
            }

            // Confirm amount
            if (paidAmount != expectedAmount) {
                throw new IllegalArgumentException(
                        "Payment amount mismatch.");
            }

            // Confirm currency
            if (!"INR".equalsIgnoreCase(currency)) {
                throw new IllegalArgumentException(
                        "Invalid payment currency.");
            }

            // Only captured payments can confirm an order
            if (!"captured".equalsIgnoreCase(paymentStatus)) {
                throw new IllegalArgumentException(
                        "Payment is not captured yet.");
            }

            order.setRazorpayPaymentId(razorpayPaymentId);
            order.setPaymentStatus("PAID");
            order.setStatus("PENDING");

            orderRepository.save(order);

            return Map.of(
                    "success", true,
                    "message", "Payment verified successfully.",
                    "orderId", order.getId());

        } catch (RazorpayException e) {

            throw new IllegalStateException(
                    "Payment verification failed.",
                    e);
        }
    }
}
