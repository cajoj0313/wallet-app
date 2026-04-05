package com.mypocket.category.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.mypocket.category.dto.SaveCategoryRequest;
import com.mypocket.category.dto.SortCategoriesRequest;
import com.mypocket.category.entity.CategoryEntity;
import com.mypocket.category.mapper.CategoryMapper;
import com.mypocket.category.vo.CategoryVO;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryMapper categoryMapper;

    public List<CategoryVO> tree(Long userId, String type) {
        LambdaQueryWrapper<CategoryEntity> wrapper = new LambdaQueryWrapper<CategoryEntity>()
            .eq(CategoryEntity::getUserId, userId)
            .orderByAsc(CategoryEntity::getSortOrder)
            .orderByAsc(CategoryEntity::getId);
        if (type != null && !type.isBlank()) {
            wrapper.eq(CategoryEntity::getType, type);
        }
        List<CategoryEntity> entities = categoryMapper.selectList(wrapper);
        Map<Long, CategoryVO> voMap = entities.stream()
            .map(this::toVO)
            .collect(Collectors.toMap(CategoryVO::getId, Function.identity()));
        List<CategoryVO> roots = new ArrayList<>();
        for (CategoryEntity entity : entities) {
            CategoryVO current = voMap.get(entity.getId());
            if (entity.getParentId() == null || entity.getParentId() == 0L) {
                roots.add(current);
            } else {
                CategoryVO parent = voMap.get(entity.getParentId());
                if (parent != null) {
                    parent.getChildren().add(current);
                }
            }
        }
        return roots;
    }

    @Transactional
    public Long create(Long userId, SaveCategoryRequest request) {
        CategoryEntity entity = new CategoryEntity();
        entity.setUserId(userId);
        entity.setParentId(request.getParentId());
        entity.setName(request.getName().trim());
        entity.setIcon(request.getIcon());
        entity.setColor(request.getColor());
        entity.setType(request.getType());
        entity.setIsSystem(0);
        entity.setSortOrder(nextSortOrder(userId, request.getType(), request.getParentId()));
        categoryMapper.insert(entity);
        return entity.getId();
    }

    @Transactional
    public void update(Long userId, Long id, SaveCategoryRequest request) {
        CategoryEntity entity = requireOwnedCategory(userId, id);
        if (entity.getIsSystem() != null && entity.getIsSystem() == 1) {
            throw new BizException(ErrorCode.CONFLICT, "系统分类不允许编辑");
        }
        categoryMapper.update(
            null,
            new LambdaUpdateWrapper<CategoryEntity>()
                .eq(CategoryEntity::getId, id)
                .eq(CategoryEntity::getUserId, userId)
                .set(CategoryEntity::getParentId, request.getParentId())
                .set(CategoryEntity::getName, request.getName().trim())
                .set(CategoryEntity::getIcon, request.getIcon())
                .set(CategoryEntity::getColor, request.getColor())
                .set(CategoryEntity::getType, request.getType())
                .set(CategoryEntity::getIsSystem, entity.getIsSystem())
        );
    }

    @Transactional
    public void delete(Long userId, Long id) {
        CategoryEntity entity = requireOwnedCategory(userId, id);
        if (entity.getIsSystem() != null && entity.getIsSystem() == 1) {
            throw new BizException(ErrorCode.CONFLICT, "系统分类不允许删除");
        }
        long childCount = categoryMapper.selectCount(
            new LambdaQueryWrapper<CategoryEntity>()
                .eq(CategoryEntity::getUserId, userId)
                .eq(CategoryEntity::getParentId, id)
        );
        if (childCount > 0) {
            throw new BizException(ErrorCode.CONFLICT, "请先删除二级分类");
        }
        categoryMapper.deleteById(id);
    }

    @Transactional
    public void sort(Long userId, SortCategoriesRequest request) {
        for (SortCategoriesRequest.Item item : request.getItems()) {
            requireOwnedCategory(userId, item.getId());
            categoryMapper.update(
                null,
                new LambdaUpdateWrapper<CategoryEntity>()
                    .eq(CategoryEntity::getId, item.getId())
                    .eq(CategoryEntity::getUserId, userId)
                    .set(CategoryEntity::getSortOrder, item.getSortOrder())
            );
        }
    }

    private int nextSortOrder(Long userId, String type, Long parentId) {
        int max = categoryMapper.selectList(
                new LambdaQueryWrapper<CategoryEntity>()
                    .eq(CategoryEntity::getUserId, userId)
                    .eq(CategoryEntity::getType, type)
                    .eq(CategoryEntity::getParentId, parentId)
            ).stream()
            .map(CategoryEntity::getSortOrder)
            .filter(v -> v != null)
            .mapToInt(Integer::intValue)
            .max()
            .orElse(0);
        return max + 1;
    }

    private CategoryEntity requireOwnedCategory(Long userId, Long id) {
        CategoryEntity entity = categoryMapper.selectOne(
            new LambdaQueryWrapper<CategoryEntity>()
                .eq(CategoryEntity::getId, id)
                .eq(CategoryEntity::getUserId, userId)
                .last("limit 1")
        );
        if (entity == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "分类不存在");
        }
        return entity;
    }

    private CategoryVO toVO(CategoryEntity entity) {
        CategoryVO vo = new CategoryVO();
        vo.setId(entity.getId());
        vo.setName(entity.getName());
        vo.setIcon(entity.getIcon());
        vo.setColor(entity.getColor());
        vo.setType(entity.getType());
        vo.setIsSystem(entity.getIsSystem());
        vo.setSortOrder(entity.getSortOrder());
        return vo;
    }
}
