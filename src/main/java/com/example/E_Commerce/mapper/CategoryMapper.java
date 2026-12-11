package com.example.E_Commerce.mapper;

import com.example.E_Commerce.dto.CategoryResponse;
import com.example.E_Commerce.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        Category parent = category.getParent();
        return new CategoryResponse(
                category.getId(),
                parent == null ? null : parent.getId(),
                parent == null ? null : parent.getName(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
