
package com.urbanbite.backend.controller;

import com.urbanbite.backend.entity.Coupon;
import com.urbanbite.backend.service.CouponService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class CouponController {

    private final CouponService couponService;

    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // Customer: Validate coupon
    @PostMapping("/api/coupons/validate")
    public ResponseEntity<?> validateCoupon(
            @RequestBody Map<String, String> request) {
        try {
            String code = request.get("code");
            BigDecimal subtotal = new BigDecimal(request.get("subtotal"));

            return ResponseEntity.ok(
                couponService.validateCoupon(code, subtotal)
            );

        } catch (IllegalArgumentException | NullPointerException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Enter a valid coupon code and order amount.")
            );
        }
    }

    // Admin: Get all coupons
    @GetMapping("/api/admin/coupons")
    public ResponseEntity<?> getAllCoupons() {
        return ResponseEntity.ok(couponService.getAllCoupons());
    }

    // Admin: Create coupon
    @PostMapping("/api/admin/coupons")
    public ResponseEntity<?> createCoupon(@RequestBody Coupon coupon) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(couponService.createCoupon(coupon));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", ex.getMessage())
            );
        }
    }

    // Admin: Update coupon
    @PutMapping("/api/admin/coupons/{id}")
    public ResponseEntity<?> updateCoupon(
            @PathVariable Long id,
            @RequestBody Coupon coupon) {
        try {
            return ResponseEntity.ok(
                couponService.updateCoupon(id, coupon)
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", ex.getMessage())
            );
        }
    }

    // Admin: Activate / Deactivate coupon
    @PatchMapping("/api/admin/coupons/{id}/toggle")
    public ResponseEntity<?> toggleCoupon(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(couponService.toggleCoupon(id));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", ex.getMessage())
            );
        }
    }

    // Admin: Delete coupon
    @DeleteMapping("/api/admin/coupons/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable Long id) {
        try {
            couponService.deleteCoupon(id);
            return ResponseEntity.ok(
                Map.of("message", "Coupon deleted successfully.")
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", ex.getMessage())
            );
        }
    }
}
