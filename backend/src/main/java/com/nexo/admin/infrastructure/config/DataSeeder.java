package com.nexo.admin.infrastructure.config;

import com.nexo.admin.domain.model.Permission;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.PasswordHasher;
import com.nexo.admin.domain.port.RoleRepository;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Crea el perfil Administrador y el primer usuario si no existen. */
@Slf4j
@Component
@RequiredArgsConstructor
class DataSeeder implements ApplicationRunner {

    private static final String ADMIN_ROLE = "Administrador";

    private final RoleRepository roles;
    private final UserRepository users;
    private final PasswordHasher hasher;

    @Value("${app.seed.admin-username}") private String adminUsername;
    @Value("${app.seed.admin-password}") private String adminPassword;
    @Value("${app.seed.admin-email}") private String adminEmail;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Role admin = roles.findByNameIgnoreCase(ADMIN_ROLE).orElseGet(() -> roles.save(Role.builder()
                .name(ADMIN_ROLE).description("Acceso total al sistema").active(true).system(true)
                .permissions(Permission.all()).build()));

        // Si más adelante se agrega un módulo, el Administrador lo recibe en el siguiente arranque.
        if (!admin.getPermissions().equals(Permission.all())) {
            admin.setPermissions(Permission.all());
            admin = roles.save(admin);
        }

        if (users.findByUsername(adminUsername).isEmpty()) {
            users.save(User.builder().username(adminUsername).fullName("Administrador del sistema")
                    .email(adminEmail).passwordHash(hasher.hash(adminPassword)).active(true).role(admin).build());
            log.info("Usuario inicial '{}' creado. Cambia su contraseña apenas entres.", adminUsername);
        }
    }
}
