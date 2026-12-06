package com.nexo.admin.infrastructure.persistence;

import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
class UserRepositoryAdapter implements UserRepository {

    private final JpaUserRepository jpa;
    private final JpaRoleRepository roleJpa;

    @Override
    public List<User> findAll() {
        return jpa.findAll(Sort.by("id")).stream().map(PersistenceMapper::toDomain).toList();
    }

    @Override
    public Optional<User> findById(Long id) {
        return jpa.findById(id).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<User> findByUsername(String username) {
        return jpa.findByUsername(username).map(PersistenceMapper::toDomain);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return jpa.findByEmail(email).map(PersistenceMapper::toDomain);
    }

    @Override
    public boolean existsByRoleId(Long roleId) {
        return jpa.existsByRoleId(roleId);
    }

    @Override
    public User save(User user) {
        RoleEntity role = roleJpa.findById(user.getRole().getId()).orElseThrow();
        return PersistenceMapper.toDomain(jpa.save(PersistenceMapper.toEntity(user, role)));
    }

    @Override
    public void deleteById(Long id) {
        jpa.deleteById(id);
    }
}
