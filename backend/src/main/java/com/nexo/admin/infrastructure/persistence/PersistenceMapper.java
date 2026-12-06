package com.nexo.admin.infrastructure.persistence;

import com.nexo.admin.domain.model.Permission;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.model.User;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

final class PersistenceMapper {
    private PersistenceMapper() {}

    static Role toDomain(RoleEntity e) {
        Set<Permission> permissions = e.getPermissions().stream()
                .map(Permission::parse).collect(Collectors.toCollection(HashSet::new));
        return Role.builder().id(e.getId()).name(e.getName()).description(e.getDescription())
                .active(e.isActive()).system(e.isSystem()).permissions(permissions).build();
    }

    static RoleEntity toEntity(Role r) {
        RoleEntity e = new RoleEntity();
        e.setId(r.getId());
        e.setName(r.getName());
        e.setDescription(r.getDescription());
        e.setActive(r.isActive());
        e.setSystem(r.isSystem());
        e.setPermissions(r.getPermissions().stream().map(Permission::code).collect(Collectors.toCollection(HashSet::new)));
        return e;
    }

    static User toDomain(UserEntity e) {
        return User.builder().id(e.getId()).username(e.getUsername()).fullName(e.getFullName())
                .email(e.getEmail()).passwordHash(e.getPasswordHash()).active(e.isActive())
                .role(toDomain(e.getRole())).createdAt(e.getCreatedAt()).build();
    }

    static UserEntity toEntity(User u, RoleEntity role) {
        UserEntity e = new UserEntity();
        e.setId(u.getId());
        e.setUsername(u.getUsername());
        e.setFullName(u.getFullName());
        e.setEmail(u.getEmail());
        e.setPasswordHash(u.getPasswordHash());
        e.setActive(u.isActive());
        e.setRole(role);
        e.setCreatedAt(u.getCreatedAt());
        return e;
    }
}
