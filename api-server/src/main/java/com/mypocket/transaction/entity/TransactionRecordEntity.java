package com.mypocket.transaction.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;

@Data
@TableName("t_transaction_record")
public class TransactionRecordEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;
    private Long ledgerId;
    private String type;
    private BigDecimal amount;
    private Long categoryId;
    private Long subCategoryId;
    private String note;
    private LocalDateTime transactionDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
