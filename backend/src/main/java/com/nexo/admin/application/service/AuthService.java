package com.nexo.admin.application.service;

import com.nexo.admin.application.dto.AuthDtos.LoginRequest;
import com.nexo.admin.application.dto.AuthDtos.LoginResponse;
import com.nexo.admin.application.dto.UserDtos.UserResponse;
import com.nexo.admin.domain.exception.UnauthorizedException;
import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.PasswordHasher;
import com.nexo.admin.domain.port.TokenProvider;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordHasher hasher;
    private final TokenProvider tokens;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String username = request.username().trim().toLowerCase();
        User user = users.findByUsername(username).orElseThrow(AuthService::invalidCredentials);
        if (!hasher.matches(request.password(), user.getPasswordHash())) {
            throw invalidCredentials();
        }
        if (!user.canAuthenticate()) {
            throw new UnauthorizedException("Tu cuenta o tu perfil está desactivado. Habla con un administrador.");
        }
        return new LoginResponse(tokens.generate(user.getUsername()), "Bearer",
                tokens.expirationSeconds(), UserMapper.toResponse(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me(String username) {
        return users.findByUsername(username)
                .filter(User::canAuthenticate)
                .map(UserMapper::toResponse)
                .orElseThrow(() -> new UnauthorizedException("Tu sesión ya no es válida."));
    }

    private static UnauthorizedException invalidCredentials() {
        return new UnauthorizedException("Usuario o contraseña incorrectos.");
    }
}
