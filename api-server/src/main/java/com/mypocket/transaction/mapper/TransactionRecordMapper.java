package com.mypocket.transaction.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.transaction.entity.TransactionRecordEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TransactionRecordMapper extends BaseMapper<TransactionRecordEntity> {
}
