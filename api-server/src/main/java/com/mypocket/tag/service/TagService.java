package com.mypocket.tag.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.tag.dto.SaveTagRequest;
import com.mypocket.tag.entity.TagEntity;
import com.mypocket.tag.mapper.TagMapper;
import com.mypocket.tag.vo.TagVO;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TagService {

    private final TagMapper tagMapper;

    public List<TagVO> listByUserId(Long userId) {
        return tagMapper.selectList(
                new LambdaQueryWrapper<TagEntity>()
                    .eq(TagEntity::getUserId, userId)
                    .orderByAsc(TagEntity::getId)
            ).stream()
            .map(entity -> new TagVO(entity.getId(), entity.getName(), entity.getColor()))
            .toList();
    }

    @Transactional
    public Long create(Long userId, SaveTagRequest request) {
        TagEntity entity = new TagEntity();
        entity.setUserId(userId);
        entity.setName(request.getName().trim());
        entity.setColor(request.getColor());
        tagMapper.insert(entity);
        return entity.getId();
    }

    @Transactional
    public void update(Long userId, Long id, SaveTagRequest request) {
        requireOwnedTag(userId, id);
        tagMapper.update(
            null,
            new LambdaUpdateWrapper<TagEntity>()
                .eq(TagEntity::getId, id)
                .eq(TagEntity::getUserId, userId)
                .set(TagEntity::getName, request.getName().trim())
                .set(TagEntity::getColor, request.getColor())
        );
    }

    @Transactional
    public void delete(Long userId, Long id) {
        requireOwnedTag(userId, id);
        tagMapper.deleteById(id);
    }

    private void requireOwnedTag(Long userId, Long id) {
        TagEntity entity = tagMapper.selectOne(
            new LambdaQueryWrapper<TagEntity>()
                .eq(TagEntity::getId, id)
                .eq(TagEntity::getUserId, userId)
                .last("limit 1")
        );
        if (entity == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "标签不存在");
        }
    }
}
