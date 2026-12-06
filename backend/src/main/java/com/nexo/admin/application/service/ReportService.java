package com.nexo.admin.application.service;

import com.nexo.admin.application.dto.ReportDtos.RoleCount;
import com.nexo.admin.application.dto.ReportDtos.UsersSummary;
import com.nexo.admin.domain.model.User;
import com.nexo.admin.domain.port.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final UserRepository users;

    public UsersSummary usersSummary() {
        List<User> all = users.findAll();
        long active = all.stream().filter(User::isActive).count();
        Map<String, Long> byRole = all.stream().collect(Collectors.groupingBy(
                u -> u.getRole().getName(), TreeMap::new, Collectors.counting()));
        List<RoleCount> counts = byRole.entrySet().stream().map(e -> new RoleCount(e.getKey(), e.getValue())).toList();
        return new UsersSummary(all.size(), active, all.size() - active, counts);
    }
}
