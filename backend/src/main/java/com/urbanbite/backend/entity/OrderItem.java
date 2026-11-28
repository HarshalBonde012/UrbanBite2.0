
package com.urbanbite.backend.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long foodItemId;
    private String foodName;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal lineTotal;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private CustomerOrder order;

    public OrderItem() {}

    public Long getId() { return id; }
    public Long getFoodItemId() { return foodItemId; }
    public String getFoodName() { return foodName; }
    public BigDecimal getPrice() { return price; }
    public Integer getQuantity() { return quantity; }
    public BigDecimal getLineTotal() { return lineTotal; }

    public void setFoodItemId(Long v) { foodItemId = v; }
    public void setFoodName(String v) { foodName = v; }
    public void setPrice(BigDecimal v) { price = v; }
    public void setQuantity(Integer v) { quantity = v; }
    public void setLineTotal(BigDecimal v) { lineTotal = v; }
    public void setOrder(CustomerOrder v) { order = v; }
}
