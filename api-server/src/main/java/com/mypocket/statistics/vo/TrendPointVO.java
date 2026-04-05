package com.mypocket.statistics.vo;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TrendPointVO {

    private String label;
    private BigDecimal amount;
}
