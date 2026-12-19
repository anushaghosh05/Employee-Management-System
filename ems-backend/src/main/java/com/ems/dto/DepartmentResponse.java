package com.ems.dto;

public record DepartmentResponse(
    Long id,
    String departmentName,
    String departmentDescription
) {
}
