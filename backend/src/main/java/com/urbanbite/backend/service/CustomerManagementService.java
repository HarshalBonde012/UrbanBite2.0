
package com.urbanbite.backend.service;

import com.urbanbite.backend.entity.User;
import com.urbanbite.backend.entity.CustomerOrder;

import com.urbanbite.backend.repository.UserRepository;
import com.urbanbite.backend.repository.CustomerOrderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CustomerManagementService {

    private final UserRepository userRepository;
    private final CustomerOrderRepository orderRepository;

    public CustomerManagementService(
            UserRepository userRepository,
            CustomerOrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllCustomers() {

        List<User> customers =
                userRepository
                .findByRoleIgnoreCaseOrderByCreatedAtDesc("CUSTOMER");

        List<CustomerOrder> allOrders =
                orderRepository.findAllByOrderByCreatedAtDesc();

        List<Map<String, Object>> customerList = new ArrayList<>();

        for (User customer : customers) {

            List<CustomerOrder> customerOrders =
                    new ArrayList<>();

            for (CustomerOrder order : allOrders) {

                if (order.getEmail() != null &&
                    customer.getEmail() != null &&
                    order.getEmail().equalsIgnoreCase(
                            customer.getEmail())) {

                    customerOrders.add(order);
                }
            }

            BigDecimal totalSpending = BigDecimal.ZERO;

            List<Map<String, Object>> orderHistory =
                    new ArrayList<>();

            for (CustomerOrder order : customerOrders) {

                boolean isPaid =
                        "PAID".equalsIgnoreCase(
                                order.getPaymentStatus());

                boolean isCancelled =
                        "CANCELLED".equalsIgnoreCase(
                                order.getStatus());

                // Count only successful, non-cancelled payments
                if (isPaid && !isCancelled &&
                    order.getTotalAmount() != null) {

                    totalSpending = totalSpending.add(
                            order.getTotalAmount());
                }

                Map<String, Object> orderDetails =
                        new LinkedHashMap<>();

                orderDetails.put("orderId", order.getId());
                orderDetails.put("totalAmount", order.getTotalAmount());
                orderDetails.put("status", order.getStatus());
                orderDetails.put(
                        "paymentMethod",
                        order.getPaymentMethod());
                orderDetails.put(
                        "paymentStatus",
                        order.getPaymentStatus());
                orderDetails.put("createdAt", order.getCreatedAt());

                orderHistory.add(orderDetails);
            }

            Map<String, Object> customerDetails =
                    new LinkedHashMap<>();

            customerDetails.put("id", customer.getId());
            customerDetails.put("fullName", customer.getFullName());
            customerDetails.put("email", customer.getEmail());
            customerDetails.put("phone", customer.getPhone());
            customerDetails.put("createdAt", customer.getCreatedAt());

            customerDetails.put(
                    "totalOrders",
                    customerOrders.size());

            customerDetails.put(
                    "totalSpending",
                    totalSpending);

            customerDetails.put(
                    "orderHistory",
                    orderHistory);

            customerList.add(customerDetails);
        }

        return customerList;
    }
}
