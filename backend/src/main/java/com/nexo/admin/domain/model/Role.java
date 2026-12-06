package com.nexo.admin.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

/** Perfil: agrupa permisos y se asigna a los usuarios. */
@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class Role {
    private Long id;
    private String name;
    private String description;
    private boolean active;
    /** Los perfiles de sistema (Administrador) no se pueden editar ni borrar. */
    private boolean system;
    @Builder.Default
    private Set<Permission> permissions = new HashSet<>();
}
