package com.example.E_Commerce.mapper;

import com.example.E_Commerce.dto.ProductResponse;
import com.example.E_Commerce.entity.Category;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.entity.ProductImage;
import com.example.E_Commerce.repository.ProductImageRepository;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ProductMapper {

    private final ProductImageRepository productImageRepository;

    public ProductMapper(ProductImageRepository productImageRepository) {
        this.productImageRepository = productImageRepository;
    }

    public ProductResponse toResponse(Product product) {
        Category category = product.getCategory();

        List<ProductImage> images = productImageRepository
                .findByProductIdOrderByDisplayOrderAsc(product.getId());

        String imageUrl = images.stream()
                .filter(ProductImage::isPrimary)
                .findFirst()
                .or(() -> images.stream().findFirst())
                .map(ProductImage::getImageUrl)
                .orElse(null);

        return new ProductResponse(
                product.getId(),
                category == null ? null : category.getId(),
                category == null ? null : category.getName(),
                product.getSku(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getPrice(),
                product.isActive(),
                imageUrl,
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
