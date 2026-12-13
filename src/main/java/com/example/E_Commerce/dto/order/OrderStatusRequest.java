package com.example.E_Commerce.dto.order;

import jakarta.validation.constraints.NotNull;

import com.example.E_Commerce.entity.OrderStatus;

public record OrderStatusRequest(
        @NotNull OrderStatus status
) {
}
