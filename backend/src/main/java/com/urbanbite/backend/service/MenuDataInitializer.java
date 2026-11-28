
package com.urbanbite.backend.service;

import com.urbanbite.backend.entity.FoodItem;
import com.urbanbite.backend.repository.FoodItemRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class MenuDataInitializer implements CommandLineRunner {

    private final FoodItemRepository repository;

    public MenuDataInitializer(FoodItemRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {

        if (repository.count() > 0) {
            return;
        }

        List<FoodItem> items = List.of(
            new FoodItem("Classic Burger", "Juicy burger with fresh vegetables.",
                new BigDecimal("149"),
                "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",
                "Burgers", true),

            new FoodItem("Cheese Pizza", "Loaded cheese pizza with herbs.",
                new BigDecimal("249"),
                "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700",
                "Pizza", true),

            new FoodItem("Margherita Pizza", "Classic pizza with mozzarella.",
                new BigDecimal("199"),
                "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700",
                "Pizza", true),

            new FoodItem("French Fries", "Crispy golden potato fries.",
                new BigDecimal("99"),
                "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700",
                "Sides", true),

            new FoodItem("Veg Sandwich", "Fresh vegetable sandwich.",
                new BigDecimal("119"),
                "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700",
                "Sandwiches", true),

            new FoodItem("Pasta Alfredo", "Creamy white sauce pasta.",
                new BigDecimal("189"),
                "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700",
                "Pasta", true),

            new FoodItem("Chocolate Brownie", "Rich chocolate brownie.",
                new BigDecimal("89"),
                "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700",
                "Desserts", true),

            new FoodItem("Cold Coffee", "Chilled creamy cold coffee.",
                new BigDecimal("109"),
                "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700",
                "Drinks", true)
        );

        repository.saveAll(items);
    }
}
