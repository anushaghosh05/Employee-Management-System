package com.ems.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ems.entity.Department;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.DepartmentRepository;
import com.ems.repository.EmployeeRepository;
import com.ems.service.DepartmentService;

@Service
@Transactional
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    // Constructor Injection
    public DepartmentServiceImpl(
            DepartmentRepository departmentRepository,
            EmployeeRepository employeeRepository) {

        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
    }

    // Add Department
    @Override
    public Department createDepartment(Department department) {

        if (departmentRepository.existsByDepartmentName(
                department.getDepartmentName())) {

            throw new IllegalArgumentException(
                "Department already exists!"
            );
        }

        return departmentRepository.save(department);
    }

    // Get All Departments
    @Override
    @Transactional(readOnly = true)
    public List<Department> getAllDepartments() {

        return departmentRepository.findAll();
    }

    // Get Department By ID
    @Override
    @Transactional(readOnly = true)
    public Department getDepartmentById(Long id) {

        return departmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Department not found with ID: " + id
            ));
    }

    // Update Department
    @Override
    public Department updateDepartment(
            Long id, Department updatedDepartment) {

        Department existingDepartment = getDepartmentById(id);

        if (departmentRepository.existsByDepartmentNameAndIdNot(
                updatedDepartment.getDepartmentName(), id)) {

            throw new IllegalArgumentException(
                "Department name already exists!"
            );
        }

        existingDepartment.setDepartmentName(
            updatedDepartment.getDepartmentName()
        );

        existingDepartment.setDepartmentDescription(
            updatedDepartment.getDepartmentDescription()
        );

        return departmentRepository.save(existingDepartment);
    }

    // Delete Department
    @Override
    public void deleteDepartment(Long id) {

        Department department = getDepartmentById(id);

        if (employeeRepository.existsByDepartment_Id(id)) {

            throw new IllegalArgumentException(
                "Cannot delete department because employees are assigned to it!"
            );
        }

        departmentRepository.delete(department);
    }
}
