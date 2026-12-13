package com.example.E_Commerce.dto.admin;

import java.math.BigDecimal;
import java.util.List;

public record AdminSummaryResponse(
        long totalCustomers,
        long totalProducts,
        long totalOrders,
        BigDecimal totalSales,
        BigDecimal averageOrderValue,
        List<SalesPointResponse> salesSeries,
        List<CategorySalesResponse> categorySales
) {
}
