package com.example.E_Commerce.dto.admin;

public record InventoryResponse(
        Long inventoryId,
        Long productId,
        String productName,
        String sku,
        int quantity,
        int reservedQuantity,
        int availableQuantity
) {
}
