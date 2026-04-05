package com.mypocket.ledger.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateLedgerRequest {

    @NotBlank
    private String name;

    private String description;
    private String color;
}
