package com.ems.dto;

import java.math.BigDecimal;

public record EmployeeResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    String designation,
    BigDecimal salary,
    Long departmentId,
    String departmentName
) {
}
