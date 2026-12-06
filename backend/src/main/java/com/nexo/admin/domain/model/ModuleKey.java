package com.nexo.admin.domain.model;

import java.util.EnumSet;
import java.util.Set;

/**
 * Módulos protegidos por permisos. Para sumar un reporte o CRUD nuevo basta
 * con agregar una entrada aquí (y proteger su controlador con @PreAuthorize).
 */
public enum ModuleKey {
    USERS("Usuarios", EnumSet.allOf(Action.class)),
    ROLES("Perfiles", EnumSet.allOf(Action.class)),
    REPORTS("Reportes", EnumSet.of(Action.LIST));

    private final String label;
    private final Set<Action> actions;

    ModuleKey(String label, Set<Action> actions) {
        this.label = label;
        this.actions = actions;
    }

    public String label() { return label; }

    public Set<Action> actions() { return actions; }

    public boolean supports(Action action) { return actions.contains(action); }
}
