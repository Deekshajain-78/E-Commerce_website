package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.order.CheckoutRequest;
import com.example.E_Commerce.dto.order.OrderResponse;
import com.example.E_Commerce.dto.order.OrderStatusRequest;

import java.util.List;

public interface OrderService {
    OrderResponse checkout(String email, CheckoutRequest request);
    List<OrderResponse> getMyOrders(String email);
    OrderResponse getMyOrder(String email, Long orderId);
    OrderResponse cancelMyOrder(String email, Long orderId);
    OrderResponse updateOrderStatus(Long orderId, OrderStatusRequest request);
    List<OrderResponse> getAllOrders();
}
