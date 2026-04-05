package com.mypocket.common.advice;

import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import jakarta.validation.ConstraintViolationException;
import org.springframework.validation.BindException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BizException.class)
    public ApiResponse<Object> handleBizException(BizException ex) {
        return ResponseUtils.fail(ex.getCode(), ex.getMessage());
    }

    @ExceptionHandler({
        MethodArgumentNotValidException.class,
        BindException.class,
        ConstraintViolationException.class,
        HttpMessageNotReadableException.class
    })
    public ApiResponse<Object> handleValidationException(Exception ex) {
        return ResponseUtils.fail(ErrorCode.PARAM_ERROR, "参数错误");
    }

    @ExceptionHandler(Exception.class)
    public ApiResponse<Object> handleException(Exception ex) {
        return ResponseUtils.fail(ErrorCode.SERVER_ERROR, "服务异常");
    }
}
