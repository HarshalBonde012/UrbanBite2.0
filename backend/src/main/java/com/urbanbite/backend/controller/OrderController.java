
package com.urbanbite.backend.controller;

import com.urbanbite.backend.dto.CreateOrderRequest;
import com.urbanbite.backend.entity.CustomerOrder;
import com.urbanbite.backend.repository.CustomerOrderRepository;
import com.urbanbite.backend.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class OrderController {

    private final OrderService orderService;
    private final CustomerOrderRepository orderRepository;

    public OrderController(
            OrderService orderService,
            CustomerOrderRepository orderRepository) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
    }

    @PostMapping
    public ResponseEntity<?> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            Authentication authentication) {

        try {
            CustomerOrder order = orderService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                Map.of("message", ex.getMessage())
            );
        }
    }

    @GetMapping("/customer")
    public ResponseEntity<?> getCustomerOrders(
            Authentication authentication) {

        return ResponseEntity.ok(
            orderRepository.findByEmailIgnoreCaseOrderByCreatedAtDesc(
                authentication.getName()
            )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrder(
            @PathVariable Long id,
            Authentication authentication) {

        return orderRepository.findById(id)
            .filter(order ->
                order.getEmail().equalsIgnoreCase(authentication.getName())
            )
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "Order not found")));
    }
}
