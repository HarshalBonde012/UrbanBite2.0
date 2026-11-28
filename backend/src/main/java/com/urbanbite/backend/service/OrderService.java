
package com.urbanbite.backend.service;

import com.urbanbite.backend.dto.CreateOrderRequest;
import com.urbanbite.backend.entity.*;
import com.urbanbite.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final FoodItemRepository foodRepository;
    private final CouponService couponService;

    private static final Set<String> ALLOWED_STATUSES = Set.of(
        "PENDING",
        "CONFIRMED",
        "PREPARING",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
    );

    public OrderService(
            CustomerOrderRepository orderRepository,
            FoodItemRepository foodRepository,
            CouponService couponService) {

        this.orderRepository = orderRepository;
        this.foodRepository = foodRepository;
        this.couponService = couponService;
    }

    // Calculate the final amount using database prices and coupon.
    public BigDecimal calculateTotal(CreateOrderRequest request) {
        return buildOrder(request).getTotalAmount();
    }

    // Existing COD order flow.
    @Transactional
    public CustomerOrder create(CreateOrderRequest request) {

        CustomerOrder order = buildOrder(request);

        order.setPaymentMethod("COD");
        order.setPaymentStatus("PENDING");
        order.setStatus("PENDING");

        return orderRepository.save(order);
    }

    // Create an order waiting for Razorpay payment.
    @Transactional
    public CustomerOrder createOnlinePaymentOrder(
            CreateOrderRequest request,
            String razorpayOrderId) {

        CustomerOrder order = buildOrder(request);

        order.setPaymentMethod("RAZORPAY");
        order.setPaymentStatus("PENDING");
        order.setRazorpayOrderId(razorpayOrderId);
        order.setStatus("PENDING_PAYMENT");

        return orderRepository.save(order);
    }

    // Common order-building logic for COD and online payments.
    private CustomerOrder buildOrder(CreateOrderRequest request) {

        CustomerOrder order = new CustomerOrder();

        order.setCustomerName(request.getCustomerName().trim());
        order.setEmail(request.getEmail().trim().toLowerCase());
        order.setPhone(request.getPhone().trim());
        order.setDeliveryAddress(request.getDeliveryAddress().trim());

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CreateOrderRequest.OrderLineRequest line : request.getItems()) {

            if (line.getQuantity() <= 0) {
                throw new IllegalArgumentException(
                    "Quantity must be greater than zero."
                );
            }

            FoodItem food = foodRepository.findById(line.getFoodItemId())
                .orElseThrow(() -> new IllegalArgumentException(
                    "A selected food item was not found."
                ));

            if (!food.isAvailable()) {
                throw new IllegalArgumentException(
                    food.getName() + " is currently unavailable."
                );
            }

            BigDecimal lineTotal = food.getPrice()
                .multiply(BigDecimal.valueOf(line.getQuantity()));

            subtotal = subtotal.add(lineTotal);

            OrderItem item = new OrderItem();

            item.setFoodItemId(food.getId());
            item.setFoodName(food.getName());
            item.setPrice(food.getPrice());
            item.setQuantity(line.getQuantity());
            item.setLineTotal(lineTotal);

            order.addItem(item);
        }

        BigDecimal delivery = new BigDecimal("40.00");
        BigDecimal discount = BigDecimal.ZERO;

        String couponCode = request.getCouponCode();

        if (couponCode != null && !couponCode.isBlank()) {

            Map<String, Object> result =
                couponService.validateCoupon(couponCode, subtotal);

            discount = (BigDecimal) result.get("discountAmount");

            order.setCouponCode((String) result.get("code"));
        }

        order.setSubtotal(subtotal);
        order.setDeliveryFee(delivery);
        order.setDiscountAmount(discount);

        order.setTotalAmount(
            subtotal.add(delivery).subtract(discount)
        );

        return order;
    }

    public List<CustomerOrder> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public CustomerOrder updateOrderStatus(Long orderId, String status) {

        if (status == null) {
            throw new IllegalArgumentException("Status is required.");
        }

        String normalizedStatus = status.trim().toUpperCase();

        if (!ALLOWED_STATUSES.contains(normalizedStatus)) {
            throw new IllegalArgumentException("Invalid order status.");
        }

        CustomerOrder order = orderRepository.findById(orderId)
            .orElseThrow(() -> new IllegalArgumentException(
                "Order not found."
            ));

        order.setStatus(normalizedStatus);

        return orderRepository.save(order);
    }
}
