package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.address.AddressResponse;
import com.example.E_Commerce.dto.order.CheckoutRequest;
import com.example.E_Commerce.dto.order.OrderItemResponse;
import com.example.E_Commerce.dto.order.OrderResponse;
import com.example.E_Commerce.dto.order.OrderStatusRequest;
import com.example.E_Commerce.entity.Address;
import com.example.E_Commerce.entity.Cart;
import com.example.E_Commerce.entity.CartItem;
import com.example.E_Commerce.entity.Inventory;
import com.example.E_Commerce.entity.Order;
import com.example.E_Commerce.entity.OrderItem;
import com.example.E_Commerce.entity.OrderStatus;
import com.example.E_Commerce.entity.Payment;
import com.example.E_Commerce.entity.PaymentStatus;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.entity.User;
import com.example.E_Commerce.exception.OrderStateException;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.exception.StockUnavailableException;
import com.example.E_Commerce.mapper.AddressMapper;
import com.example.E_Commerce.repository.AddressRepository;
import com.example.E_Commerce.repository.CartItemRepository;
import com.example.E_Commerce.repository.CartRepository;
import com.example.E_Commerce.repository.InventoryRepository;
import com.example.E_Commerce.repository.OrderItemRepository;
import com.example.E_Commerce.repository.OrderRepository;
import com.example.E_Commerce.repository.PaymentRepository;
import com.example.E_Commerce.repository.UserRepository;
import com.example.E_Commerce.service.OrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final InventoryRepository inventoryRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final AddressMapper addressMapper;
    private final ConcurrentMap<String, String> idempotencyOrders = new ConcurrentHashMap<>();

    public OrderServiceImpl(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            PaymentRepository paymentRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            InventoryRepository inventoryRepository,
            AddressRepository addressRepository,
            UserRepository userRepository,
            AddressMapper addressMapper
    ) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.inventoryRepository = inventoryRepository;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.addressMapper = addressMapper;
    }

    @Override
    @Transactional
    public OrderResponse checkout(String email, CheckoutRequest request) {
        User user = findUser(email);

        String idempotencyKey = request.idempotencyKey();
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            String mapKey = user.getId() + ":" + idempotencyKey.trim();
            String existingNumber = idempotencyOrders.get(mapKey);
            if (existingNumber != null) {
                Order existing = orderRepository.findByOrderNumber(existingNumber)
                        .orElseThrow(() -> new OrderStateException(
                                "The previous order could not be found"
                        ));
                if (!existing.getUser().getId().equals(user.getId())) {
                    throw new OrderStateException("Duplicate order key is invalid");
                }
                return toResponse(existing);
            }
        }

        Address address = addressRepository.findByIdAndUserId(
                request.addressId(),
                user.getId()
        ).orElseThrow(() -> new ResourceNotFoundException(
                "Address not found with id: " + request.addressId()
        ));

        Cart cart = cartRepository.findByUserIdForUpdate(user.getId())
                .orElseThrow(() -> new OrderStateException("Cart is empty"));
        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new OrderStateException("Cart is empty");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        List<Inventory> lockedInventories = new ArrayList<>();

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            if (!product.isActive()) {
                throw new StockUnavailableException(
                        "Product is unavailable: " + product.getName()
                );
            }

            Inventory inventory = inventoryRepository.findByProductIdForUpdate(product.getId())
                    .orElseThrow(() -> new StockUnavailableException(
                            "Inventory is unavailable for: " + product.getName()
                    ));
            int available = Math.max(
                    0,
                    inventory.getQuantity() - inventory.getReservedQuantity()
            );
            if (cartItem.getQuantity() > available) {
                throw new StockUnavailableException(
                        "Only " + available + " unit(s) available for " + product.getName()
                );
            }

            lockedInventories.add(inventory);
            subtotal = subtotal.add(
                    product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()))
            );
        }

        BigDecimal shippingFee = subtotal.compareTo(new BigDecimal("5000.00")) >= 0
                ? BigDecimal.ZERO
                : new BigDecimal("99.00");
        BigDecimal taxAmount = subtotal
                .multiply(new BigDecimal("0.18"))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal
                .add(shippingFee)
                .add(taxAmount)
                .setScale(2, RoundingMode.HALF_UP);

        boolean isCod = "COD".equals(request.paymentMethod());

        Order order = new Order();
        order.setUser(user);
        order.setOrderNumber(generateOrderNumber());
        order.setShippingAddress(address);
        order.setBillingAddress(address);
        order.setStatus(isCod ? OrderStatus.PENDING : OrderStatus.PAID);
        order.setCurrency("INR");
        order.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setShippingFee(shippingFee);
        order.setTaxAmount(taxAmount);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setTotalAmount(totalAmount);
        order.setPlacedAt(Instant.now());
        order = orderRepository.save(order);

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setSkuSnapshot(product.getSku());
            orderItem.setProductNameSnapshot(product.getName());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setLineTotal(
                    product.getPrice()
                            .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
                            .setScale(2, RoundingMode.HALF_UP)
            );
            orderItemRepository.save(orderItem);

            Inventory inventory = lockedInventories.stream()
                    .filter(item -> item.getProduct().getId().equals(product.getId()))
                    .findFirst()
                    .orElseThrow();
            inventory.setQuantity(inventory.getQuantity() - cartItem.getQuantity());
            if (inventory.getReservedQuantity() > 0) {
                inventory.setReservedQuantity(
                        Math.max(
                                0,
                                inventory.getReservedQuantity() - cartItem.getQuantity()
                        )
                );
            }
            inventoryRepository.save(inventory);
        }

        String provider = request.paymentMethod() != null ? request.paymentMethod() : "CARD";
        String paymentReference = (isCod ? "COD-" : "SIM-") + UUID.randomUUID();
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setProvider(provider);
        payment.setProviderPaymentId(paymentReference);
        payment.setAmount(totalAmount);
        payment.setCurrency("INR");
        payment.setStatus(isCod ? PaymentStatus.PENDING : PaymentStatus.CAPTURED);
        payment.setPaidAt(isCod ? null : Instant.now());
        paymentRepository.save(payment);

        cartItemRepository.deleteAll(cartItems);

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            idempotencyOrders.put(
                    user.getId() + ":" + idempotencyKey.trim(),
                    order.getOrderNumber()
            );
        }

        return toResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {
        User user = findUser(email);
        return orderRepository.findByUserIdOrderByPlacedAtDesc(user.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(String email, Long orderId) {
        User user = findUser(email);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order not found with id: " + orderId
                ));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Order not found");
        }
        return toResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse cancelMyOrder(String email, Long orderId) {
        User user = findUser(email);
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order not found with id: " + orderId
                ));
        if (!order.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Order not found");
        }
        return cancelOrder(order);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatusRequest request) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order not found with id: " + orderId
                ));
        if (request.status() == OrderStatus.CANCELLED) {
            return cancelOrder(order);
        }
        order.setStatus(request.status());
        return toResponse(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .sorted((left, right) -> right.getPlacedAt().compareTo(left.getPlacedAt()))
                .map(this::toResponse)
                .toList();
    }

    private OrderResponse cancelOrder(Order order) {
        if (order.getStatus() != OrderStatus.PENDING
                && order.getStatus() != OrderStatus.PAID
                && order.getStatus() != OrderStatus.PROCESSING) {
            throw new OrderStateException("This order can no longer be cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);
        for (OrderItem item : orderItemRepository.findByOrderId(order.getId())) {
            if (item.getProduct() == null) continue;
            Inventory inventory = inventoryRepository.findByProductIdForUpdate(
                    item.getProduct().getId()
            ).orElse(null);
            if (inventory != null) {
                inventory.setQuantity(inventory.getQuantity() + item.getQuantity());
                inventoryRepository.save(inventory);
            }
        }

        for (Payment payment : paymentRepository.findByOrderId(order.getId())) {
            payment.setStatus(PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }

        return toResponse(orderRepository.save(order));
    }

    private String generateOrderNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String number;
        do {
            number = "JC-" + date + "-" + UUID.randomUUID()
                    .toString()
                    .substring(0, 8)
                    .toUpperCase();
        } while (orderRepository.findByOrderNumber(number).isPresent());
        return number;
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
        List<Payment> payments = paymentRepository.findByOrderId(order.getId());
        Payment payment = payments.isEmpty() ? null : payments.get(0);

        AddressResponse shipping = order.getShippingAddress() == null
                ? null
                : addressMapper.toResponse(order.getShippingAddress());
        AddressResponse billing = order.getBillingAddress() == null
                ? shipping
                : addressMapper.toResponse(order.getBillingAddress());

        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus().name(),
                order.getCurrency(),
                order.getSubtotal(),
                order.getShippingFee(),
                order.getTaxAmount(),
                order.getDiscountAmount(),
                order.getTotalAmount(),
                order.getPlacedAt(),
                shipping,
                billing,
                payment == null ? null : payment.getStatus().name(),
                payment == null ? null : payment.getProviderPaymentId(),
                items.stream().map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProduct() == null ? null : item.getProduct().getId(),
                        item.getSkuSnapshot(),
                        item.getProductNameSnapshot(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getLineTotal()
                )).toList()
        );
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
