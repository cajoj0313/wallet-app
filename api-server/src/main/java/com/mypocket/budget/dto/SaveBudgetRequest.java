package com.mypocket.budget.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class SaveBudgetRequest {

    @NotNull
    private Long ledgerId;

    @NotNull
    private Long categoryId;

    @NotBlank
    private String periodType;

    @NotBlank
    private String periodValue;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal amount;
}
