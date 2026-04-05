package com.mypocket.token.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.token.entity.RefreshTokenEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface RefreshTokenMapper extends BaseMapper<RefreshTokenEntity> {
}
