
package com.urbanbite.backend.repository;

import com.urbanbite.backend.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {

    List<FoodItem> findByAvailableTrue();

    List<FoodItem> findByCategoryIgnoreCaseAndAvailableTrue(String category);

    List<FoodItem> findByNameContainingIgnoreCaseAndAvailableTrue(String name);
}
