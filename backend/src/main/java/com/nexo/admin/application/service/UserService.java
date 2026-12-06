package com.nexo.admin.application.service;

import com.nexo.admin.application.dto.UserDtos.UserRequest;
import com.nexo.admin.application.dto.UserDtos.UserResponse;
import com.nexo.admin.domain.exception.BusinessException;
import com.nexo.admin.domain.exception.ConflictException;
import com.nexo.admin.domain.exception.NotFoundException;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.PasswordHasher;
import com.nexo.admin.domain.port.RoleRepository;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository users;
    private final RoleRepository roles;
    private final PasswordHasher hasher;

    @Transactional(readOnly = true)
    public List<UserResponse> list() {
        return users.findAll().stream().map(UserMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UserResponse get(Long id) {
        return UserMapper.toResponse(find(id));
    }

    public UserResponse create(UserRequest request) {
        if (request.password() == null || request.password().isBlank()) {
            throw new BusinessException("La contraseña es obligatoria al crear un usuario.");
        }
        String username = request.username().trim().toLowerCase();
        String email = request.email().trim().toLowerCase();
        ensureUnique(username, email, null);

        User user = User.builder()
                .username(username)
                .fullName(request.fullName().trim())
                .email(email)
                .passwordHash(hasher.hash(request.password()))
                .active(request.active())
                .role(resolveRole(request.roleId(), null))
                .build();
        return UserMapper.toResponse(users.save(user));
    }

    public UserResponse update(Long id, UserRequest request, String currentUsername) {
        User user = find(id);
        String username = request.username().trim().toLowerCase();
        String email = request.email().trim().toLowerCase();
        ensureUnique(username, email, id);
        if (user.getUsername().equals(currentUsername) && !request.active()) {
            throw new BusinessException("No puedes desactivar tu propia cuenta.");
        }

        user.setUsername(username);
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setActive(request.active());
        user.setRole(resolveRole(request.roleId(), user.getRole()));
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(hasher.hash(request.password()));
        }
        return UserMapper.toResponse(users.save(user));
    }

    public void delete(Long id, String currentUsername) {
        User user = find(id);
        if (user.getUsername().equals(currentUsername)) {
            throw new BusinessException("No puedes eliminar tu propia cuenta.");
        }
        users.deleteById(id);
    }

    private User find(Long id) {
        return users.findById(id).orElseThrow(() -> new NotFoundException("El usuario no existe."));
    }

    private void ensureUnique(String username, String email, Long selfId) {
        users.findByUsername(username).filter(u -> !u.getId().equals(selfId)).ifPresent(u -> {
            throw new ConflictException("Ya existe un usuario con ese nombre de usuario.");
        });
        users.findByEmail(email).filter(u -> !u.getId().equals(selfId)).ifPresent(u -> {
            throw new ConflictException("Ya existe un usuario con ese correo.");
        });
    }

    private Role resolveRole(Long roleId, Role current) {
        Role role = roles.findById(roleId).orElseThrow(() -> new NotFoundException("El perfil elegido no existe."));
        boolean unchanged = current != null && current.getId().equals(roleId);
        if (!role.isActive() && !unchanged) {
            throw new BusinessException("El perfil elegido está desactivado.");
        }
        return role;
    }
}
