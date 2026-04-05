package com.mypocket.token.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.mypocket.common.config.JwtProperties;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.token.entity.RefreshTokenEntity;
import com.mypocket.token.mapper.RefreshTokenMapper;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final int STATUS_ACTIVE = 1;
    private static final int STATUS_INACTIVE = 0;

    private final RefreshTokenMapper refreshTokenMapper;
    private final JwtProperties jwtProperties;

    @Transactional
    public RefreshTokenEntity createToken(Long userId) {
        RefreshTokenEntity entity = new RefreshTokenEntity();
        entity.setUserId(userId);
        entity.setRefreshToken(UUID.randomUUID() + "-" + UUID.randomUUID());
        entity.setExpiredAt(LocalDateTime.now().plusSeconds(jwtProperties.getRefreshTokenExpireSeconds()));
        entity.setStatus(STATUS_ACTIVE);
        refreshTokenMapper.insert(entity);
        return entity;
    }

    public RefreshTokenEntity verifyToken(String token) {
        RefreshTokenEntity entity = refreshTokenMapper.selectOne(
            new LambdaQueryWrapper<RefreshTokenEntity>()
                .eq(RefreshTokenEntity::getRefreshToken, token)
                .last("limit 1")
        );
        if (entity == null) {
            throw new BizException(ErrorCode.UNAUTHORIZED, "Refresh Token 无效");
        }
        if (!STATUS_ACTIVEEquals(entity.getStatus())) {
            throw new BizException(ErrorCode.UNAUTHORIZED, "Refresh Token 已失效");
        }
        if (entity.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new BizException(ErrorCode.UNAUTHORIZED, "Refresh Token 已过期");
        }
        return entity;
    }

    @Transactional
    public RefreshTokenEntity rotateToken(String oldToken) {
        RefreshTokenEntity current = verifyToken(oldToken);
        invalidateToken(oldToken);
        return createToken(current.getUserId());
    }

    @Transactional
    public void invalidateToken(String token) {
        refreshTokenMapper.update(
            null,
            new LambdaUpdateWrapper<RefreshTokenEntity>()
                .eq(RefreshTokenEntity::getRefreshToken, token)
                .set(RefreshTokenEntity::getStatus, STATUS_INACTIVE)
        );
    }

    private boolean STATUS_ACTIVEEquals(Integer status) {
        return status != null && status == STATUS_ACTIVE;
    }
}
