package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.admin.AdminCustomerResponse;
import com.example.E_Commerce.dto.admin.AdminSummaryResponse;
import com.example.E_Commerce.dto.admin.InventoryResponse;
import com.example.E_Commerce.dto.admin.InventoryUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AdminService {
    AdminSummaryResponse getSummary();
    Page<AdminCustomerResponse> getCustomers(String search, Pageable pageable);
    List<InventoryResponse> getInventory();
    InventoryResponse updateInventory(Long productId, InventoryUpdateRequest request);
}
