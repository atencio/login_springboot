package com.nexo.admin.application.service;

import com.nexo.admin.application.dto.UserDtos.UserResponse;
import com.nexo.admin.domain.model.Permission;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.model.User;

import java.util.List;

final class UserMapper {
    private UserMapper() {}

    static UserResponse toResponse(User user) {
        Role role = user.getRole();
        List<String> permissions = role == null ? List.of()
                : role.getPermissions().stream().map(Permission::code).sorted().toList();
        return new UserResponse(user.getId(), user.getUsername(), user.getFullName(), user.getEmail(),
                user.isActive(), role == null ? null : role.getId(), role == null ? null : role.getName(), permissions);
    }
}
