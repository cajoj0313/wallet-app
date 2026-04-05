package com.mypocket.budget.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.mypocket.budget.dto.SaveBudgetRequest;
import com.mypocket.budget.dto.UpdateBudgetRequest;
import com.mypocket.budget.entity.BudgetEntity;
import com.mypocket.budget.mapper.BudgetMapper;
import com.mypocket.budget.vo.BudgetProgressVO;
import com.mypocket.budget.vo.BudgetVO;
import com.mypocket.category.entity.CategoryEntity;
import com.mypocket.category.mapper.CategoryMapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.ledger.entity.LedgerEntity;
import com.mypocket.ledger.mapper.LedgerMapper;
import com.mypocket.transaction.entity.TransactionRecordEntity;
import com.mypocket.transaction.mapper.TransactionRecordMapper;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetMapper budgetMapper;
    private final LedgerMapper ledgerMapper;
    private final CategoryMapper categoryMapper;
    private final TransactionRecordMapper transactionRecordMapper;

    public List<BudgetVO> list(Long userId, Long ledgerId, String periodType, String periodValue) {
        requireOwnedLedger(userId, ledgerId);
        List<BudgetEntity> budgets = budgetMapper.selectList(
            new LambdaQueryWrapper<BudgetEntity>()
                .eq(BudgetEntity::getUserId, userId)
                .eq(BudgetEntity::getLedgerId, ledgerId)
                .eq(BudgetEntity::getPeriodType, normalizePeriodType(periodType))
                .eq(BudgetEntity::getPeriodValue, periodValue)
                .orderByAsc(BudgetEntity::getCategoryId)
        );
        if (budgets.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, CategoryEntity> categoryMap = categoryMapper.selectBatchIds(
            budgets.stream().map(BudgetEntity::getCategoryId).collect(Collectors.toSet())
        ).stream().collect(Collectors.toMap(CategoryEntity::getId, Function.identity()));
        return budgets.stream()
            .map(budget -> new BudgetVO(
                budget.getId(),
                budget.getLedgerId(),
                budget.getCategoryId(),
                categoryMap.get(budget.getCategoryId()) == null ? null : categoryMap.get(budget.getCategoryId()).getName(),
                budget.getAmount(),
                budget.getPeriodType(),
                budget.getPeriodValue()
            ))
            .toList();
    }

    public List<BudgetProgressVO> progress(Long userId, Long ledgerId, String periodType, String periodValue) {
        String normalizedPeriodType = normalizePeriodType(periodType);
        List<BudgetEntity> budgets = budgetMapper.selectList(
            new LambdaQueryWrapper<BudgetEntity>()
                .eq(BudgetEntity::getUserId, userId)
                .eq(BudgetEntity::getLedgerId, ledgerId)
                .eq(BudgetEntity::getPeriodType, normalizedPeriodType)
                .eq(BudgetEntity::getPeriodValue, periodValue)
        );
        if (budgets.isEmpty()) {
            return Collections.emptyList();
        }
        Set<Long> categoryIds = budgets.stream().map(BudgetEntity::getCategoryId).collect(Collectors.toSet());
        Map<Long, CategoryEntity> categoryMap = categoryMapper.selectBatchIds(categoryIds).stream()
            .collect(Collectors.toMap(CategoryEntity::getId, Function.identity()));
        YearMonth yearMonth = YearMonth.parse(periodValue);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        Map<Long, BigDecimal> spentMap = transactionRecordMapper.selectList(
            new LambdaQueryWrapper<TransactionRecordEntity>()
                .eq(TransactionRecordEntity::getUserId, userId)
                .eq(TransactionRecordEntity::getLedgerId, ledgerId)
                .eq(TransactionRecordEntity::getType, "expense")
                .in(TransactionRecordEntity::getCategoryId, categoryIds)
                .between(TransactionRecordEntity::getTransactionDate, start, end)
        ).stream().collect(Collectors.groupingBy(
            TransactionRecordEntity::getCategoryId,
            Collectors.reducing(BigDecimal.ZERO, TransactionRecordEntity::getAmount, BigDecimal::add)
        ));

        return budgets.stream().map(budget -> {
            BigDecimal spent = spentMap.getOrDefault(budget.getCategoryId(), BigDecimal.ZERO);
            BigDecimal remaining = budget.getAmount().subtract(spent);
            BigDecimal progress = budget.getAmount().compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : spent.multiply(BigDecimal.valueOf(100)).divide(budget.getAmount(), 2, RoundingMode.HALF_UP);
            String status = progress.compareTo(BigDecimal.valueOf(100)) > 0
                ? "over"
                : progress.compareTo(BigDecimal.valueOf(80)) >= 0 ? "warning" : "normal";
            CategoryEntity category = categoryMap.get(budget.getCategoryId());
            return new BudgetProgressVO(
                budget.getCategoryId(),
                category == null ? null : category.getName(),
                budget.getAmount(),
                spent,
                remaining,
                progress,
                status
            );
        }).toList();
    }

    @Transactional
    public Long create(Long userId, SaveBudgetRequest request) {
        validateBudgetRequest(userId, request.getLedgerId(), request.getCategoryId(), request.getPeriodType(), request.getPeriodValue());
        long count = budgetMapper.selectCount(
            new LambdaQueryWrapper<BudgetEntity>()
                .eq(BudgetEntity::getUserId, userId)
                .eq(BudgetEntity::getLedgerId, request.getLedgerId())
                .eq(BudgetEntity::getCategoryId, request.getCategoryId())
                .eq(BudgetEntity::getPeriodType, normalizePeriodType(request.getPeriodType()))
                .eq(BudgetEntity::getPeriodValue, request.getPeriodValue())
        );
        if (count > 0) {
            throw new BizException(ErrorCode.CONFLICT, "预算已存在");
        }
        BudgetEntity entity = new BudgetEntity();
        entity.setUserId(userId);
        entity.setLedgerId(request.getLedgerId());
        entity.setCategoryId(request.getCategoryId());
        entity.setPeriodType(normalizePeriodType(request.getPeriodType()));
        entity.setPeriodValue(request.getPeriodValue());
        entity.setAmount(request.getAmount());
        budgetMapper.insert(entity);
        return entity.getId();
    }

    @Transactional
    public void update(Long userId, Long id, UpdateBudgetRequest request) {
        requireOwnedBudget(userId, id);
        budgetMapper.update(
            null,
            new LambdaUpdateWrapper<BudgetEntity>()
                .eq(BudgetEntity::getId, id)
                .eq(BudgetEntity::getUserId, userId)
                .set(BudgetEntity::getAmount, request.getAmount())
        );
    }

    @Transactional
    public void delete(Long userId, Long id) {
        requireOwnedBudget(userId, id);
        budgetMapper.deleteById(id);
    }

    private void validateBudgetRequest(Long userId, Long ledgerId, Long categoryId, String periodType, String periodValue) {
        requireOwnedLedger(userId, ledgerId);
        CategoryEntity category = categoryMapper.selectOne(
            new LambdaQueryWrapper<CategoryEntity>()
                .eq(CategoryEntity::getId, categoryId)
                .eq(CategoryEntity::getUserId, userId)
                .last("limit 1")
        );
        if (category == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "分类不存在");
        }
        if (!"expense".equalsIgnoreCase(category.getType())) {
            throw new BizException(ErrorCode.PARAM_ERROR, "预算只能设置在支出分类");
        }
        normalizePeriodType(periodType);
        YearMonth.parse(periodValue);
    }

    private LedgerEntity requireOwnedLedger(Long userId, Long ledgerId) {
        LedgerEntity ledger = ledgerMapper.selectOne(
            new LambdaQueryWrapper<LedgerEntity>()
                .eq(LedgerEntity::getId, ledgerId)
                .eq(LedgerEntity::getUserId, userId)
                .last("limit 1")
        );
        if (ledger == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "账本不存在");
        }
        return ledger;
    }

    private BudgetEntity requireOwnedBudget(Long userId, Long id) {
        BudgetEntity budget = budgetMapper.selectOne(
            new LambdaQueryWrapper<BudgetEntity>()
                .eq(BudgetEntity::getId, id)
                .eq(BudgetEntity::getUserId, userId)
                .last("limit 1")
        );
        if (budget == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "预算不存在");
        }
        return budget;
    }

    private String normalizePeriodType(String periodType) {
        if (!"month".equalsIgnoreCase(periodType)) {
            throw new BizException(ErrorCode.PARAM_ERROR, "当前仅支持 month");
        }
        return "month";
    }
}
