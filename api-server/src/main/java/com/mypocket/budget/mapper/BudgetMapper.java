package com.mypocket.budget.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.budget.entity.BudgetEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface BudgetMapper extends BaseMapper<BudgetEntity> {
}
