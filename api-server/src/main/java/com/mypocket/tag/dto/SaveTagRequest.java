package com.mypocket.tag.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SaveTagRequest {

    @NotBlank
    private String name;

    private String color;
}
