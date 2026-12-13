package com.example.E_Commerce.dto.order;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CheckoutRequest(
        @NotNull Long addressId,
        @Size(max = 100) String idempotencyKey,
        @Pattern(regexp = "COD|UPI|CARD") String paymentMethod
) {
}
