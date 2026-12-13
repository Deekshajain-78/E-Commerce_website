package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.ProductRequest;
import com.example.E_Commerce.dto.ProductResponse;
import com.example.E_Commerce.entity.Category;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.entity.ProductImage;
import com.example.E_Commerce.exception.DuplicateResourceException;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.mapper.ProductMapper;
import com.example.E_Commerce.repository.CategoryRepository;
import com.example.E_Commerce.repository.ProductImageRepository;
import com.example.E_Commerce.repository.ProductRepository;
import com.example.E_Commerce.service.ProductService;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;
    private final ProductImageRepository productImageRepository;

    public ProductServiceImpl(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductMapper productMapper,
            ProductImageRepository productImageRepository
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
        this.productImageRepository = productImageRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProducts(
            String search,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean available,
            Pageable pageable
    ) {
        validatePriceRange(minPrice, maxPrice);

        Specification<Product> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("name")),
                        pattern
                ));
            }

            if (categoryId != null) {
                predicates.add(criteriaBuilder.equal(
                        root.get("category").get("id"),
                        categoryId
                ));
            }

            if (minPrice != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                        root.get("price"),
                        minPrice
                ));
            }

            if (maxPrice != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(
                        root.get("price"),
                        maxPrice
                ));
            }

            if (available != null) {
                predicates.add(criteriaBuilder.equal(root.get("active"), available));
            }

            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };

        return productRepository.findAll(specification, pageable)
                .map(productMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = findProduct(id);
        return productMapper.toResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        validatePriceRange(null, request.price());
        validateUniqueSkuAndSlug(null, request.sku(), request.slug());

        Category category = resolveCategory(request.categoryId());
        Product product = new Product();
        applyRequest(product, request, category);
        Product saved = productRepository.save(product);
        saveImage(saved, request.imageUrl());
        return productMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        validatePriceRange(null, request.price());

        Product product = findProduct(id);
        validateUniqueSkuAndSlug(id, request.sku(), request.slug());

        Category category = resolveCategory(request.categoryId());
        applyRequest(product, request, category);
        Product saved = productRepository.save(product);
        saveImage(saved, request.imageUrl());
        return productMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = findProduct(id);
        productRepository.delete(product);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with id: " + id
                ));
    }

    private Category resolveCategory(Long categoryId) {
        if (categoryId == null) {
            return null;
        }
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + categoryId
                ));
    }

    private void applyRequest(Product product, ProductRequest request, Category category) {
        product.setCategory(category);
        product.setSku(request.sku().trim());
        product.setName(request.name().trim());
        product.setSlug(request.slug().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setActive(request.active() == null ? true : request.active());
    }

    private void validateUniqueSkuAndSlug(Long productId, String sku, String slug) {
        productRepository.findBySku(sku.trim()).ifPresent(existing -> {
            if (productId == null || !existing.getId().equals(productId)) {
                throw new DuplicateResourceException("A product already exists with SKU: " + sku);
            }
        });

        productRepository.findBySlug(slug.trim()).ifPresent(existing -> {
            if (productId == null || !existing.getId().equals(productId)) {
                throw new DuplicateResourceException("A product already exists with slug: " + slug);
            }
        });
    }

    private void saveImage(Product product, String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) return;

        List<ProductImage> existing = productImageRepository
                .findByProductIdOrderByDisplayOrderAsc(product.getId());

        if (existing.isEmpty()) {
            ProductImage image = new ProductImage();
            image.setProduct(product);
            image.setImageUrl(imageUrl.trim());
            image.setAltText(product.getName());
            image.setDisplayOrder((short) 0);
            image.setPrimary(true);
            productImageRepository.save(image);
        } else {
            ProductImage primary = existing.stream()
                    .filter(ProductImage::isPrimary)
                    .findFirst()
                    .orElse(existing.get(0));
            primary.setImageUrl(imageUrl.trim());
            productImageRepository.save(primary);
        }
    }

    private void validatePriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        if (minPrice != null && minPrice.signum() < 0) {
            throw new IllegalArgumentException("Minimum price must be greater than or equal to zero");
        }
        if (maxPrice != null && maxPrice.signum() < 0) {
            throw new IllegalArgumentException("Maximum price must be greater than or equal to zero");
        }
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new IllegalArgumentException("Minimum price must not exceed maximum price");
        }
    }
}
