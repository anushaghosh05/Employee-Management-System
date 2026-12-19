package com.ems.service;

import java.util.List;

import com.ems.entity.Employee;

public interface EmployeeService {

    // Add employee
    Employee createEmployee(Employee employee, Long departmentId);

    // Get all employees
    List<Employee> getAllEmployees();

    // Get employee by ID
    Employee getEmployeeById(Long id);

    // Update employee
    Employee updateEmployee(
        Long id, Employee employee, Long departmentId
    );

    // Delete employee
    void deleteEmployee(Long id);
}
