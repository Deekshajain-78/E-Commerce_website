package com.example.E_Commerce.controller;

import com.example.E_Commerce.dto.admin.AdminCustomerResponse;
import com.example.E_Commerce.dto.admin.AdminSummaryResponse;
import com.example.E_Commerce.dto.admin.InventoryResponse;
import com.example.E_Commerce.dto.admin.InventoryUpdateRequest;
import com.example.E_Commerce.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/summary")
    public ResponseEntity<AdminSummaryResponse> getSummary() {
        return ResponseEntity.ok(adminService.getSummary());
    }

    @GetMapping("/customers")
    public ResponseEntity<Page<AdminCustomerResponse>> getCustomers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection
    ) {
        Set<String> fields = Set.of(
                "id", "email", "firstName", "lastName", "createdAt", "active"
        );
        if (!fields.contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field: " + sortBy);
        }
        Sort.Direction direction;
        try {
            direction = Sort.Direction.fromString(sortDirection);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("sortDirection must be ASC or DESC");
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        return ResponseEntity.ok(adminService.getCustomers(search, pageable));
    }

    @GetMapping("/inventory")
    public ResponseEntity<List<InventoryResponse>> getInventory() {
        return ResponseEntity.ok(adminService.getInventory());
    }

    @PutMapping("/inventory/{productId}")
    public ResponseEntity<InventoryResponse> updateInventory(
            @PathVariable Long productId,
            @Valid @RequestBody InventoryUpdateRequest request
    ) {
        return ResponseEntity.ok(
                adminService.updateInventory(productId, request)
        );
    }
}
