
package com.ems.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ems.entity.Department;
import com.ems.entity.Employee;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.DepartmentRepository;
import com.ems.repository.EmployeeRepository;
import com.ems.service.EmployeeService;

@Service
@Transactional
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    // Constructor Injection
    public EmployeeServiceImpl(
            EmployeeRepository employeeRepository,
            DepartmentRepository departmentRepository) {

        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
    }

    // Add Employee
    @Override
    public Employee createEmployee(
            Employee employee, Long departmentId) {

        if (employeeRepository.existsByEmail(employee.getEmail())) {
            throw new IllegalArgumentException(
                "Employee email already exists!"
            );
        }

        Department department = departmentRepository.findById(departmentId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Department not found with ID: " + departmentId
            ));

        employee.setDepartment(department);

        return employeeRepository.save(employee);
    }

    // Get All Employees
    @Override
    @Transactional(readOnly = true)
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get Employee By ID
    @Override
    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long id) {

        return employeeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Employee not found with ID: " + id
            ));
    }

    // Update Employee
    @Override
    public Employee updateEmployee(
            Long id, Employee updatedEmployee, Long departmentId) {

        Employee existingEmployee = getEmployeeById(id);

        if (employeeRepository.existsByEmailAndIdNot(
                updatedEmployee.getEmail(), id)) {

            throw new IllegalArgumentException(
                "Email already belongs to another employee!"
            );
        }

        Department department = departmentRepository.findById(departmentId)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Department not found with ID: " + departmentId
            ));

        existingEmployee.setFirstName(updatedEmployee.getFirstName());
        existingEmployee.setLastName(updatedEmployee.getLastName());
        existingEmployee.setEmail(updatedEmployee.getEmail());
        existingEmployee.setDesignation(updatedEmployee.getDesignation());
        existingEmployee.setSalary(updatedEmployee.getSalary());
        existingEmployee.setDepartment(department);

        return employeeRepository.save(existingEmployee);
    }

    // Delete Employee
    @Override
    public void deleteEmployee(Long id) {

        Employee employee = getEmployeeById(id);

        employeeRepository.delete(employee);
    }
}
