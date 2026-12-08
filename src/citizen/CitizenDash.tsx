
import React, { useState } from "react";
import Citizen from "./Citizen";
import "./CitizenDash.css";

const CitizenDash = () => {
    const [activePage, setActivePage] = useState("Profile");
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const menuItems = [
        { name: "Profile", icon: "👤" },
        { name: "Search", icon: "🔍" },
        { name: "Favourites", icon: "❤️" },
        { name: "My Registrations", icon: "📅" },
        { name: "Settings", icon: "⚙️" },
    ];

    const renderContent = () => {
        switch (activePage) {
            case "Profile":
                return <Citizen />;
            case "Search":
                return <h2>Search Events</h2>;
            case "Favourites":
                return <h2>Favourite Events</h2>;
            case "My Registrations":
                return <h2>My Registrations</h2>;
            case "Settings":
                return <h2>Account Settings</h2>;
            default:
                return <Citizen />;
        }
    };

    return (
        <div className="citizen-dashboard">
            <header className="citizen-header">
                <div className="citizen-brand">
                    <div className="brand-logo">E</div>
                    <div>
                        <h2>Eventra</h2>
                        <span>EVENTS & VENDORS</span>
                    </div>
                </div>

                <div className="citizen-header-right">
                    <span>Citizen Dashboard</span>
                </div>
            </header>

            <div className={`citizen-dashboard-body ${sidebarOpen ? "" : "sidebar-hidden"}`}>
                {sidebarOpen && (
                    <aside className="citizen-sidebar">
                        <div className="sidebar-heading">MENU</div>

                        {menuItems.map((item) => (
                            <button
                                key={item.name}
                                className={`sidebar-item ${activePage === item.name ? "selected" : ""}`}
                                onClick={() => setActivePage(item.name)}
                            >
                                <span className="sidebar-icon">{item.icon}</span>
                                <span>{item.name}</span>
                            </button>
                        ))}
                    </aside>
                )}

                <main className="citizen-main-content">
                    <div className="citizen-page-heading">
                        <div className="page-title-row">
                            <button
                                className="sidebar-toggle"
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                aria-label={sidebarOpen ? "Hide menu" : "Show menu"}
                                title={sidebarOpen ? "Hide menu" : "Show menu"}
                            >
                                ☰
                            </button>

                            <div>
                                <h2>{activePage}</h2>
                                <p>Welcome to your Eventra citizen dashboard.</p>
                            </div>
                        </div>
                    </div>

                    <div className="citizen-page-content">
                        {renderContent()}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CitizenDash;
