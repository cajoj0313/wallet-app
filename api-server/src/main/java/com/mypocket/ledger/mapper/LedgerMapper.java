package com.mypocket.ledger.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.ledger.entity.LedgerEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface LedgerMapper extends BaseMapper<LedgerEntity> {
}
