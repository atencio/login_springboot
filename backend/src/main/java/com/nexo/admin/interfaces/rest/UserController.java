package com.nexo.admin.interfaces.rest;

import com.nexo.admin.application.dto.UserDtos.UserRequest;
import com.nexo.admin.application.dto.UserDtos.UserResponse;
import com.nexo.admin.application.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService users;

    @GetMapping
    @PreAuthorize("hasAuthority('USERS:LIST')")
    public List<UserResponse> list() {
        return users.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('USERS:LIST')")
    public UserResponse get(@PathVariable Long id) {
        return users.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('USERS:CREATE')")
    public UserResponse create(@Valid @RequestBody UserRequest request) {
        return users.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('USERS:UPDATE')")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserRequest request,
                               Authentication authentication) {
        return users.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('USERS:DELETE')")
    public void delete(@PathVariable Long id, Authentication authentication) {
        users.delete(id, authentication.getName());
    }
}
