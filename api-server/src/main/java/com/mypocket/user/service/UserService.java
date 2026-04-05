package com.mypocket.user.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.mypocket.common.constants.ErrorCode;
import com.mypocket.common.exception.BizException;
import com.mypocket.user.entity.UserEntity;
import com.mypocket.user.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserMapper userMapper;

    public UserEntity getByUsername(String username) {
        return userMapper.selectOne(
            new LambdaQueryWrapper<UserEntity>().eq(UserEntity::getUsername, username)
        );
    }

    public UserEntity getRequiredById(Long id) {
        UserEntity user = userMapper.selectById(id);
        if (user == null) {
            throw new BizException(ErrorCode.NOT_FOUND, "用户不存在");
        }
        return user;
    }
}
