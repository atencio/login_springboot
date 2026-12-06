package com.nexo.admin.application;

import com.nexo.admin.application.dto.AuthDtos.LoginRequest;
import com.nexo.admin.application.dto.AuthDtos.LoginResponse;
import com.nexo.admin.application.service.AuthService;
import com.nexo.admin.domain.exception.UnauthorizedException;
import com.nexo.admin.domain.model.Role;
import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.PasswordHasher;
import com.nexo.admin.domain.port.TokenProvider;
import com.nexo.admin.domain.port.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository users;
    @Mock PasswordHasher hasher;
    @Mock TokenProvider tokens;
    @InjectMocks AuthService service;

    private User activeUser() {
        Role role = Role.builder().id(1L).name("Consulta").active(true).build();
        return User.builder().id(1L).username("ana").passwordHash("hash").active(true).role(role).build();
    }

    @Test
    void rejectsWrongPassword() {
        when(users.findByUsername("ana")).thenReturn(Optional.of(activeUser()));
        when(hasher.matches("mala", "hash")).thenReturn(false);

        assertThrows(UnauthorizedException.class, () -> service.login(new LoginRequest("ana", "mala")));
    }

    @Test
    void rejectsDisabledUser() {
        User user = activeUser();
        user.setActive(false);
        when(users.findByUsername("ana")).thenReturn(Optional.of(user));
        when(hasher.matches("buena", "hash")).thenReturn(true);

        assertThrows(UnauthorizedException.class, () -> service.login(new LoginRequest("ana", "buena")));
    }

    @Test
    void returnsTokenWhenCredentialsAreValid() {
        when(users.findByUsername("ana")).thenReturn(Optional.of(activeUser()));
        when(hasher.matches("buena", "hash")).thenReturn(true);
        when(tokens.generate("ana")).thenReturn("jwt-de-prueba");
        when(tokens.expirationSeconds()).thenReturn(7200L);

        LoginResponse response = service.login(new LoginRequest("ana", "buena"));

        assertEquals("jwt-de-prueba", response.token());
        assertEquals("ana", response.user().username());
    }
}
