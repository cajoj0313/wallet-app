package com.mypocket.ledger.controller;

import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import com.mypocket.ledger.dto.CreateLedgerRequest;
import com.mypocket.ledger.dto.UpdateLedgerRequest;
import com.mypocket.ledger.service.LedgerService;
import com.mypocket.ledger.vo.LedgerVO;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ledgers")
@RequiredArgsConstructor
public class LedgerController {

    private final LedgerService ledgerService;

    @GetMapping
    public ApiResponse<List<LedgerVO>> list() {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(ledgerService.listByUserId(userId));
    }

    @PostMapping
    public ApiResponse<Map<String, Long>> create(@Valid @RequestBody CreateLedgerRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(Map.of("id", ledgerService.create(userId, request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Object> update(@PathVariable Long id, @Valid @RequestBody UpdateLedgerRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        ledgerService.update(userId, id, request);
        return ResponseUtils.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        ledgerService.delete(userId, id);
        return ResponseUtils.success(Boolean.TRUE);
    }
}
