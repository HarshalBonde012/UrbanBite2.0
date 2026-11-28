
package com.urbanbite.backend.controller;

import com.urbanbite.backend.entity.FoodItem;
import com.urbanbite.backend.repository.FoodItemRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/menu")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
public class FoodItemController {

    private final FoodItemRepository foodItemRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public FoodItemController(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    // CUSTOMER: View available menu items
    @GetMapping
    public List<FoodItem> getMenu(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {

        if (search != null && !search.isBlank()) {
            return foodItemRepository
                    .findByNameContainingIgnoreCaseAndAvailableTrue(search.trim());
        }

        if (category != null && !category.isBlank()
                && !category.equalsIgnoreCase("All")) {
            return foodItemRepository
                    .findByCategoryIgnoreCaseAndAvailableTrue(category.trim());
        }

        return foodItemRepository.findByAvailableTrue();
    }

    // ADMIN: View all food items, including unavailable items
    @GetMapping("/manage")
    public List<FoodItem> getAllFoodItems() {
        return foodItemRepository.findAll();
    }

    // ADMIN: Add food item
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FoodItem addFoodItem(
            @RequestParam String name,
            @RequestParam(required = false) String description,
            @RequestParam BigDecimal price,
            @RequestParam String category,
            @RequestParam(defaultValue = "true") boolean available,
            @RequestParam(required = false) String imageUrl,
            @RequestParam(required = false) MultipartFile image) {

        validateFoodItem(name, price, category);

        String finalImageUrl = imageUrl;

        // Uploaded device image gets priority over URL
        if (image != null && !image.isEmpty()) {
            finalImageUrl = saveImage(image);
        }

        FoodItem foodItem = new FoodItem(
                name.trim(),
                description,
                price,
                finalImageUrl,
                category.trim(),
                available);

        return foodItemRepository.save(foodItem);
    }

    // ADMIN: Update food item
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FoodItem updateFoodItem(
            @PathVariable Long id,
            @RequestParam String name,
            @RequestParam(required = false) String description,
            @RequestParam BigDecimal price,
            @RequestParam String category,
            @RequestParam(defaultValue = "true") boolean available,
            @RequestParam(required = false) String imageUrl,
            @RequestParam(required = false) MultipartFile image) {

        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));

        validateFoodItem(name, price, category);

        String oldImageUrl = foodItem.getImageUrl();

        foodItem.setName(name.trim());
        foodItem.setDescription(description);
        foodItem.setPrice(price);
        foodItem.setCategory(category.trim());
        foodItem.setAvailable(available);

        if (image != null && !image.isEmpty()) {
            String newImageUrl = saveImage(image);
            foodItem.setImageUrl(newImageUrl);
            deleteLocalImage(oldImageUrl);
        } else if (imageUrl != null
                && !imageUrl.isBlank()
                && !imageUrl.trim().equals(oldImageUrl)) {

            foodItem.setImageUrl(imageUrl.trim());
            deleteLocalImage(oldImageUrl);
        }

        return foodItemRepository.save(foodItem);
    }

    // ADMIN: Change availability
    @PatchMapping("/{id}/availability")
    public FoodItem updateAvailability(
            @PathVariable Long id,
            @RequestParam boolean available) {

        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));

        foodItem.setAvailable(available);

        return foodItemRepository.save(foodItem);
    }

    // ADMIN: Delete food item
    @DeleteMapping("/{id}")
    public void deleteFoodItem(@PathVariable Long id) {

        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Food item not found"));

        deleteLocalImage(foodItem.getImageUrl());

        foodItemRepository.delete(foodItem);
    }

    private void validateFoodItem(
            String name,
            BigDecimal price,
            String category) {

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Food name is required");
        }

        if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Price must be greater than zero");
        }

        if (category == null || category.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Category is required");
        }
    }

    private String saveImage(MultipartFile image) {

        String contentType = image.getContentType();

        if (contentType == null ||
                !List.of("image/jpeg", "image/png", "image/webp")
                        .contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPG, PNG and WEBP images are allowed");
        }

        if (image.getSize() > 10 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size must be less than 10 MB");
        }

        String extension;

        switch (contentType.toLowerCase()) {
            case "image/jpeg" -> extension = ".jpg";
            case "image/png" -> extension = ".png";
            case "image/webp" -> extension = ".webp";
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid image format");
        }

        try {
            Path folder = Path.of(uploadDir, "food-items")
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(folder);

            String fileName = UUID.randomUUID() + extension;

            Path destination = folder.resolve(fileName).normalize();

            if (!destination.startsWith(folder)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid file path");
            }

            Files.copy(image.getInputStream(), destination);

            return "/uploads/food-items/" + fileName;

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save image");
        }
    }

    private void deleteLocalImage(String imageUrl) {

        if (imageUrl == null ||
                !imageUrl.startsWith("/uploads/food-items/")) {
            return;
        }

        try {
            Path folder = Path.of(uploadDir, "food-items")
                    .toAbsolutePath()
                    .normalize();

            String fileName = imageUrl.substring(
                    "/uploads/food-items/".length());

            Path imagePath = folder.resolve(fileName).normalize();

            if (imagePath.startsWith(folder)) {
                Files.deleteIfExists(imagePath);
            }

        } catch (IOException e) {
            // Image cleanup failure should not block item deletion.
        }
    }
}
