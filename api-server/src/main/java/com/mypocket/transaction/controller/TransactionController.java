package com.mypocket.transaction.controller;

import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import com.mypocket.transaction.dto.SaveTransactionRequest;
import com.mypocket.transaction.service.TransactionService;
import com.mypocket.transaction.vo.PageResult;
import com.mypocket.transaction.vo.TransactionDetailVO;
import jakarta.validation.Valid;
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
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public ApiResponse<PageResult<TransactionDetailVO>> page(
        @RequestParam Long ledgerId,
        @RequestParam(required = false) String month,
        @RequestParam(required = false) Integer pageNo,
        @RequestParam(required = false) Integer pageSize
    ) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(transactionService.page(userId, ledgerId, month, pageNo, pageSize));
    }

    @GetMapping("/{id}")
    public ApiResponse<TransactionDetailVO> detail(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(transactionService.detail(userId, id));
    }

    @PostMapping
    public ApiResponse<Map<String, Long>> create(@Valid @RequestBody SaveTransactionRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(Map.of("id", transactionService.create(userId, request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Object> update(@PathVariable Long id, @Valid @RequestBody SaveTransactionRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        transactionService.update(userId, id, request);
        return ResponseUtils.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        transactionService.delete(userId, id);
        return ResponseUtils.success(Boolean.TRUE);
    }
}
