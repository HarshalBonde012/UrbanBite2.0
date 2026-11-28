
package com.urbanbite.backend.controller;

import com.urbanbite.backend.dto.CreateOrderRequest;
import com.urbanbite.backend.service.PaymentService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Create Razorpay Payment Order
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createPaymentOrder(
            @RequestBody CreateOrderRequest request,
            Authentication authentication) {

        Map<String, Object> response =
            paymentService.createPaymentOrder(
                request,
                authentication.getName()
            );

        return ResponseEntity.ok(response);
    }

    // Verify Razorpay Payment
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            @RequestBody Map<String, String> paymentData,
            Authentication authentication) {

        Map<String, Object> response =
            paymentService.verifyPayment(
                paymentData,
                authentication.getName()
            );

        return ResponseEntity.ok(response);
    }
}
