function Navbar() {
  return (
    <header className="top-navbar">
      <div>
        <span className="navbar-label">ORGANIZATION</span>
        <h6>Employee Management</h6>
      </div>

      <div className="navbar-right">
        <span className="system-status">
          <span className="status-dot"></span>
          System Online
        </span>

        <div className="navbar-profile">
          <div className="profile-avatar">A</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
