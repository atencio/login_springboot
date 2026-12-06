package com.nexo.admin.domain.port;

public interface TokenProvider {
    String generate(String username);
    long expirationSeconds();
}
