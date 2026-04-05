package com.mypocket.statistics.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.mypocket.budget.entity.BudgetEntity;
import com.mypocket.budget.mapper.BudgetMapper;
import com.mypocket.category.entity.CategoryEntity;
import com.mypocket.category.mapper.CategoryMapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.ledger.entity.LedgerEntity;
import com.mypocket.ledger.mapper.LedgerMapper;
import com.mypocket.statistics.vo.CategoryRankingVO;
import com.mypocket.statistics.vo.DashboardStatisticsVO;
import com.mypocket.statistics.vo.TrendPointVO;
import com.mypocket.transaction.entity.TransactionRecordEntity;
import com.mypocket.transaction.mapper.TransactionRecordMapper;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StatisticsService {

    private final LedgerMapper ledgerMapper;
    private final TransactionRecordMapper transactionRecordMapper;
    private final BudgetMapper budgetMapper;
    private final CategoryMapper categoryMapper;

    public DashboardStatisticsVO dashboard(Long userId, Long ledgerId, String month) {
        requireOwnedLedger(userId, ledgerId);
        YearMonth yearMonth = YearMonth.parse(month);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<TransactionRecordEntity> records = transactionRecordMapper.selectList(
            new LambdaQueryWrapper<TransactionRecordEntity>()
                .eq(TransactionRecordEntity::getUserId, userId)
                .eq(TransactionRecordEntity::getLedgerId, ledgerId)
                .between(TransactionRecordEntity::getTransactionDate, start, end)
        );
        BigDecimal income = sum(records, "income");
        BigDecimal expense = sum(records, "expense");
        BigDecimal balance = income.subtract(expense);
        BigDecimal budgetAmount = budgetMapper.selectList(
            new LambdaQueryWrapper<BudgetEntity>()
                .eq(BudgetEntity::getUserId, userId)
                .eq(BudgetEntity::getLedgerId, ledgerId)
                .eq(BudgetEntity::getPeriodType, "month")
                .eq(BudgetEntity::getPeriodValue, month)
        ).stream().map(BudgetEntity::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal budgetUsedPercent = budgetAmount.compareTo(BigDecimal.ZERO) == 0
            ? BigDecimal.ZERO
            : expense.multiply(BigDecimal.valueOf(100)).divide(budgetAmount, 2, RoundingMode.HALF_UP);
        return new DashboardStatisticsVO(income, expense, balance, budgetAmount, budgetUsedPercent);
    }

    public List<TrendPointVO> trend(Long userId, Long ledgerId, String type, String granularity, String range) {
        requireOwnedLedger(userId, ledgerId);
        List<TransactionRecordEntity> records = findRecords(userId, ledgerId, type, granularity, range);
        LinkedHashMap<String, BigDecimal> buckets = initBuckets(granularity, range);
        for (TransactionRecordEntity record : records) {
            String key = bucketKey(record.getTransactionDate().toLocalDate(), granularity);
            if (buckets.containsKey(key)) {
                buckets.put(key, buckets.get(key).add(record.getAmount()));
            }
        }
        return buckets.entrySet().stream().map(entry -> new TrendPointVO(entry.getKey(), entry.getValue())).toList();
    }

    public List<CategoryRankingVO> categoryRanking(Long userId, Long ledgerId, String type, String granularity, String range) {
        requireOwnedLedger(userId, ledgerId);
        List<TransactionRecordEntity> records = findRecords(userId, ledgerId, type, granularity, range);
        if (records.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, BigDecimal> amountMap = records.stream().collect(Collectors.groupingBy(
            TransactionRecordEntity::getCategoryId,
            Collectors.reducing(BigDecimal.ZERO, TransactionRecordEntity::getAmount, BigDecimal::add)
        ));
        BigDecimal total = amountMap.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        Set<Long> categoryIds = amountMap.keySet();
        Map<Long, CategoryEntity> categoryMap = categoryMapper.selectBatchIds(categoryIds).stream()
            .collect(Collectors.toMap(CategoryEntity::getId, Function.identity()));
        return amountMap.entrySet().stream()
            .sorted((a, b) -> b.getValue().compareTo(a.getValue()))
            .map(entry -> new CategoryRankingVO(
                entry.getKey(),
                categoryMap.get(entry.getKey()) == null ? null : categoryMap.get(entry.getKey()).getName(),
                entry.getValue(),
                total.compareTo(BigDecimal.ZERO) == 0
                    ? BigDecimal.ZERO
                    : entry.getValue().multiply(BigDecimal.valueOf(100)).divide(total, 2, RoundingMode.HALF_UP)
            ))
            .toList();
    }

    private List<TransactionRecordEntity> findRecords(Long userId, Long ledgerId, String type, String granularity, String range) {
        DateRange dateRange = resolveRange(granularity, range);
        return transactionRecordMapper.selectList(
            new LambdaQueryWrapper<TransactionRecordEntity>()
                .eq(TransactionRecordEntity::getUserId, userId)
                .eq(TransactionRecordEntity::getLedgerId, ledgerId)
                .eq(TransactionRecordEntity::getType, type)
                .between(TransactionRecordEntity::getTransactionDate, dateRange.start(), dateRange.end())
                .orderByAsc(TransactionRecordEntity::getTransactionDate)
        );
    }

    private DateRange resolveRange(String granularity, String range) {
        return switch (granularity) {
            case "month" -> {
                YearMonth ym = YearMonth.parse(range);
                yield new DateRange(ym.atDay(1).atStartOfDay(), ym.atEndOfMonth().atTime(23, 59, 59));
            }
            case "year" -> {
                int year = Integer.parseInt(range);
                yield new DateRange(LocalDate.of(year, 1, 1).atStartOfDay(), LocalDate.of(year, 12, 31).atTime(23, 59, 59));
            }
            case "week" -> {
                String[] parts = range.split("-W");
                if (parts.length != 2) {
                    throw new BizException(ErrorCode.PARAM_ERROR, "周范围格式错误");
                }
                int year = Integer.parseInt(parts[0]);
                int week = Integer.parseInt(parts[1]);
                LocalDate firstDay = LocalDate.of(year, 1, 4)
                    .with(java.time.temporal.IsoFields.WEEK_OF_WEEK_BASED_YEAR, week)
                    .with(DayOfWeek.MONDAY);
                yield new DateRange(firstDay.atStartOfDay(), firstDay.plusDays(6).atTime(23, 59, 59));
            }
            default -> throw new BizException(ErrorCode.PARAM_ERROR, "granularity 参数错误");
        };
    }

    private LinkedHashMap<String, BigDecimal> initBuckets(String granularity, String range) {
        LinkedHashMap<String, BigDecimal> buckets = new LinkedHashMap<>();
        switch (granularity) {
            case "month" -> {
                YearMonth ym = YearMonth.parse(range);
                for (int day = 1; day <= ym.lengthOfMonth(); day++) {
                    buckets.put(String.format("%02d-%02d", ym.getMonthValue(), day), BigDecimal.ZERO);
                }
            }
            case "year" -> {
                for (int month = 1; month <= 12; month++) {
                    buckets.put(String.format("%02d", month), BigDecimal.ZERO);
                }
            }
            case "week" -> {
                String[] labels = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
                for (String label : labels) {
                    buckets.put(label, BigDecimal.ZERO);
                }
            }
            default -> throw new BizException(ErrorCode.PARAM_ERROR, "granularity 参数错误");
        }
        return buckets;
    }

    private String bucketKey(LocalDate date, String granularity) {
        return switch (granularity) {
            case "month" -> String.format("%02d-%02d", date.getMonthValue(), date.getDayOfMonth());
            case "year" -> String.format("%02d", date.getMonthValue());
            case "week" -> switch (date.getDayOfWeek()) {
                case MONDAY -> "Mon";
                case TUESDAY -> "Tue";
                case WEDNESDAY -> "Wed";
                case THURSDAY -> "Thu";
                case FRIDAY -> "Fri";
                case SATURDAY -> "Sat";
                case SUNDAY -> "Sun";
            };
            default -> throw new BizException(ErrorCode.PARAM_ERROR, "granularity 参数错误");
        };
    }

    private BigDecimal sum(List<TransactionRecordEntity> records, String type) {
        return records.stream()
            .filter(record -> type.equals(record.getType()))
            .map(TransactionRecordEntity::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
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

    private record DateRange(LocalDateTime start, LocalDateTime end) {
    }
}
