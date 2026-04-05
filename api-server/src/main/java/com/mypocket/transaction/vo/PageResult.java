package com.mypocket.transaction.vo;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PageResult<T> {

    private List<T> list;
    private Integer pageNo;
    private Integer pageSize;
    private Long total;
}
