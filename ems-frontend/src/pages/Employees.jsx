import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import EmployeeProfileDrawer from '../components/EmployeeProfileDrawer';

import {
  Eye,
  Download,
  UserPlus,
} from 'lucide-react';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  designation: '',
  salary: '',
  departmentId: '',
};

function Employees() {
  const location = useLocation();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [salarySort, setSalarySort] = useState('none');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [employeeResponse, departmentResponse] = await Promise.all([
        api.get('/employees'),
        api.get('/departments'),
      ]);

      setEmployees(employeeResponse.data);
      setDepartments(departmentResponse.data);
    } catch (err) {
      console.error('Loading error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load records. Check that the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredEmployees = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    let result = employees.filter((employee) => {
      const matchesSearch = [
        employee.firstName,
        employee.lastName,
        employee.email,
        employee.designation,
        employee.departmentName,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword));

      const matchesDepartment =
        departmentFilter === 'all' ||
        String(employee.departmentId) === departmentFilter;

      return matchesSearch && matchesDepartment;
    });

    if (salarySort === 'high-low') {
      result = [...result].sort((a, b) => Number(b.salary) - Number(a.salary));
    } else if (salarySort === 'low-high') {
      result = [...result].sort((a, b) => Number(a.salary) - Number(b.salary));
    }

    return result;
  }, [employees, search, departmentFilter, salarySort]);

  // Export employee records to an Excel-compatible CSV file.
  const exportEmployees = () => {
    if (employees.length === 0) {
      setError('There are no employee records to export.');
      return;
    }

    const headers = [
      'Employee ID',
      'First Name',
      'Last Name',
      'Email',
      'Designation',
      'Department',
      'Salary',
    ];

    const escapeCSV = (value) => {
      const safeValue = String(value ?? '');
      return `"${safeValue.replace(/"/g, '""')}"`;
    };

    const rows = employees.map((employee) => [
      employee.id,
      employee.firstName,
      employee.lastName,
      employee.email,
      employee.designation,
      employee.departmentName,
      employee.salary,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\r\n');

    // BOM helps Excel recognize UTF-8 text correctly.
    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'EMS_Employee_Records.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    setError('');
    setSuccess('Employee records exported successfully.');
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
    setShowForm(true);
  };

  useEffect(() => {
    if (location.state?.openAddForm) {
      openAddForm();
      window.history.replaceState({}, document.title);
    }
  }, [location.key]);

  const openEditForm = (employee) => {
    setForm({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      designation: employee.designation,
      salary: employee.salary,
      departmentId: String(employee.departmentId),
    });

    setEditingId(employee.id);
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccess('');

    if (!form.departmentId) {
      setFormError('Please select a department.');
      return;
    }

    const salary = Number(form.salary);

    if (!Number.isFinite(salary) || salary <= 0) {
      setFormError('Enter a valid salary greater than zero.');
      return;
    }

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      designation: form.designation.trim(),
      salary,
      departmentId: Number(form.departmentId),
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await api.put(`/employees/${editingId}`, payload);
        setSuccess('Employee updated successfully.');
      } else {
        await api.post('/employees', payload);
        setSuccess('Employee added successfully.');
      }

      closeForm();
      await loadData();
    } catch (err) {
      console.error('Save error:', err);

      setFormError(
        err.response?.data?.message ||
        'Unable to save employee. Please check the details and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteEmployee = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this employee?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/employees/${id}`);

      setEmployees((previous) =>
        previous.filter((employee) => employee.id !== id)
      );

      if (selectedEmployee?.id === id) {
        setSelectedEmployee(null);
      }

      setSuccess('Employee deleted successfully.');
    } catch (err) {
      console.error('Delete error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to delete employee.'
      );
    }
  };

  return (
    <main className="page-container">

      <div className="page-header">
        <div>
          <h2>Employees</h2>
          <p>View and manage employee information.</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openAddForm}
          disabled={departments.length === 0}
        >
          <UserPlus size={15} className="me-2" />
          Add Employee
        </button>
      </div>

      {success && (
        <div className="alert alert-success py-2">
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-2">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={loadData}
          >
            Retry
          </button>
        </div>
      )}

      {departments.length === 0 && !loading && !error && (
        <div className="alert alert-warning">
          No departments are available. Create a department before adding
          employees.
        </div>
      )}

      <section className="dashboard-panel employee-directory">

        <div className="employee-toolbar">
          <div>
            <h5>Employee Directory</h5>
            <p>
              Showing {filteredEmployees.length} of {employees.length} employees
            </p>
          </div>

          <div className="employee-toolbar-actions">
            <input
              type="search"
              className="form-control employee-search"
              placeholder="Search employees..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              className="form-select employee-filter"
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((department) => (
                <option key={department.id} value={String(department.id)}>
                  {department.departmentName}
                </option>
              ))}
            </select>

            <select
              className="form-select employee-filter"
              value={salarySort}
              onChange={(event) => setSalarySort(event.target.value)}
            >
              <option value="none">Default order</option>
              <option value="high-low">Salary: High to Low</option>
              <option value="low-high">Salary: Low to High</option>
            </select>

            <button
              type="button"
              className="btn btn-outline-primary export-button"
              onClick={exportEmployees}
              disabled={loading || employees.length === 0}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div className="table-message">
            Loading employee records...
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="table-message">
            {employees.length === 0
              ? 'No employees found. Add your first employee.'
              : 'No employees match your search.'}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table employee-table mb-0">
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>EMAIL</th>
                  <th>DESIGNATION</th>
                  <th>DEPARTMENT</th>
                  <th>SALARY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <strong>
                        {employee.firstName} {employee.lastName}
                      </strong>
                      <small className="d-block text-muted">
                        ID: {employee.id}
                      </small>
                    </td>

                    <td>{employee.email}</td>
                    <td>{employee.designation}</td>
                    <td>{employee.departmentName}</td>

                    <td>
                      ₹{Number(employee.salary).toLocaleString('en-IN')}
                    </td>

                    <td>
                      <div className="employee-row-actions">

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setSelectedEmployee(employee)}
                          title="View employee profile"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditForm(employee)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => deleteEmployee(employee.id)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Employee profile drawer */}
      <EmployeeProfileDrawer
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
      />

      {/* Add/Edit employee modal */}
      {showForm && (
        <div className="form-overlay">
          <div className="employee-form-modal">

            <div className="form-modal-header">
              <div>
                <h5>{editingId ? 'Edit Employee' : 'Add Employee'}</h5>
                <p>Enter the employee's information below.</p>
              </div>

              <button
                type="button"
                className="btn-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close"
              />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-modal-body">

                {formError && (
                  <div className="alert alert-danger py-2">
                    {formError}
                  </div>
                )}

                <div className="row g-3">

                  <div className="col-md-6">
                    <label className="form-label">First Name *</label>
                    <input
                      className="form-control"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      maxLength={50}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Last Name *</label>
                    <input
                      className="form-control"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                      maxLength={50}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Designation *</label>
                    <input
                      className="form-control"
                      name="designation"
                      value={form.designation}
                      onChange={handleChange}
                      required
                      maxLength={100}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Salary (₹) *</label>
                    <input
                      type="number"
                      className="form-control"
                      name="salary"
                      value={form.salary}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Department *</label>
                    <select
                      className="form-select"
                      name="departmentId"
                      value={form.departmentId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select department</option>

                      {departments.map((department) => (
                        <option
                          key={department.id}
                          value={department.id}
                        >
                          {department.departmentName}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              </div>

              <div className="form-modal-footer">
                <button
                  type="button"
                  className="btn btn-light border"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Update Employee'
                      : 'Save Employee'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </main>
  );
}

export default Employees;