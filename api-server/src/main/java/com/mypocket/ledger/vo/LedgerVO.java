package com.mypocket.ledger.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LedgerVO {

    private Long id;
    private String name;
    private String description;
    private String color;
    private Integer isDefault;
}
