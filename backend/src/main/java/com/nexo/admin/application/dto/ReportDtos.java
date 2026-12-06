package com.nexo.admin.application.dto;

import java.util.List;

public final class ReportDtos {
    private ReportDtos() {}

    public record RoleCount(String role, long total) {}

    public record UsersSummary(long total, long active, long inactive, List<RoleCount> byRole) {}
}
