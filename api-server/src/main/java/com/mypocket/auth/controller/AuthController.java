package com.mypocket.auth.controller;

import com.mypocket.auth.dto.LoginRequest;
import com.mypocket.auth.dto.RefreshTokenRequest;
import com.mypocket.auth.service.AuthService;
import com.mypocket.auth.vo.LoginResponse;
import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import com.mypocket.user.entity.UserEntity;
import com.mypocket.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseUtils.success(authService.login(request));
    }

    @PostMapping("/refresh")
    public ApiResponse<LoginResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseUtils.success(authService.refresh(request));
    }

    @GetMapping("/me")
    public ApiResponse<Object> me() {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        UserEntity user = userService.getRequiredById(userId);
        return ResponseUtils.success(new LoginResponse.UserInfo(user.getId(), user.getUsername(), user.getNickname()));
    }

    @PostMapping("/logout")
    public ApiResponse<Boolean> logout(@Valid @RequestBody RefreshTokenRequest request) {
        authService.logout(request);
        return ResponseUtils.success(Boolean.TRUE);
    }
}
