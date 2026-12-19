package com.ems.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DepartmentRequest(

    @NotBlank(message = "Department name is required")
    @Size(max = 100, message = "Department name is too long")
    String departmentName,

    @Size(max = 255, message = "Description is too long")
    String departmentDescription

) {
}
