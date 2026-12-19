import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">E</div>
        <div>
          <h5>EMS</h5>
          <span>Management Portal</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-navigation">
        <NavLink to="/" end className={({ isActive }) =>
          `sidebar-link ${isActive ? 'active' : ''}`
        }>
          <span className="sidebar-icon">▦</span>
          Dashboard
        </NavLink>

        <NavLink to="/employees" className={({ isActive }) =>
          `sidebar-link ${isActive ? 'active' : ''}`
        }>
          <span className="sidebar-icon">♙</span>
          Employees
        </NavLink>

        <NavLink to="/departments" className={({ isActive }) =>
          `sidebar-link ${isActive ? 'active' : ''}`
        }>
          <span className="sidebar-icon">▤</span>
          Departments
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-avatar">A</div>
        <div className="sidebar-user-details">
          <strong>Administrator</strong>
          <span>System Admin</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
