package com.mypocket.tag.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mypocket.tag.entity.TagEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TagMapper extends BaseMapper<TagEntity> {
}
