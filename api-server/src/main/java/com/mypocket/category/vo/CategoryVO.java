package com.mypocket.category.vo;

import java.util.ArrayList;
import java.util.List;
import lombok.Data;

@Data
public class CategoryVO {

    private Long id;
    private String name;
    private String icon;
    private String color;
    private String type;
    private Integer isSystem;
    private Integer sortOrder;
    private List<CategoryVO> children = new ArrayList<>();
}
