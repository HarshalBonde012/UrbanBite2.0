
package com.urbanbite.backend.service;

import com.urbanbite.backend.repository.CustomerOrderRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class RevenueService {

    private final CustomerOrderRepository orderRepository;

    public RevenueService(CustomerOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Map<String, Object> getRevenueSummary() {

        LocalDate today = LocalDate.now();

        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime tomorrowStart = today.plusDays(1).atStartOfDay();

        LocalDate firstDayOfMonth = today.withDayOfMonth(1);

        LocalDateTime monthStart = firstDayOfMonth.atStartOfDay();
        LocalDateTime nextMonthStart = firstDayOfMonth
                .plusMonths(1)
                .atStartOfDay();

        BigDecimal totalRevenue =
                orderRepository.getTotalRevenue();

        BigDecimal todayRevenue =
                orderRepository.getRevenueBetweenDates(
                        todayStart,
                        tomorrowStart
                );

        BigDecimal monthlyRevenue =
                orderRepository.getRevenueBetweenDates(
                        monthStart,
                        nextMonthStart
                );

        Long totalPaidOrders =
                orderRepository.getTotalPaidOrders();

        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("totalRevenue", totalRevenue);
        summary.put("todayRevenue", todayRevenue);
        summary.put("monthlyRevenue", monthlyRevenue);
        summary.put("totalPaidOrders", totalPaidOrders);

        return summary;
    }
}
