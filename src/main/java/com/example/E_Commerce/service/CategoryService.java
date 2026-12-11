package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.CategoryRequest;
import com.example.E_Commerce.dto.CategoryResponse;
import com.example.E_Commerce.dto.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface CategoryService {

    CategoryResponse createCategory(CategoryRequest request);

    List<CategoryResponse> getAllCategories();

    CategoryResponse getCategoryById(Long id);

    CategoryResponse updateCategory(Long id, CategoryRequest request);

    void deleteCategory(Long id);

    Page<ProductResponse> getProductsByCategory(Long categoryId, Pageable pageable);
}
