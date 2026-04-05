package com.mypocket.common.response;

import com.mypocket.common.constants.ErrorCode;

public final class ResponseUtils {

    private ResponseUtils() {
    }

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(ErrorCode.SUCCESS, "success", data);
    }

    public static ApiResponse<Object> success() {
        return success(null);
    }

    public static ApiResponse<Object> fail(int code, String message) {
        return new ApiResponse<>(code, message, null);
    }
}
