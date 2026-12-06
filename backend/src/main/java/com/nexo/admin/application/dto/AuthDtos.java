package com.nexo.admin.application.dto;

import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank(message = "Escribe tu usuario.") String username,
            @NotBlank(message = "Escribe tu contraseña.") String password) {}

    public record LoginResponse(String token, String tokenType, long expiresInSeconds, UserDtos.UserResponse user) {}
}
