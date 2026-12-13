package com.example.E_Commerce.dto.cart;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        Long cartId,
        Integer itemCount,
        BigDecimal subtotal,
        BigDecimal total,
        List<CartItemResponse> items
) {
}
