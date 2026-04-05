package com.mypocket.statistics.vo;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CategoryRankingVO {

    private Long categoryId;
    private String categoryName;
    private BigDecimal amount;
    private BigDecimal percent;
}
