package com.mypocket.category.controller;

import com.mypocket.category.dto.SaveCategoryRequest;
import com.mypocket.category.dto.SortCategoriesRequest;
import com.mypocket.category.service.CategoryService;
import com.mypocket.category.vo.CategoryVO;
import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ApiResponse<List<CategoryVO>> list(@RequestParam(required = false) String type) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(categoryService.tree(userId, type));
    }

    @PostMapping
    public ApiResponse<Map<String, Long>> create(@Valid @RequestBody SaveCategoryRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(Map.of("id", categoryService.create(userId, request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Object> update(@PathVariable Long id, @Valid @RequestBody SaveCategoryRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        categoryService.update(userId, id, request);
        return ResponseUtils.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        categoryService.delete(userId, id);
        return ResponseUtils.success(Boolean.TRUE);
    }

    @PutMapping("/sort")
    public ApiResponse<Object> sort(@Valid @RequestBody SortCategoriesRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        categoryService.sort(userId, request);
        return ResponseUtils.success();
    }
}
