package com.nexo.admin.application.service;

import com.nexo.admin.application.dto.RoleDtos.RoleOption;
import com.nexo.admin.application.dto.RoleDtos.RoleRequest;
import com.nexo.admin.application.dto.RoleDtos.RoleResponse;
import com.nexo.admin.domain.exception.BusinessException;
import com.nexo.admin.domain.exception.ConflictException;
import com.nexo.admin.domain.exception.NotFoundException;
import com.nexo.admin.domain.model.Permission;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.port.RoleRepository;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class RoleService {

    private final RoleRepository roles;
    private final UserRepository users;

    @Transactional(readOnly = true)
    public List<RoleResponse> list() {
        return roles.findAll().stream().map(RoleService::toResponse).toList();
    }

    /** Perfiles activos para llenar el selector del formulario de usuarios. */
    @Transactional(readOnly = true)
    public List<RoleOption> options() {
        return roles.findAll().stream().filter(Role::isActive)
                .map(r -> new RoleOption(r.getId(), r.getName())).toList();
    }

    public RoleResponse create(RoleRequest request) {
        String name = request.name().trim();
        ensureNameFree(name, null);
        Role role = Role.builder()
                .name(name)
                .description(clean(request.description()))
                .active(request.active())
                .system(false)
                .permissions(parse(request.permissions()))
                .build();
        return toResponse(roles.save(role));
    }

    public RoleResponse update(Long id, RoleRequest request) {
        Role role = find(id);
        ensureEditable(role);
        String name = request.name().trim();
        ensureNameFree(name, id);
        role.setName(name);
        role.setDescription(clean(request.description()));
        role.setActive(request.active());
        role.setPermissions(parse(request.permissions()));
        return toResponse(roles.save(role));
    }

    public void delete(Long id) {
        Role role = find(id);
        ensureEditable(role);
        if (users.existsByRoleId(id)) {
            throw new ConflictException("Hay usuarios con este perfil. Asígnales otro antes de eliminarlo.");
        }
        roles.deleteById(id);
    }

    private Role find(Long id) {
        return roles.findById(id).orElseThrow(() -> new NotFoundException("El perfil no existe."));
    }

    private void ensureEditable(Role role) {
        if (role.isSystem()) {
            throw new BusinessException("El perfil de sistema no se puede modificar ni eliminar.");
        }
    }

    private void ensureNameFree(String name, Long selfId) {
        roles.findByNameIgnoreCase(name).filter(r -> !r.getId().equals(selfId)).ifPresent(r -> {
            throw new ConflictException("Ya existe un perfil con ese nombre.");
        });
    }

    private static Set<Permission> parse(List<String> codes) {
        return codes.stream().map(Permission::parse).collect(Collectors.toCollection(HashSet::new));
    }

    private static String clean(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static RoleResponse toResponse(Role role) {
        return new RoleResponse(role.getId(), role.getName(), role.getDescription(), role.isActive(), role.isSystem(),
                role.getPermissions().stream().map(Permission::code).sorted().toList());
    }
}
