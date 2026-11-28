
package com.urbanbite.backend.repository;

import com.urbanbite.backend.entity.CustomerOrder;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository
        extends JpaRepository<CustomerOrder, Long> {

    // Existing methods
    List<CustomerOrder> findByEmailIgnoreCaseOrderByCreatedAtDesc(
        String email
    );

    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    Optional<CustomerOrder> findByRazorpayOrderId(String razorpayOrderId);


    // Total Revenue
    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM CustomerOrder o
        WHERE o.paymentStatus = 'PAID'
        AND o.status <> 'CANCELLED'
    """)
    BigDecimal getTotalRevenue();


    // Today's Revenue
    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM CustomerOrder o
        WHERE o.paymentStatus = 'PAID'
        AND o.status <> 'CANCELLED'
        AND o.createdAt >= :startDate
        AND o.createdAt < :endDate
    """)
    BigDecimal getRevenueBetweenDates(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );


    // Monthly Revenue
    // Same date-range method can be reused for monthly calculation.


    // Total Paid Orders
    @Query("""
        SELECT COUNT(o)
        FROM CustomerOrder o
        WHERE o.paymentStatus = 'PAID'
        AND o.status <> 'CANCELLED'
    """)
    Long getTotalPaidOrders();
}
