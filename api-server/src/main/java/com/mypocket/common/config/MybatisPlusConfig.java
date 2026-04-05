package com.mypocket.common.config;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.context.annotation.Configuration;

@Configuration
@MapperScan("com.mypocket.**.mapper")
public class MybatisPlusConfig {
}
