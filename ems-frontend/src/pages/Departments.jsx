import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Departments() {
  const location = useLocation();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    departmentName: '',
    departmentDescription: '',
  });

  // Fetch departments from Spring Boot
  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load departments. Please check the backend server.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  // Search departments
  const filteredDepartments = useMemo(() => {
    const query = search.toLowerCase().trim();

    return departments.filter((department) =>
      [
        department.departmentName,
        department.departmentDescription,
      ].some((value) => (value || '').toLowerCase().includes(query))
    );
  }, [departments, search]);

  // Open form for adding a department
  const openAddForm = () => {
    setEditingId(null);
    setForm({
      departmentName: '',
      departmentDescription: '',
    });
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Open Add Department form when triggered from Dashboard
  useEffect(() => {
    if (location.state?.openAddForm) {
      openAddForm();

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.key, location.pathname, location.state, navigate]);

  // Open form for editing
  const openEditForm = (department) => {
    setEditingId(department.id);
    setForm({
      departmentName: department.departmentName || '',
      departmentDescription: department.departmentDescription || '',
    });
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update department
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.departmentName.trim()) {
      setError('Department name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        departmentName: form.departmentName.trim(),
        departmentDescription: form.departmentDescription.trim(),
      };

      if (editingId) {
        await api.put(`/departments/${editingId}`, payload);
        setSuccess('Department updated successfully.');
      } else {
        await api.post('/departments', payload);
        setSuccess('Department added successfully.');
      }

      setShowForm(false);
      setEditingId(null);
      setForm({
        departmentName: '',
        departmentDescription: '',
      });

      await loadDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save department. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete department
  const handleDelete = async (department) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${department.departmentName} department?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/departments/${department.id}`);

      setSuccess('Department deleted successfully.');
      await loadDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete department. It may have employees assigned to it.'
      );
    }
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm({
      departmentName: '',
      departmentDescription: '',
    });
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h2>Departments</h2>
          <p>Manage your organization's departments.</p>
        </div>
      </div>

      <section className="department-directory">

        <div className="department-toolbar">
          <div>
            <h5>Department Directory</h5>
            <p>
              {departments.length} department
              {departments.length !== 1 ? 's' : ''} registered
            </p>
          </div>

          <div className="department-actions">
            <input
              type="text"
              className="form-control department-search"
              placeholder="Search departments..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button
              className="btn btn-primary add-department-btn"
              onClick={openAddForm}
            >
              + Add Department
            </button>
          </div>
        </div>

        {success && (
          <div className="alert alert-success mx-3 mt-3">
            {success}
          </div>
        )}

        {error && !showForm && (
          <div className="alert alert-danger mx-3 mt-3">
            {error}
          </div>
        )}

        <div className="table-responsive">
          <table className="table department-table mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>DEPARTMENT NAME</th>
                <th>DESCRIPTION</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="table-message">
                    Loading departments...
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="table-message">
                    {search
                      ? 'No matching departments found.'
                      : 'No departments available. Add your first department.'}
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((department) => (
                  <tr key={department.id}>
                    <td>#{department.id}</td>

                    <td>
                      <strong>{department.departmentName}</strong>
                    </td>

                    <td>
                      {department.departmentDescription || '—'}
                    </td>

                    <td>
                      <div className="department-row-actions">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditForm(department)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(department)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="form-overlay" onClick={closeForm}>
          <div
            className="employee-form-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="form-modal-header">
              <div>
                <h5>
                  {editingId ? 'Edit Department' : 'Add New Department'}
                </h5>
                <p>Enter the department information below.</p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-modal-body">

                {error && (
                  <div className="alert alert-danger">
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">
                    Department Name *
                  </label>

                  <input
                    type="text"
                    name="departmentName"
                    className="form-control"
                    placeholder="e.g. Information Technology"
                    value={form.departmentName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Department Description
                  </label>

                  <textarea
                    name="departmentDescription"
                    className="form-control"
                    rows="4"
                    placeholder="Enter department description"
                    value={form.departmentDescription}
                    onChange={handleChange}
                    maxLength={500}
                  />
                </div>

              </div>

              <div className="form-modal-footer">
                <button
                  type="button"
                  className="btn btn-light"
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
                      ? 'Update Department'
                      : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}

export default Departments;