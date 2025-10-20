import { Link, useNavigate } from "react-router-dom";

function HRNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <ul className="navbar-links">
          <li><Link to="/hrhome" className="nav-link">HR Home</Link></li>
          <li><Link to="/hr/leave-approval" className="nav-link">Leave Approvals</Link></li>
          <li><Link to="/hr/mark-performance" className="nav-link">Mark Performance</Link></li>
          <li><Link to="/hr/requests" className="nav-link">HR Requests</Link></li>
          <li><span className="nav-link sp" onClick={logout}>Logout</span></li> 
        </ul>
      </div>
    </nav>
  );
}

export default HRNavbar;
