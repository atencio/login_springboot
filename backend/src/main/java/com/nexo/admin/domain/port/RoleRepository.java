package com.nexo.admin.domain.port;

import com.nexo.admin.domain.model.Role;

import java.util.List;
import java.util.Optional;

public interface RoleRepository {
    List<Role> findAll();
    Optional<Role> findById(Long id);
    Optional<Role> findByNameIgnoreCase(String name);
    Role save(Role role);
    void deleteById(Long id);
}
