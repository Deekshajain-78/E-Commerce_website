package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.admin.AdminCustomerResponse;
import com.example.E_Commerce.dto.admin.AdminSummaryResponse;
import com.example.E_Commerce.dto.admin.CategorySalesResponse;
import com.example.E_Commerce.dto.admin.InventoryResponse;
import com.example.E_Commerce.dto.admin.InventoryUpdateRequest;
import com.example.E_Commerce.dto.admin.SalesPointResponse;
import com.example.E_Commerce.entity.Inventory;
import com.example.E_Commerce.entity.Order;
import com.example.E_Commerce.entity.OrderStatus;
import com.example.E_Commerce.entity.User;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.exception.StockUnavailableException;
import com.example.E_Commerce.repository.InventoryRepository;
import com.example.E_Commerce.repository.OrderRepository;
import com.example.E_Commerce.repository.ProductRepository;
import com.example.E_Commerce.repository.UserRepository;
import com.example.E_Commerce.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;

    public AdminServiceImpl(
            UserRepository userRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            InventoryRepository inventoryRepository
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminSummaryResponse getSummary() {
        List<Order> orders = orderRepository.findAll();
        List<Order> paidOrders = orders.stream()
                .filter(order -> order.getStatus() == OrderStatus.PAID
                        || order.getStatus() == OrderStatus.PROCESSING
                        || order.getStatus() == OrderStatus.SHIPPED
                        || order.getStatus() == OrderStatus.DELIVERED)
                .toList();

        BigDecimal totalSales = paidOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal average = paidOrders.isEmpty()
                ? BigDecimal.ZERO
                : totalSales.divide(BigDecimal.valueOf(paidOrders.size()), 2, RoundingMode.HALF_UP);

        Map<YearMonth, BigDecimal> monthlyRevenue = new HashMap<>();
        Map<YearMonth, Long> monthlyOrders = new HashMap<>();
        for (Order order : paidOrders) {
            YearMonth period = YearMonth.from(
                    order.getPlacedAt().atZone(ZoneId.systemDefault())
            );
            monthlyRevenue.merge(period, order.getTotalAmount(), BigDecimal::add);
            monthlyOrders.merge(period, 1L, Long::sum);
        }

        List<SalesPointResponse> salesSeries = new ArrayList<>();
        YearMonth current = YearMonth.now();
        for (int index = 11; index >= 0; index--) {
            YearMonth period = current.minusMonths(index);
            salesSeries.add(new SalesPointResponse(
                    period.toString(),
                    monthlyRevenue.getOrDefault(period, BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP),
                    monthlyOrders.getOrDefault(period, 0L)
            ));
        }

        Map<String, BigDecimal> categoryRevenue = new HashMap<>();
        for (Order order : paidOrders) {
            for (var item : order.getItems()) {
                String category = item.getProduct() == null
                        ? "Uncategorized"
                        : item.getProduct().getCategory() == null
                        ? "Uncategorized"
                        : item.getProduct().getCategory().getName();
                categoryRevenue.merge(category, item.getLineTotal(), BigDecimal::add);
            }
        }

        List<CategorySalesResponse> categorySales = new ArrayList<>();
        for (var entry : categoryRevenue.entrySet()) {
            double percentage = totalSales.compareTo(BigDecimal.ZERO) == 0
                    ? 0
                    : entry.getValue().divide(totalSales, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
            categorySales.add(new CategorySalesResponse(
                    entry.getKey(),
                    entry.getValue().setScale(2, RoundingMode.HALF_UP),
                    percentage
            ));
        }

        return new AdminSummaryResponse(
                userRepository.count(),
                productRepository.count(),
                orderRepository.count(),
                totalSales,
                average,
                salesSeries,
                categorySales
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminCustomerResponse> getCustomers(String search, Pageable pageable) {
        Page<User> users;
        if (search == null || search.isBlank()) {
            users = userRepository.findAll(pageable);
        } else {
            String term = "%" + search.trim() + "%";
            users = userRepository.findByEmailContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
                    term,
                    term,
                    term,
                    pageable
            );
        }

        return users.map(user -> {
            List<Order> userOrders = orderRepository.findByUserIdOrderByPlacedAtDesc(user.getId());
            BigDecimal spent = userOrders.stream()
                    .filter(order -> order.getStatus() != OrderStatus.CANCELLED
                            && order.getStatus() != OrderStatus.REFUNDED)
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            return new AdminCustomerResponse(
                    user.getId(),
                    user.getFirstName(),
                    user.getLastName(),
                    user.getEmail(),
                    user.isActive(),
                    user.getCreatedAt(),
                    userOrders.size(),
                    spent.setScale(2, RoundingMode.HALF_UP)
            );
        });
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryResponse> getInventory() {
        return inventoryRepository.findAll().stream()
                .map(this::toInventoryResponse)
                .toList();
    }

    @Override
    @Transactional
    public InventoryResponse updateInventory(
            Long productId,
            InventoryUpdateRequest request
    ) {
        if (request.reservedQuantity() > request.quantity()) {
            throw new StockUnavailableException(
                    "Reserved quantity cannot exceed available quantity"
            );
        }
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseGet(() -> {
                    Product product = productRepository.findById(productId)
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "Product not found with id: " + productId
                            ));
                    Inventory created = new Inventory();
                    created.setProduct(product);
                    created.setQuantity(0);
                    created.setReservedQuantity(0);
                    return inventoryRepository.save(created);
                });
        inventory.setQuantity(request.quantity());
        inventory.setReservedQuantity(request.reservedQuantity());
        return toInventoryResponse(inventoryRepository.save(inventory));
    }

    private InventoryResponse toInventoryResponse(Inventory inventory) {
        return new InventoryResponse(
                inventory.getId(),
                inventory.getProduct().getId(),
                inventory.getProduct().getName(),
                inventory.getProduct().getSku(),
                inventory.getQuantity(),
                inventory.getReservedQuantity(),
                Math.max(0, inventory.getQuantity() - inventory.getReservedQuantity())
        );
    }
}
