package com.mypocket.category.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.category.entity.CategoryEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface CategoryMapper extends BaseMapper<CategoryEntity> {
}
