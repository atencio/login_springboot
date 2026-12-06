package com.nexo.admin.interfaces.rest;

import com.nexo.admin.application.dto.RoleDtos.RoleOption;
import com.nexo.admin.application.dto.RoleDtos.RoleRequest;
import com.nexo.admin.application.dto.RoleDtos.RoleResponse;
import com.nexo.admin.application.service.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roles;

    @GetMapping
    @PreAuthorize("hasAuthority('ROLES:LIST')")
    public List<RoleResponse> list() {
        return roles.list();
    }

    /** Selector del formulario de usuarios: lo puede usar quien crea o edita usuarios aunque no administre perfiles. */
    @GetMapping("/options")
    @PreAuthorize("hasAnyAuthority('ROLES:LIST','USERS:CREATE','USERS:UPDATE')")
    public List<RoleOption> options() {
        return roles.options();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('ROLES:CREATE')")
    public RoleResponse create(@Valid @RequestBody RoleRequest request) {
        return roles.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLES:UPDATE')")
    public RoleResponse update(@PathVariable Long id, @Valid @RequestBody RoleRequest request) {
        return roles.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('ROLES:DELETE')")
    public void delete(@PathVariable Long id) {
        roles.delete(id);
    }
}
