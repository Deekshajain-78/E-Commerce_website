package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.CategoryRequest;
import com.example.E_Commerce.dto.CategoryResponse;
import com.example.E_Commerce.dto.ProductResponse;
import com.example.E_Commerce.entity.Category;
import com.example.E_Commerce.entity.Product;
import com.example.E_Commerce.exception.CategoryInUseException;
import com.example.E_Commerce.exception.DuplicateResourceException;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.mapper.CategoryMapper;
import com.example.E_Commerce.mapper.ProductMapper;
import com.example.E_Commerce.repository.CategoryRepository;
import com.example.E_Commerce.repository.ProductRepository;
import com.example.E_Commerce.service.CategoryService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CategoryMapper categoryMapper;
    private final ProductMapper productMapper;

    public CategoryServiceImpl(
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            CategoryMapper categoryMapper,
            ProductMapper productMapper
    ) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.categoryMapper = categoryMapper;
        this.productMapper = productMapper;
    }

    @Override
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        validateUniqueSlug(null, request.slug());

        Category parent = resolveParent(request.parentId(), null);
        Category category = new Category();
        applyRequest(category, request, parent);
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {
        return categoryMapper.toResponse(findCategory(id));
    }

    @Override
    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = findCategory(id);
        validateUniqueSlug(id, request.slug());

        Category parent = resolveParent(request.parentId(), id);
        applyRequest(category, request, parent);
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        Category category = findCategory(id);

        long productCount = productRepository.countByCategoryId(id);
        if (productCount > 0) {
            throw new CategoryInUseException(
                    "Category cannot be deleted because it is associated with " +
                            productCount + " product(s)"
            );
        }

        if (!categoryRepository.findAllByParentId(id).isEmpty()) {
            throw new CategoryInUseException(
                    "Category cannot be deleted because it has child categories"
            );
        }

        categoryRepository.delete(category);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProductsByCategory(Long categoryId, Pageable pageable) {
        findCategory(categoryId);
        Page<Product> products = productRepository.findByCategoryId(categoryId, pageable);
        return products.map(productMapper::toResponse);
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with id: " + id
                ));
    }

    private Category resolveParent(Long parentId, Long categoryId) {
        if (parentId == null) {
            return null;
        }
        if (categoryId != null && parentId.equals(categoryId)) {
            throw new IllegalArgumentException("A category cannot be its own parent");
        }

        Category parent = findCategory(parentId);
        ensureNotDescendant(categoryId, parent);
        return parent;
    }

    private void ensureNotDescendant(Long categoryId, Category candidateParent) {
        if (categoryId == null) {
            return;
        }

        Category current = candidateParent;
        while (current != null) {
            if (current.getId().equals(categoryId)) {
                throw new IllegalArgumentException(
                        "A category cannot be assigned beneath one of its descendants"
                );
            }
            current = current.getParent();
        }
    }

    private void validateUniqueSlug(Long categoryId, String slug) {
        categoryRepository.findBySlug(slug.trim()).ifPresent(existing -> {
            if (categoryId == null || !existing.getId().equals(categoryId)) {
                throw new DuplicateResourceException(
                        "A category already exists with slug: " + slug
                );
            }
        });
    }

    private void applyRequest(
            Category category,
            CategoryRequest request,
            Category parent
    ) {
        category.setParent(parent);
        category.setName(request.name().trim());
        category.setSlug(request.slug().trim());
        category.setDescription(request.description());
        category.setActive(request.active() == null ? true : request.active());
    }
}
