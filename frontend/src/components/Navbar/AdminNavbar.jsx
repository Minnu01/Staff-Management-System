import { Link, useNavigate } from "react-router-dom";
import '../styles/Navbar.css'; 

function AdminNavbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };
  
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <ul className="navbar-links">
          <li><span className="nav-link sp" onClick={logout}>Logout</span></li> 
        </ul>
      </div>
    </nav>
  );
}

export default AdminNavbar;
