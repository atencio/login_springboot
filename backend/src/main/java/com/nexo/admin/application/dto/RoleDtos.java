package com.nexo.admin.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class RoleDtos {
    private RoleDtos() {}

    public record RoleRequest(
            @NotBlank(message = "El nombre del perfil es obligatorio.")
            @Size(max = 60, message = "El nombre no puede pasar de 60 caracteres.")
            String name,
            @Size(max = 200, message = "La descripción no puede pasar de 200 caracteres.")
            String description,
            boolean active,
            @NotNull(message = "Indica los permisos del perfil.") List<String> permissions) {}

    public record RoleResponse(
            Long id, String name, String description, boolean active, boolean system, List<String> permissions) {}

    public record RoleOption(Long id, String name) {}

    public record ModuleInfo(String key, String label, List<String> actions) {}
}
