
import { useState } from "react";
import Citizen from "./Citizen";
import "./CitizenDash.css";
import Event from "../event/Event";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Favourites from "./Favourite";



const CitizenDash = () => {
  const [activePage, setActivePage] = useState("Profile");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  }

  const menuItems = [
    { name: "Profile", icon: "👤" },
    { name: "Search", icon: "🔍" },
    { name: "Favourites", icon: "❤️" },
    { name: "Settings", icon: "⚙️" },
  ];

  const renderContent = () => {
    switch (activePage) {
      case "Profile":
        return <Citizen />;

      case "Search":
        return <Event />;

      case "Favourites":
        return <Favourites/>
      case "Settings":
        return <h2>Account Settings</h2>;

      default:
        return <Citizen />;
    }
  };

  return (
    <div className="citizen-dashboard">

      {/* Sidebar */}
      <aside className={`citizen-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-heading">MENU</div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-item ${activePage === item.name ? "selected" : ""
                }`}
              onClick={() => setActivePage(item.name)}
              title={item.name}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {sidebarOpen && (
                <span className="sidebar-label">{item.name}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout Button */}
        <button
          className="sidebar-item logout-item"
          onClick={handleLogout}
          title="Logout"
        >
          <span className="sidebar-icon">🚪</span>
          {sidebarOpen && (
            <span className="sidebar-label">Logout</span>
          )}
        </button>

      </aside>

      {/* Main Area */}
      <main className="citizen-main">

        {/* Dashboard Header */}
        <header className="citizen-topbar">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
            title={sidebarOpen ? "Collapse menu" : "Expand menu"}
          >
            ☰ 
          </button>

          <div className="topbar-title">
            <h2>Citizen Dashboard</h2>
            <p>Manage your Eventra account</p>
          </div>
        </header>

        {/* Page Content */}
        <section className="citizen-content">

          <div className="citizen-page-content">
            {renderContent()}
          </div>
        </section>

      </main>
    </div>
  );
};

export default CitizenDash;
