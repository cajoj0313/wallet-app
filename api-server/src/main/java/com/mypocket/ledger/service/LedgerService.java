package com.mypocket.ledger.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.ledger.dto.CreateLedgerRequest;
import com.mypocket.ledger.dto.UpdateLedgerRequest;
import com.mypocket.ledger.entity.LedgerEntity;
import com.mypocket.ledger.mapper.LedgerMapper;
import com.mypocket.ledger.vo.LedgerVO;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LedgerService {

    private final LedgerMapper ledgerMapper;

    public List<LedgerVO> listByUserId(Long userId) {
        return ledgerMapper.selectList(
                new LambdaQueryWrapper<LedgerEntity>()
                    .eq(LedgerEntity::getUserId, userId)
                    .orderByDesc(LedgerEntity::getIsDefault)
                    .orderByAsc(LedgerEntity::getId)
            ).stream()
            .map(this::toVO)
            .toList();
    }

    @Transactional
    public Long create(Long userId, CreateLedgerRequest request) {
        LedgerEntity entity = new LedgerEntity();
        entity.setUserId(userId);
        entity.setName(request.getName().trim());
        entity.setDescription(request.getDescription());
        entity.setColor(request.getColor());
        entity.setIsDefault(0);
        ledgerMapper.insert(entity);
        return entity.getId();
    }

    @Transactional
    public void update(Long userId, Long id, UpdateLedgerRequest request) {
        requireOwnedLedger(userId, id);
        ledgerMapper.update(
            null,
            new LambdaUpdateWrapper<LedgerEntity>()
                .eq(LedgerEntity::getId, id)
                .eq(LedgerEntity::getUserId, userId)
                .set(LedgerEntity::getName, request.getName().trim())
                .set(LedgerEntity::getDescription, request.getDescription())
                .set(LedgerEntity::getColor, request.getColor())
        );
    }

    @Transactional
    public void delete(Long userId, Long id) {
        LedgerEntity ledger = requireOwnedLedger(userId, id);
        long count = ledgerMapper.selectCount(
            new LambdaQueryWrapper<LedgerEntity>().eq(LedgerEntity::getUserId, userId)
        );
        if (count <= 1) {
            throw new BizException(ErrorCode.CONFLICT, "至少保留一个账本");
        }
        if (ledger.getIsDefault() != null && ledger.getIsDefault() == 1) {
            throw new BizException(ErrorCode.CONFLICT, "默认账本不允许删除");
        }
        ledgerMapper.deleteById(id);
    }

    private LedgerEntity requireOwnedLedger(Long userId, Long id) {
        LedgerEntity ledger = ledgerMapper.selectOne(
            new LambdaQueryWrapper<LedgerEntity>()
                .eq(LedgerEntity::getId, id)
                .eq(LedgerEntity::getUserId, userId)
                .last("limit 1")
        );
        if (ledger == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "账本不存在");
        }
        return ledger;
    }

    private LedgerVO toVO(LedgerEntity entity) {
        return new LedgerVO(
            entity.getId(),
            entity.getName(),
            entity.getDescription(),
            entity.getColor(),
            entity.getIsDefault()
        );
    }
}
