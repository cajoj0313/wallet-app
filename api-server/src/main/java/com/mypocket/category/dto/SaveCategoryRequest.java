package com.mypocket.category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SaveCategoryRequest {

    @NotNull
    private Long parentId;

    @NotBlank
    private String name;

    private String icon;
    private String color;

    @NotBlank
    private String type;
}
