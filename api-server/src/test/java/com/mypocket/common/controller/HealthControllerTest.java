package com.mypocket.common.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.mypocket.common.response.ApiResponse;
import org.junit.jupiter.api.Test;

class HealthControllerTest {

    @Test
    void shouldReturnOk() {
        HealthController controller = new HealthController();
        ApiResponse<String> response = controller.health();

        assertEquals(200, response.getCode());
        assertEquals("success", response.getMessage());
        assertEquals("ok", response.getData());
    }
}
