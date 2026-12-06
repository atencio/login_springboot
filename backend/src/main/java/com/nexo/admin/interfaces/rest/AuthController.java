package com.nexo.admin.interfaces.rest;

import com.nexo.admin.application.dto.AuthDtos.LoginRequest;
import com.nexo.admin.application.dto.AuthDtos.LoginResponse;
import com.nexo.admin.application.dto.UserDtos.UserResponse;
import com.nexo.admin.application.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService auth;

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return auth.login(request);
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return auth.me(authentication.getName());
    }
}
