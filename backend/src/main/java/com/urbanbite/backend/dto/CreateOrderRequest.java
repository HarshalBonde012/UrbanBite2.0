
package com.urbanbite.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public class CreateOrderRequest {

    @NotBlank
    private String customerName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Pattern(
        regexp = "^[0-9]{10}$",
        message = "Phone must be 10 digits"
    )
    private String phone;

    @NotBlank
    private String deliveryAddress;

    // Optional coupon code
    private String couponCode;

    @NotEmpty
    @Valid
    private List<OrderLineRequest> items;

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String v) {
        customerName = v;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String v) {
        email = v;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String v) {
        phone = v;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public void setDeliveryAddress(String v) {
        deliveryAddress = v;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public void setCouponCode(String v) {
        couponCode = v;
    }

    public List<OrderLineRequest> getItems() {
        return items;
    }

    public void setItems(List<OrderLineRequest> v) {
        items = v;
    }

    public static class OrderLineRequest {

        @NotNull
        private Long foodItemId;

        @NotNull
        @Min(1)
        @Max(20)
        private Integer quantity;

        public Long getFoodItemId() {
            return foodItemId;
        }

        public void setFoodItemId(Long v) {
            foodItemId = v;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer v) {
            quantity = v;
        }
    }
}
