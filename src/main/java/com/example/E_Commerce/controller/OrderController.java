package com.example.E_Commerce.controller;

import com.example.E_Commerce.dto.order.CheckoutRequest;
import com.example.E_Commerce.dto.order.OrderResponse;
import com.example.E_Commerce.dto.order.OrderStatusRequest;
import com.example.E_Commerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/api/orders/checkout")
    public ResponseEntity<OrderResponse> checkout(
            Authentication authentication,
            @RequestHeader(value = "X-Idempotency-Key", required = false) String headerKey,
            @Valid @RequestBody CheckoutRequest request
    ) {
        String key = headerKey == null ? request.idempotencyKey() : headerKey;
        CheckoutRequest effective = new CheckoutRequest(request.addressId(), key, request.paymentMethod());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.checkout(authentication.getName(), effective));
    }

    @GetMapping("/api/orders")
    public ResponseEntity<List<OrderResponse>> getMyOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.getMyOrders(authentication.getName()));
    }

    @GetMapping("/api/orders/{orderId}")
    public ResponseEntity<OrderResponse> getMyOrder(
            Authentication authentication,
            @PathVariable Long orderId
    ) {
        return ResponseEntity.ok(
                orderService.getMyOrder(authentication.getName(), orderId)
        );
    }

    @PostMapping("/api/orders/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelMyOrder(
            Authentication authentication,
            @PathVariable Long orderId
    ) {
        return ResponseEntity.ok(
                orderService.cancelMyOrder(authentication.getName(), orderId)
        );
    }

    @PutMapping("/api/admin/orders/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderStatusRequest request
    ) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, request));
    }

    @GetMapping("/api/admin/orders")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }
}
