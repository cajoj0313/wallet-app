package com.mypocket.statistics.vo;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DashboardStatisticsVO {

    private BigDecimal incomeAmount;
    private BigDecimal expenseAmount;
    private BigDecimal balanceAmount;
    private BigDecimal budgetAmount;
    private BigDecimal budgetUsedPercent;
}
