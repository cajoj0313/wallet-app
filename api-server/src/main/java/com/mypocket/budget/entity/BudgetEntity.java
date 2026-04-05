package com.mypocket.budget.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
@TableName("t_budget")
public class BudgetEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;
    private Long ledgerId;
    private Long categoryId;
    private String periodType;
    private String periodValue;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
