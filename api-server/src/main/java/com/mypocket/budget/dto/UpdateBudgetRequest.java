package com.mypocket.budget.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class UpdateBudgetRequest {

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal amount;
}
