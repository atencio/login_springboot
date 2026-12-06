package com.nexo.admin.domain.model;

import com.nexo.admin.domain.exception.BusinessException;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/** Un permiso es la pareja módulo + acción. Su código es "USERS:CREATE". */
public record Permission(ModuleKey module, Action action) {

    public Permission {
        Objects.requireNonNull(module);
        Objects.requireNonNull(action);
        if (!module.supports(action)) {
            throw new BusinessException("El módulo " + module.label() + " no admite la acción " + action);
        }
    }

    public String code() {
        return module.name() + ":" + action.name();
    }

    public static Permission parse(String code) {
        String[] parts = code == null ? new String[0] : code.split(":");
        if (parts.length != 2) {
            throw new BusinessException("Permiso inválido: " + code);
        }
        try {
            return new Permission(ModuleKey.valueOf(parts[0]), Action.valueOf(parts[1]));
        } catch (IllegalArgumentException e) {
            throw new BusinessException("Permiso inválido: " + code);
        }
    }

    public static Set<Permission> all() {
        Set<Permission> all = new HashSet<>();
        for (ModuleKey module : ModuleKey.values()) {
            for (Action action : module.actions()) {
                all.add(new Permission(module, action));
            }
        }
        return all;
    }
}
