package com.nexo.admin.application.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class UserDtos {
    private UserDtos() {}

    public record UserRequest(
            @NotBlank(message = "El usuario es obligatorio.")
            @Size(min = 3, max = 40, message = "El usuario debe tener entre 3 y 40 caracteres.")
            @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "El usuario solo admite letras, números, punto, guion y guion bajo.")
            String username,
            @NotBlank(message = "El nombre completo es obligatorio.")
            @Size(max = 120, message = "El nombre no puede pasar de 120 caracteres.")
            String fullName,
            @NotBlank(message = "El correo es obligatorio.")
            @Email(message = "El correo no es válido.")
            @Size(max = 120, message = "El correo no puede pasar de 120 caracteres.")
            String email,
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.")
            String password,
            @NotNull(message = "Elige un perfil.") Long roleId,
            boolean active) {}

    public record UserResponse(
            Long id, String username, String fullName, String email, boolean active,
            Long roleId, String roleName, List<String> permissions) {}
}
