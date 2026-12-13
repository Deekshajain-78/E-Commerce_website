package com.example.E_Commerce.dto.order;

import com.example.E_Commerce.dto.address.AddressResponse;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderNumber,
        String status,
        String currency,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal taxAmount,
        BigDecimal discountAmount,
        BigDecimal totalAmount,
        Instant placedAt,
        AddressResponse shippingAddress,
        AddressResponse billingAddress,
        String paymentStatus,
        String paymentReference,
        List<OrderItemResponse> items
) {
}
