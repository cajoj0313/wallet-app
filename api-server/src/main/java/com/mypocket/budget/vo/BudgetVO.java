package com.mypocket.budget.vo;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class BudgetVO {

    private Long id;
    private Long ledgerId;
    private Long categoryId;
    private String categoryName;
    private BigDecimal amount;
    private String periodType;
    private String periodValue;
}
