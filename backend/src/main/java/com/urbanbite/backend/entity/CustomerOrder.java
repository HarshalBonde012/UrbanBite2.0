
package com.urbanbite.backend.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer_orders")
public class CustomerOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String customerName;
    private String email;
    private String phone;

    @Column(length = 1000)
    private String deliveryAddress;

    private BigDecimal subtotal;
    private BigDecimal deliveryFee;

    private String couponCode;

    @Column(precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    private BigDecimal totalAmount;

    private String status = "PENDING";

    // Payment details
    private String paymentMethod = "COD";

    private String paymentStatus = "PENDING";

    @Column(unique = true)
    private String razorpayOrderId;

    private String razorpayPaymentId;

    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(
        mappedBy = "order",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<OrderItem> items = new ArrayList<>();

    public CustomerOrder() {}

    public void addItem(OrderItem item) {
        items.add(item);
        item.setOrder(this);
    }

    public Long getId() { return id; }
    public String getCustomerName() { return customerName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getDeliveryAddress() { return deliveryAddress; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public String getCouponCode() { return couponCode; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public String getStatus() { return status; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getPaymentStatus() { return paymentStatus; }
    public String getRazorpayOrderId() { return razorpayOrderId; }
    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<OrderItem> getItems() { return items; }

    public void setCustomerName(String v) { customerName = v; }
    public void setEmail(String v) { email = v; }
    public void setPhone(String v) { phone = v; }
    public void setDeliveryAddress(String v) { deliveryAddress = v; }
    public void setSubtotal(BigDecimal v) { subtotal = v; }
    public void setDeliveryFee(BigDecimal v) { deliveryFee = v; }
    public void setCouponCode(String v) { couponCode = v; }
    public void setDiscountAmount(BigDecimal v) { discountAmount = v; }
    public void setTotalAmount(BigDecimal v) { totalAmount = v; }
    public void setStatus(String v) { status = v; }
    public void setPaymentMethod(String v) { paymentMethod = v; }
    public void setPaymentStatus(String v) { paymentStatus = v; }
    public void setRazorpayOrderId(String v) { razorpayOrderId = v; }
    public void setRazorpayPaymentId(String v) { razorpayPaymentId = v; }
}
