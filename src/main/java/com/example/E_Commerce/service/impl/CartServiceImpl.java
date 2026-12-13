package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.cart.CartItemRequest;
import com.example.E_Commerce.dto.cart.CartItemResponse;
import com.example.E_Commerce.dto.cart.CartResponse;
import com.example.E_Commerce.dto.cart.UpdateCartItemRequest;
import com.example.E_Commerce.entity.Cart;
import com.example.E_Commerce.entity.CartItem;
import com.example.E_Commerce.entity.Inventory;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.entity.User;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.exception.StockUnavailableException;
import com.example.E_Commerce.repository.CartItemRepository;
import com.example.E_Commerce.repository.CartRepository;
import com.example.E_Commerce.repository.InventoryRepository;
import com.example.E_Commerce.repository.ProductRepository;
import com.example.E_Commerce.repository.UserRepository;
import com.example.E_Commerce.service.CartService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartServiceImpl(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            InventoryRepository inventoryRepository,
            ProductRepository productRepository,
            UserRepository userRepository
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.inventoryRepository = inventoryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public CartResponse getMyCart(String email) {
        return toResponse(getOrCreateCart(email));
    }

    @Override
    @Transactional
    public CartResponse addItem(String email, CartItemRequest request) {
        Cart cart = getOrCreateCart(email);
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with id: " + request.productId()
                ));

        if (!product.isActive()) {
            throw new StockUnavailableException("This product is unavailable");
        }

        int available = availableStock(product);
        if (available <= 0) {
            throw new StockUnavailableException("This product is out of stock");
        }

        CartItem existing = cartItemRepository
                .findByCartIdAndProductIdAndSize(cart.getId(), product.getId(), request.size())
                .orElse(null);

        int quantity = existing == null ? request.quantity() : existing.getQuantity() + request.quantity();
        if (quantity > available) {
            throw new StockUnavailableException(
                    "Only " + available + " unit(s) are available"
            );
        }

        if (existing == null) {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setQuantity(request.quantity());
            item.setUnitPrice(product.getPrice());
            item.setSize(request.size());
            cartItemRepository.save(item);
        } else {
            existing.setQuantity(quantity);
            existing.setUnitPrice(product.getPrice());
            cartItemRepository.save(existing);
        }

        return toResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse updateItem(
            String email,
            Long itemId,
            UpdateCartItemRequest request
    ) {
        Cart cart = getOwnedCart(email);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cart item not found with id: " + itemId
                ));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new ResourceNotFoundException("Cart item not found");
        }

        int available = availableStock(item.getProduct());
        if (!item.getProduct().isActive()) {
            throw new StockUnavailableException("This product is unavailable");
        }
        if (request.quantity() > available) {
            throw new StockUnavailableException(
                    "Only " + available + " unit(s) are available"
            );
        }

        item.setQuantity(request.quantity());
        item.setUnitPrice(item.getProduct().getPrice());
        cartItemRepository.save(item);
        return toResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse removeItem(String email, Long itemId) {
        Cart cart = getOwnedCart(email);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cart item not found with id: " + itemId
                ));
        if (!item.getCart().getId().equals(cart.getId())) {
            throw new ResourceNotFoundException("Cart item not found");
        }
        cartItemRepository.delete(item);
        return toResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse clearCart(String email) {
        Cart cart = getOwnedCart(email);
        cartItemRepository.deleteAll(cartItemRepository.findByCartId(cart.getId()));
        return toResponse(cart);
    }

    private Cart getOwnedCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
    }

    private Cart getOrCreateCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setUser(user);
                    return cartRepository.save(cart);
                });
    }

    private int availableStock(Product product) {
        Inventory inventory = inventoryRepository.findByProductId(product.getId())
                .orElse(null);
        if (inventory == null) {
            return 0;
        }
        return Math.max(0, inventory.getQuantity() - inventory.getReservedQuantity());
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        List<CartItemResponse> itemResponses = items.stream()
                .map(this::toItemResponse)
                .toList();

        BigDecimal subtotal = itemResponses.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int itemCount = itemResponses.stream()
                .mapToInt(CartItemResponse::quantity)
                .sum();

        return new CartResponse(
                cart.getId(),
                itemCount,
                subtotal,
                subtotal,
                itemResponses
        );
    }

    private CartItemResponse toItemResponse(CartItem item) {
        Product product = item.getProduct();
        BigDecimal lineTotal = item.getUnitPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()));
        return new CartItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getSku(),
                item.getUnitPrice(),
                item.getQuantity(),
                lineTotal,
                availableStock(product),
                item.getSize()
        );
    }
}
