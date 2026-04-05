package com.mypocket.common.security;

import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class UserContextHolder {

    private UserContextHolder() {
    }

    public static UserContext getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserContext userContext)) {
            throw new BizException(ErrorCode.UNAUTHORIZED, "未登录");
        }
        return userContext;
    }
}
