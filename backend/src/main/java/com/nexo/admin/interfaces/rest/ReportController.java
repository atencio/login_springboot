package com.nexo.admin.interfaces.rest;

import com.nexo.admin.application.dto.ReportDtos.UsersSummary;
import com.nexo.admin.application.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reports;

    @GetMapping("/users-summary")
    @PreAuthorize("hasAuthority('REPORTS:LIST')")
    public UsersSummary usersSummary() {
        return reports.usersSummary();
    }
}
