package com.ems.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ems.entity.Department;

@Repository
public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    // Check duplicate department name
    boolean existsByDepartmentName(String departmentName);

    // Check duplicate department name during update
    boolean existsByDepartmentNameAndIdNot(
        String departmentName, Long id
    );
}
