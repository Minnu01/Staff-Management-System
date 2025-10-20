import { Link, useNavigate } from "react-router-dom";
import '../styles/Navbar.css';

function StaffNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user"); 
    localStorage.removeItem("staffId"); 
    localStorage.removeItem("authToken");
    navigate("/login");
  };
  
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <ul className="navbar-links">
          <li><Link to="/staffhome" className="nav-link">Home</Link></li>
          <li><Link to="/staff/my-tasks" className="nav-link">My Task</Link></li> 
          <li><Link to="/staff/apply-leave" className="nav-link">Apply for Leave</Link></li>
          <li><Link to="/staff/my-leave-requests" className="nav-link">My Leave Requests</Link></li>
          <li><Link to="/staff/mark-attendance" className="nav-link">Mark Attendance</Link></li>  
          <li><Link to="/staff/my-performance" className="nav-link">My Performance</Link></li>     
          <li><Link to="/staff/profile" className="nav-link">My Profile</Link></li>           
          <li><span className="nav-link sp" onClick={logout}>Logout</span></li>       
        </ul>
      </div>
    </nav>
  );
}

export default StaffNavbar;