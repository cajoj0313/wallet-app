package com.mypocket.auth.service;

import com.mypocket.auth.dto.LoginRequest;
import com.mypocket.auth.dto.RefreshTokenRequest;
import com.mypocket.auth.vo.LoginResponse;
import com.mypocket.common.config.JwtProperties;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.common.security.JwtTokenProvider;
import com.mypocket.token.entity.RefreshTokenEntity;
import com.mypocket.token.service.RefreshTokenService;
import com.mypocket.user.entity.UserEntity;
import com.mypocket.user.service.UserService;
import com.mypocket.common.util.PasswordUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final int USER_STATUS_ENABLED = 1;

    private final UserService userService;
    private final RefreshTokenService refreshTokenService;
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtProperties jwtProperties;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        UserEntity user = userService.getByUsername(request.getUsername());
        if (user == null || !PasswordUtils.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BizException(ErrorCode.UNAUTHORIZED, "用户名或密码错误");
        }
        if (user.getStatus() == null || user.getStatus() != USER_STATUS_ENABLED) {
            throw new BizException(ErrorCode.FORBIDDEN, "用户已禁用");
        }
        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getUsername());
        RefreshTokenEntity refreshToken = refreshTokenService.createToken(user.getId());
        return buildLoginResponse(user, accessToken, refreshToken.getRefreshToken());
    }

    @Transactional
    public LoginResponse refresh(RefreshTokenRequest request) {
        RefreshTokenEntity refreshToken = refreshTokenService.rotateToken(request.getRefreshToken());
        UserEntity user = userService.getRequiredById(refreshToken.getUserId());
        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getUsername());
        return buildLoginResponse(user, accessToken, refreshToken.getRefreshToken());
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        refreshTokenService.invalidateToken(request.getRefreshToken());
    }

    private LoginResponse buildLoginResponse(UserEntity user, String accessToken, String refreshToken) {
        return new LoginResponse(
            accessToken,
            refreshToken,
            jwtProperties.getAccessTokenExpireSeconds(),
            new LoginResponse.UserInfo(user.getId(), user.getUsername(), user.getNickname())
        );
    }
}
