package com.ems.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.ems.dto.DepartmentRequest;
import com.ems.dto.DepartmentResponse;
import com.ems.entity.Department;
import com.ems.service.DepartmentService;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(originPatterns = {
    "http://localhost:5173",
    "https://*.vercel.app"
})
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    // Convert Entity to Response DTO
    private DepartmentResponse mapToResponse(Department department) {
        return new DepartmentResponse(
            department.getId(),
            department.getDepartmentName(),
            department.getDepartmentDescription()
        );
    }

    // CREATE DEPARTMENT
    @PostMapping
    public ResponseEntity<DepartmentResponse> createDepartment(
            @Valid @RequestBody DepartmentRequest request) {

        Department department = new Department(
            request.departmentName(),
            request.departmentDescription()
        );

        Department savedDepartment =
            departmentService.createDepartment(department);

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(mapToResponse(savedDepartment));
    }

    // GET ALL DEPARTMENTS
    @GetMapping
    public ResponseEntity<List<DepartmentResponse>> getAllDepartments() {

        List<DepartmentResponse> departments =
            departmentService.getAllDepartments()
                .stream()
                .map(this::mapToResponse)
                .toList();

        return ResponseEntity.ok(departments);
    }

    // GET DEPARTMENT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponse> getDepartmentById(
            @PathVariable Long id) {

        Department department =
            departmentService.getDepartmentById(id);

        return ResponseEntity.ok(mapToResponse(department));
    }

    // UPDATE DEPARTMENT
    @PutMapping("/{id}")
    public ResponseEntity<DepartmentResponse> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request) {

        Department department = new Department(
            request.departmentName(),
            request.departmentDescription()
        );

        Department updatedDepartment =
            departmentService.updateDepartment(id, department);

        return ResponseEntity.ok(mapToResponse(updatedDepartment));
    }

    // DELETE DEPARTMENT
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long id) {

        departmentService.deleteDepartment(id);

        return ResponseEntity.noContent().build();
    }
}