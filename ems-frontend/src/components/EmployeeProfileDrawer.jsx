
import {
  X,
  Mail,
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  UserRound,
  Hash,
} from 'lucide-react';

function EmployeeProfileDrawer({ employee, onClose }) {
  if (!employee) return null;

  const fullName = `${employee.firstName || ''} ${employee.lastName || ''}`.trim();

  const initials = `${employee.firstName?.charAt(0) || ''}${employee.lastName?.charAt(0) || ''}`.toUpperCase();

  const formatSalary = (salary) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(salary || 0));

  return (
    <div className="profile-drawer-overlay" onMouseDown={onClose}>
      <aside
        className="employee-profile-drawer"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="profile-drawer-header">
          <div>
            <span className="profile-eyebrow">EMPLOYEE RECORD</span>
            <h5>Employee Profile</h5>
          </div>

          <button
            type="button"
            className="profile-close-button"
            onClick={onClose}
            aria-label="Close employee profile"
          >
            <X size={19} />
          </button>
        </div>

        <div className="profile-identity">
          <div className="profile-large-avatar">
            {initials || <UserRound size={30} />}
          </div>

          <h4>{fullName || 'Employee'}</h4>
          <p>{employee.designation || 'Designation not available'}</p>

          <span className="profile-status">
            Employee ID: #{employee.id}
          </span>
        </div>

        <div className="profile-details-section">
          <h6>PERSONAL AND WORK DETAILS</h6>

          <div className="profile-detail-row">
            <div className="profile-detail-icon">
              <Hash size={17} />
            </div>
            <div>
              <span>Employee ID</span>
              <strong>#{employee.id}</strong>
            </div>
          </div>

          <div className="profile-detail-row">
            <div className="profile-detail-icon">
              <Mail size={17} />
            </div>
            <div>
              <span>Email address</span>
              <strong>{employee.email || 'Not available'}</strong>
            </div>
          </div>

          <div className="profile-detail-row">
            <div className="profile-detail-icon">
              <BriefcaseBusiness size={17} />
            </div>
            <div>
              <span>Designation</span>
              <strong>{employee.designation || 'Not available'}</strong>
            </div>
          </div>

          <div className="profile-detail-row">
            <div className="profile-detail-icon">
              <Building2 size={17} />
            </div>
            <div>
              <span>Department</span>
              <strong>{employee.departmentName || 'Not assigned'}</strong>
            </div>
          </div>

          <div className="profile-detail-row">
            <div className="profile-detail-icon">
              <IndianRupee size={17} />
            </div>
            <div>
              <span>Monthly salary</span>
              <strong>{formatSalary(employee.salary)}</strong>
            </div>
          </div>
        </div>

        <div className="profile-drawer-footer">
          <p>Employee information retrieved from the EMS database.</p>
        </div>
      </aside>
    </div>
  );
}

export default EmployeeProfileDrawer;
