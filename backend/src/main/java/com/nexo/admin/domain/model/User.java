package com.nexo.admin.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.Set;
import java.util.stream.Collectors;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class User {
    private Long id;
    private String username;
    private String fullName;
    private String email;
    private String passwordHash;
    private boolean active;
    private Role role;
    private Instant createdAt;

    /** Solo entra quien está activo y tiene un perfil activo. */
    public boolean canAuthenticate() {
        return active && role != null && role.isActive();
    }

    public Set<String> authorities() {
        if (!canAuthenticate()) {
            return Set.of();
        }
        return role.getPermissions().stream().map(Permission::code).collect(Collectors.toSet());
    }
}
