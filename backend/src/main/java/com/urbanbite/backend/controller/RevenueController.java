
package com.urbanbite.backend.controller;

import com.urbanbite.backend.service.RevenueService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/revenue")
public class RevenueController {

    private final RevenueService revenueService;

    public RevenueController(RevenueService revenueService) {
        this.revenueService = revenueService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getRevenueSummary() {

        Map<String, Object> revenue =
                revenueService.getRevenueSummary();

        return ResponseEntity.ok(revenue);
    }
}
