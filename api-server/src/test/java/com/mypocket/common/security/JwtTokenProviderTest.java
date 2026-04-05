package com.mypocket.common.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.mypocket.common.config.JwtProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JwtTokenProviderTest {

    private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret("iSFFQdYxFA86EXRJohOOaEfxnD2xJnOo9f0gzwqXMGk");
        properties.setAccessTokenExpireSeconds(7200L);
        properties.setRefreshTokenExpireSeconds(2592000L);
        jwtTokenProvider = new JwtTokenProvider(properties);
    }

    @Test
    void shouldCreateAndParseAccessToken() {
        String token = jwtTokenProvider.createAccessToken(1L, "demo");

        assertTrue(jwtTokenProvider.isValid(token));
        assertEquals(1L, jwtTokenProvider.getUserId(token));
        assertEquals("demo", jwtTokenProvider.getUsername(token));
    }
}
