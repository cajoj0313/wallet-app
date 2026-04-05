package com.mypocket.auth.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;

import com.mypocket.auth.dto.LoginRequest;
import com.mypocket.auth.vo.LoginResponse;
import com.mypocket.common.config.JwtProperties;
import com.mypocket.common.exception.BizException;
import com.mypocket.common.security.JwtTokenProvider;
import com.mypocket.token.entity.RefreshTokenEntity;
import com.mypocket.token.service.RefreshTokenService;
import com.mypocket.user.entity.UserEntity;
import com.mypocket.user.service.UserService;
import java.time.LocalDateTime;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

class AuthServiceTest {

    private UserService userService;
    private RefreshTokenService refreshTokenService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userService = Mockito.mock(UserService.class);
        refreshTokenService = Mockito.mock(RefreshTokenService.class);

        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setSecret("iSFFQdYxFA86EXRJohOOaEfxnD2xJnOo9f0gzwqXMGk");
        jwtProperties.setAccessTokenExpireSeconds(7200L);
        jwtProperties.setRefreshTokenExpireSeconds(2592000L);

        JwtTokenProvider jwtTokenProvider = new JwtTokenProvider(jwtProperties);
        authService = new AuthService(userService, refreshTokenService, jwtTokenProvider, jwtProperties);
    }

    @Test
    void shouldLoginSuccessfully() {
        UserEntity user = new UserEntity();
        user.setId(1L);
        user.setUsername("demo");
        user.setNickname("演示用户");
        user.setPasswordHash("{noop}123456");
        user.setStatus(1);

        RefreshTokenEntity refreshToken = new RefreshTokenEntity();
        refreshToken.setUserId(1L);
        refreshToken.setRefreshToken("refresh-token");
        refreshToken.setExpiredAt(LocalDateTime.now().plusDays(30));
        refreshToken.setStatus(1);

        when(userService.getByUsername("demo")).thenReturn(user);
        when(refreshTokenService.createToken(anyLong())).thenReturn(refreshToken);

        LoginRequest request = new LoginRequest();
        request.setUsername("demo");
        request.setPassword("123456");

        LoginResponse response = authService.login(request);

        assertEquals("demo", response.getUserInfo().getUsername());
        assertEquals("refresh-token", response.getRefreshToken());
        assertEquals(7200L, response.getExpiresIn());
    }

    @Test
    void shouldThrowWhenPasswordInvalid() {
        UserEntity user = new UserEntity();
        user.setId(1L);
        user.setUsername("demo");
        user.setPasswordHash("{noop}123456");
        user.setStatus(1);

        when(userService.getByUsername("demo")).thenReturn(user);

        LoginRequest request = new LoginRequest();
        request.setUsername("demo");
        request.setPassword("wrong");

        assertThrows(BizException.class, () -> authService.login(request));
    }
}
