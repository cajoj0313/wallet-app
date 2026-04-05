package com.mypocket.common.util;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class PasswordUtilsTest {

    @Test
    void shouldMatchNoopPassword() {
        assertTrue(PasswordUtils.matches("123456", "{noop}123456"));
        assertFalse(PasswordUtils.matches("654321", "{noop}123456"));
    }

    @Test
    void shouldMatchBcryptPassword() {
        String encoded = PasswordUtils.encode("123456");
        assertTrue(PasswordUtils.matches("123456", encoded));
        assertFalse(PasswordUtils.matches("654321", encoded));
    }
}
