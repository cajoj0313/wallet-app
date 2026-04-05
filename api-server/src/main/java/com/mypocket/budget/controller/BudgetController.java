package com.mypocket.budget.controller;

import com.mypocket.budget.dto.SaveBudgetRequest;
import com.mypocket.budget.dto.UpdateBudgetRequest;
import com.mypocket.budget.service.BudgetService;
import com.mypocket.budget.vo.BudgetProgressVO;
import com.mypocket.budget.vo.BudgetVO;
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
@RequestMapping("/api/v1/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ApiResponse<List<BudgetVO>> list(
        @RequestParam Long ledgerId,
        @RequestParam String periodType,
        @RequestParam String periodValue
    ) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(budgetService.list(userId, ledgerId, periodType, periodValue));
    }

    @GetMapping("/progress")
    public ApiResponse<List<BudgetProgressVO>> progress(
        @RequestParam Long ledgerId,
        @RequestParam String periodType,
        @RequestParam String periodValue
    ) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(budgetService.progress(userId, ledgerId, periodType, periodValue));
    }

    @PostMapping
    public ApiResponse<Map<String, Long>> create(@Valid @RequestBody SaveBudgetRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(Map.of("id", budgetService.create(userId, request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Object> update(@PathVariable Long id, @Valid @RequestBody UpdateBudgetRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        budgetService.update(userId, id, request);
        return ResponseUtils.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        budgetService.delete(userId, id);
        return ResponseUtils.success(Boolean.TRUE);
    }
}
