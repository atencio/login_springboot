package com.nexo.admin.interfaces.rest;

import com.nexo.admin.application.dto.RoleDtos.ModuleInfo;
import com.nexo.admin.domain.model.ModuleKey;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

/** Módulos y acciones disponibles: el front arma con esto la matriz de permisos. */
@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    @GetMapping("/permissions")
    public List<ModuleInfo> permissions() {
        return Arrays.stream(ModuleKey.values())
                .map(m -> new ModuleInfo(m.name(), m.label(), m.actions().stream().map(Enum::name).toList()))
                .toList();
    }
}
