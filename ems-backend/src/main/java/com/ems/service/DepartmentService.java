package com.ems.service;

import java.util.List;

import com.ems.entity.Department;

public interface DepartmentService {

    // Add Department
    Department createDepartment(Department department);

    // Get All Departments
    List<Department> getAllDepartments();

    // Get Department By ID
    Department getDepartmentById(Long id);

    // Update Department
    Department updateDepartment(Long id, Department department);

    // Delete Department
    void deleteDepartment(Long id);
}
