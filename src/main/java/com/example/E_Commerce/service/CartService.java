package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.cart.CartItemRequest;
import com.example.E_Commerce.dto.cart.CartResponse;
import com.example.E_Commerce.dto.cart.UpdateCartItemRequest;

public interface CartService {
    CartResponse getMyCart(String email);
    CartResponse addItem(String email, CartItemRequest request);
    CartResponse updateItem(String email, Long itemId, UpdateCartItemRequest request);
    CartResponse removeItem(String email, Long itemId);
    CartResponse clearCart(String email);
}
