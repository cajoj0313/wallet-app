package com.mypocket.common.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public final class PasswordUtils {

    private static final BCryptPasswordEncoder ENCODER = new BCryptPasswordEncoder();

    private PasswordUtils() {
    }

    public static String encode(String rawPassword) {
        return "{bcrypt}" + ENCODER.encode(rawPassword);
    }

    public static boolean matches(String rawPassword, String encodedPassword) {
        if (encodedPassword == null || encodedPassword.isEmpty()) {
            return false;
        }
        if (encodedPassword.startsWith("{noop}")) {
            return encodedPassword.substring("{noop}".length()).equals(rawPassword);
        }
        if (encodedPassword.startsWith("{bcrypt}")) {
            return ENCODER.matches(rawPassword, encodedPassword.substring("{bcrypt}".length()));
        }
        return ENCODER.matches(rawPassword, encodedPassword);
    }
}
