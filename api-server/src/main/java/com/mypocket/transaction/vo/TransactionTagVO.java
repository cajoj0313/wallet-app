package com.mypocket.transaction.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TransactionTagVO {

    private Long id;
    private String name;
    private String color;
}
