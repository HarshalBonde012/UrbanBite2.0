
package com.urbanbite.backend.service;

import com.urbanbite.backend.entity.Coupon;
import com.urbanbite.backend.repository.CouponRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    @Transactional
    public Coupon createCoupon(Coupon coupon) {
        normalizeAndValidate(coupon);

        if (couponRepository.existsByCodeIgnoreCase(coupon.getCode())) {
            throw new IllegalArgumentException("Coupon code already exists.");
        }

        return couponRepository.save(coupon);
    }

    @Transactional
    public Coupon updateCoupon(Long id, Coupon updated) {
        Coupon existing = couponRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Coupon not found."));

        normalizeAndValidate(updated);

        couponRepository.findByCodeIgnoreCase(updated.getCode())
            .filter(c -> !c.getId().equals(id))
            .ifPresent(c -> {
                throw new IllegalArgumentException("Coupon code already exists.");
            });

        existing.setCode(updated.getCode());
        existing.setDiscountType(updated.getDiscountType());
        existing.setDiscountValue(updated.getDiscountValue());
        existing.setMinOrderAmount(updated.getMinOrderAmount());
        existing.setMaxDiscountAmount(updated.getMaxDiscountAmount());
        existing.setExpiryDate(updated.getExpiryDate());
        existing.setActive(updated.isActive());

        return couponRepository.save(existing);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new IllegalArgumentException("Coupon not found.");
        }

        couponRepository.deleteById(id);
    }

    @Transactional
    public Coupon toggleCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Coupon not found."));

        coupon.setActive(!coupon.isActive());

        return couponRepository.save(coupon);
    }

    public Map<String, Object> validateCoupon(
            String code, BigDecimal subtotal) {

        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Enter a coupon code.");
        }

        if (subtotal == null || subtotal.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Invalid order amount.");
        }

        Coupon coupon = couponRepository.findByCodeIgnoreCase(code.trim())
            .orElseThrow(() -> new IllegalArgumentException("Invalid coupon code."));

        if (!coupon.isActive()) {
            throw new IllegalArgumentException("This coupon is inactive.");
        }

        if (coupon.getExpiryDate() != null
                && coupon.getExpiryDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("This coupon has expired.");
        }

        if (subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new IllegalArgumentException(
                "Minimum order amount is ₹" + coupon.getMinOrderAmount()
            );
        }

        BigDecimal discount;

        if ("PERCENTAGE".equals(coupon.getDiscountType())) {
            discount = subtotal
                .multiply(coupon.getDiscountValue())
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

            if (coupon.getMaxDiscountAmount() != null) {
                discount = discount.min(coupon.getMaxDiscountAmount());
            }

        } else {
            discount = coupon.getDiscountValue();
        }

        discount = discount.min(subtotal)
            .setScale(2, RoundingMode.HALF_UP);

        return Map.of(
            "code", coupon.getCode(),
            "discountAmount", discount,
            "message", "Coupon applied successfully."
        );
    }

    private void normalizeAndValidate(Coupon coupon) {
        if (coupon.getCode() == null || coupon.getCode().isBlank()) {
            throw new IllegalArgumentException("Coupon code is required.");
        }

        coupon.setCode(coupon.getCode().trim().toUpperCase());

        if (coupon.getDiscountType() == null) {
            throw new IllegalArgumentException("Discount type is required.");
        }

        coupon.setDiscountType(coupon.getDiscountType().trim().toUpperCase());

        if (!List.of("PERCENTAGE", "FIXED").contains(coupon.getDiscountType())) {
            throw new IllegalArgumentException("Discount type must be PERCENTAGE or FIXED.");
        }

        if (coupon.getDiscountValue() == null
                || coupon.getDiscountValue().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Discount value must be greater than zero.");
        }

        if ("PERCENTAGE".equals(coupon.getDiscountType())
                && coupon.getDiscountValue().compareTo(new BigDecimal("100")) > 0) {
            throw new IllegalArgumentException("Percentage discount cannot exceed 100.");
        }

        if (coupon.getMinOrderAmount() == null) {
            coupon.setMinOrderAmount(BigDecimal.ZERO);
        }

        if (coupon.getMinOrderAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Minimum order amount cannot be negative.");
        }

        if (coupon.getMaxDiscountAmount() != null
                && coupon.getMaxDiscountAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Maximum discount must be greater than zero.");
        }
    }
}
