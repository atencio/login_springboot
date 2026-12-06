package com.nexo.admin.infrastructure.persistence;

import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.port.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
class RoleRepositoryAdapter implements RoleRepository {

    private final JpaRoleRepository jpa;

    @Override
    public List<Role> findAll() {
        return jpa.findAll(Sort.by("id")).stream().map(PersistenceMapper::toDomain).toList();
    }

    @Override
    public Optional<Role> findById(Long id) {
        return jpa.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<Role> findByNameIgnoreCase(String name) {
        return jpa.findByNameIgnoreCase(name).map(PersistenceMapper::toDomain);
    }

    @Override
    public Role save(Role role) {
        return PersistenceMapper.toDomain(jpa.save(PersistenceMapper.toEntity(role)));
    }

    @Override
    public void deleteById(Long id) {
        jpa.deleteById(id);
    }
}
