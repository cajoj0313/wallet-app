package com.mypocket.transaction.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("t_transaction_tag_rel")
public class TransactionTagRelEntity {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long transactionId;
    private Long tagId;
}
