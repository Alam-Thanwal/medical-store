import {
  LayoutDashboard,
  Pill,
  Receipt,
  BookOpen,
  BarChart3,
  AlertTriangle,
  Settings,
  LogOut,
  X,
} from "lucide-react";

// import { useNavigate } from "react-router-dom";

import { NavLink, useNavigate } from "react-router-dom";


function Sidebar({ onNavigate, onClose }) {
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);

    // Mobile par sidebar close hoga
    if (onNavigate) {
      onNavigate();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");

    if (onNavigate) {
      onNavigate();
    }
  };

  return (
    <aside className="sidebar">

      {/* =========================
          LOGO
      ========================= */}

      <div className="logo">

        <div className="logo-icon">
          🏥
        </div>

        <div>
          <h2>Medical Store</h2>
          <span>Medical</span>
        </div>

        {/* Mobile Close Button */}
        <button
          className="sidebar-close-button"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={24} />
        </button>

      </div>


      {/* =========================
          NAVIGATION
      ========================= */}


      <nav className="nav-menu">
        <NavLink to="/" end className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/medicines" className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <Pill size={20} />
          <span>Medicines</span>
        </NavLink>

        <NavLink to="/billing" className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <Receipt size={20} />
          <span>Billing</span>
        </NavLink>

        <NavLink to="/udhaar" className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <BookOpen size={20} />
          <span>Udhaar</span>
        </NavLink>

        <NavLink to="/sales" className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <BarChart3 size={20} />
          <span>Sales</span>
        </NavLink>

        <NavLink to="/alerts" className={({ isActive }) =>
          `nav-item ${isActive ? "active" : ""}`
        } onClick={onNavigate}>
          <AlertTriangle size={20} />
          <span>Alerts</span>
        </NavLink>
      </nav>



      {/* =========================
          BOTTOM SECTION
      ========================= */}

      <div className="sidebar-bottom">

        {/* Settings */}
        {/* <a
          href="/settings"
          className="nav-item"
          onClick={(e) => {
            e.preventDefault();
            handleNavigation("/settings");
          }}
        >
          <Settings size={20} />
          <span>Settings</span>
        </a> */}


        {/* Logout - LAST */}
        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;