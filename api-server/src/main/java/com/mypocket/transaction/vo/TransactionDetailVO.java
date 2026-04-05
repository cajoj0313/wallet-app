package com.mypocket.transaction.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TransactionDetailVO {

    private Long id;
    private Long ledgerId;
    private String type;
    private BigDecimal amount;
    private Long categoryId;
    private String categoryName;
    private Long subCategoryId;
    private String subCategoryName;
    private String note;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime transactionDate;
    private List<Long> tagIds;
    private List<TransactionTagVO> tags;
}
