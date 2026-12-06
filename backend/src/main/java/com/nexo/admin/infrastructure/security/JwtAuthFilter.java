package com.nexo.admin.infrastructure.security;

import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Valida el JWT y arma la autenticación con los permisos ACTUALES del usuario en base de datos,
 * así un cambio de perfil o una desactivación aplican de inmediato sin esperar a que expire el token.
 * No es un bean: lo instancia SecurityConfig para que solo corra dentro de la cadena de Spring Security.
 */
class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UserRepository users;

    JwtAuthFilter(JwtService jwt, UserRepository users) {
        this.jwt = jwt;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            jwt.subjectOf(header.substring(7))
                    .flatMap(users::findByUsername)
                    .filter(User::canAuthenticate)
                    .ifPresent(user -> {
                        var authorities = user.authorities().stream().map(SimpleGrantedAuthority::new).toList();
                        var auth = new UsernamePasswordAuthenticationToken(user.getUsername(), null, authorities);
                        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(auth);
                    });
        }
        chain.doFilter(request, response);
    }
}
