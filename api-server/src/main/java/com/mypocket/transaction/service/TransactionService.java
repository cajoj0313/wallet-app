package com.mypocket.transaction.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.mypocket.category.entity.CategoryEntity;
import com.mypocket.category.mapper.CategoryMapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.ledger.entity.LedgerEntity;
import com.mypocket.ledger.mapper.LedgerMapper;
import com.mypocket.tag.entity.TagEntity;
import com.mypocket.tag.mapper.TagMapper;
import com.mypocket.transaction.dto.SaveTransactionRequest;
import com.mypocket.transaction.entity.TransactionRecordEntity;
import com.mypocket.transaction.entity.TransactionTagRelEntity;
import com.mypocket.transaction.mapper.TransactionRecordMapper;
import com.mypocket.transaction.mapper.TransactionTagRelMapper;
import com.mypocket.transaction.vo.PageResult;
import com.mypocket.transaction.vo.TransactionDetailVO;
import com.mypocket.transaction.vo.TransactionTagVO;
import java.time.LocalDate;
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
public class TransactionService {

    private final TransactionRecordMapper transactionRecordMapper;
    private final TransactionTagRelMapper transactionTagRelMapper;
    private final LedgerMapper ledgerMapper;
    private final CategoryMapper categoryMapper;
    private final TagMapper tagMapper;

    public PageResult<TransactionDetailVO> page(Long userId, Long ledgerId, String month, Integer pageNo, Integer pageSize) {
        requireOwnedLedger(userId, ledgerId);
        int safePageNo = pageNo == null || pageNo < 1 ? 1 : pageNo;
        int safePageSize = pageSize == null || pageSize < 1 ? 20 : Math.min(pageSize, 100);
        LambdaQueryWrapper<TransactionRecordEntity> wrapper = new LambdaQueryWrapper<TransactionRecordEntity>()
            .eq(TransactionRecordEntity::getUserId, userId)
            .eq(TransactionRecordEntity::getLedgerId, ledgerId)
            .orderByDesc(TransactionRecordEntity::getTransactionDate)
            .orderByDesc(TransactionRecordEntity::getId);
        applyMonthFilter(wrapper, month);
        long total = transactionRecordMapper.selectCount(wrapper);
        int offset = (safePageNo - 1) * safePageSize;
        List<TransactionRecordEntity> records = transactionRecordMapper.selectList(wrapper.last("limit " + offset + "," + safePageSize));
        return new PageResult<>(toDetailList(records), safePageNo, safePageSize, total);
    }

    public TransactionDetailVO detail(Long userId, Long id) {
        return toDetail(requireOwnedTransaction(userId, id));
    }

    @Transactional
    public Long create(Long userId, SaveTransactionRequest request) {
        validateReferences(userId, request);
        TransactionRecordEntity entity = new TransactionRecordEntity();
        entity.setUserId(userId);
        entity.setLedgerId(request.getLedgerId());
        entity.setType(request.getType());
        entity.setAmount(request.getAmount());
        entity.setCategoryId(request.getCategoryId());
        entity.setSubCategoryId(request.getSubCategoryId());
        entity.setNote(request.getNote());
        entity.setTransactionDate(request.getTransactionDate());
        transactionRecordMapper.insert(entity);
        saveTags(entity.getId(), request.getTagIds());
        return entity.getId();
    }

    @Transactional
    public void update(Long userId, Long id, SaveTransactionRequest request) {
        requireOwnedTransaction(userId, id);
        validateReferences(userId, request);
        transactionRecordMapper.updateById(toEntity(userId, id, request));
        transactionTagRelMapper.delete(
            new LambdaQueryWrapper<TransactionTagRelEntity>().eq(TransactionTagRelEntity::getTransactionId, id)
        );
        saveTags(id, request.getTagIds());
    }

    @Transactional
    public void delete(Long userId, Long id) {
        requireOwnedTransaction(userId, id);
        transactionTagRelMapper.delete(
            new LambdaQueryWrapper<TransactionTagRelEntity>().eq(TransactionTagRelEntity::getTransactionId, id)
        );
        transactionRecordMapper.deleteById(id);
    }

    private void validateReferences(Long userId, SaveTransactionRequest request) {
        requireOwnedLedger(userId, request.getLedgerId());
        requireOwnedCategory(userId, request.getCategoryId());
        if (request.getSubCategoryId() != null) {
            requireOwnedCategory(userId, request.getSubCategoryId());
        }
        if (request.getTagIds() != null && !request.getTagIds().isEmpty()) {
            long count = tagMapper.selectCount(
                new LambdaQueryWrapper<TagEntity>()
                    .eq(TagEntity::getUserId, userId)
                    .in(TagEntity::getId, request.getTagIds())
            );
            if (count != request.getTagIds().size()) {
                throw new BizException(ErrorCode.PARAM_ERROR, "标签参数无效");
            }
        }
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

    private CategoryEntity requireOwnedCategory(Long userId, Long categoryId) {
        CategoryEntity category = categoryMapper.selectOne(
            new LambdaQueryWrapper<CategoryEntity>()
                .eq(CategoryEntity::getId, categoryId)
                .eq(CategoryEntity::getUserId, userId)
                .last("limit 1")
        );
        if (category == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "分类不存在");
        }
        return category;
    }

    private TransactionRecordEntity requireOwnedTransaction(Long userId, Long id) {
        TransactionRecordEntity entity = transactionRecordMapper.selectOne(
            new LambdaQueryWrapper<TransactionRecordEntity>()
                .eq(TransactionRecordEntity::getId, id)
                .eq(TransactionRecordEntity::getUserId, userId)
                .last("limit 1")
        );
        if (entity == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "交易不存在");
        }
        return entity;
    }

    private void applyMonthFilter(LambdaQueryWrapper<TransactionRecordEntity> wrapper, String month) {
        if (month == null || month.isBlank()) {
            return;
        }
        YearMonth yearMonth = YearMonth.parse(month);
        LocalDateTime start = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime end = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        wrapper.between(TransactionRecordEntity::getTransactionDate, start, end);
    }

    private void saveTags(Long transactionId, List<Long> tagIds) {
        if (tagIds == null || tagIds.isEmpty()) {
            return;
        }
        for (Long tagId : tagIds) {
            TransactionTagRelEntity rel = new TransactionTagRelEntity();
            rel.setTransactionId(transactionId);
            rel.setTagId(tagId);
            transactionTagRelMapper.insert(rel);
        }
    }

    private TransactionRecordEntity toEntity(Long userId, Long id, SaveTransactionRequest request) {
        TransactionRecordEntity entity = new TransactionRecordEntity();
        entity.setId(id);
        entity.setUserId(userId);
        entity.setLedgerId(request.getLedgerId());
        entity.setType(request.getType());
        entity.setAmount(request.getAmount());
        entity.setCategoryId(request.getCategoryId());
        entity.setSubCategoryId(request.getSubCategoryId());
        entity.setNote(request.getNote());
        entity.setTransactionDate(request.getTransactionDate());
        return entity;
    }

    private List<TransactionDetailVO> toDetailList(List<TransactionRecordEntity> records) {
        if (records.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> recordIds = records.stream().map(TransactionRecordEntity::getId).toList();
        Set<Long> categoryIds = records.stream()
            .flatMap(record -> java.util.stream.Stream.of(record.getCategoryId(), record.getSubCategoryId()))
            .filter(java.util.Objects::nonNull)
            .collect(Collectors.toSet());
        Map<Long, CategoryEntity> categoryMap = categoryIds.isEmpty()
            ? Collections.emptyMap()
            : categoryMapper.selectBatchIds(categoryIds).stream().collect(Collectors.toMap(CategoryEntity::getId, Function.identity()));
        List<TransactionTagRelEntity> rels = transactionTagRelMapper.selectList(
            new LambdaQueryWrapper<TransactionTagRelEntity>().in(TransactionTagRelEntity::getTransactionId, recordIds)
        );
        Map<Long, List<TransactionTagRelEntity>> relMap = rels.stream().collect(Collectors.groupingBy(TransactionTagRelEntity::getTransactionId));
        Set<Long> tagIds = rels.stream().map(TransactionTagRelEntity::getTagId).collect(Collectors.toSet());
        Map<Long, TagEntity> tagMap = tagIds.isEmpty()
            ? Collections.emptyMap()
            : tagMapper.selectBatchIds(tagIds).stream().collect(Collectors.toMap(TagEntity::getId, Function.identity()));
        return records.stream().map(record -> toDetail(record, categoryMap, relMap, tagMap)).toList();
    }

    private TransactionDetailVO toDetail(TransactionRecordEntity record) {
        return toDetailList(List.of(record)).get(0);
    }

    private TransactionDetailVO toDetail(
        TransactionRecordEntity record,
        Map<Long, CategoryEntity> categoryMap,
        Map<Long, List<TransactionTagRelEntity>> relMap,
        Map<Long, TagEntity> tagMap
    ) {
        CategoryEntity category = categoryMap.get(record.getCategoryId());
        CategoryEntity subCategory = record.getSubCategoryId() == null ? null : categoryMap.get(record.getSubCategoryId());
        List<TransactionTagRelEntity> rels = relMap.getOrDefault(record.getId(), Collections.emptyList());
        List<Long> tagIds = rels.stream().map(TransactionTagRelEntity::getTagId).toList();
        List<TransactionTagVO> tags = rels.stream()
            .map(rel -> tagMap.get(rel.getTagId()))
            .filter(java.util.Objects::nonNull)
            .map(tag -> new TransactionTagVO(tag.getId(), tag.getName(), tag.getColor()))
            .toList();
        return TransactionDetailVO.builder()
            .id(record.getId())
            .ledgerId(record.getLedgerId())
            .type(record.getType())
            .amount(record.getAmount())
            .categoryId(record.getCategoryId())
            .categoryName(category == null ? null : category.getName())
            .subCategoryId(record.getSubCategoryId())
            .subCategoryName(subCategory == null ? null : subCategory.getName())
            .note(record.getNote())
            .transactionDate(record.getTransactionDate())
            .tagIds(tagIds)
            .tags(tags)
            .build();
    }
}
