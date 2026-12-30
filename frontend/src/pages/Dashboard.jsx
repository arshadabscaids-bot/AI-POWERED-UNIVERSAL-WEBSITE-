
import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const token = localStorage.getItem("webforge_token");

    try {
      if (token) {
        await fetch("http://127.0.0.1:5000/api/auth/logout", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    }

    localStorage.removeItem("webforge_token");
    localStorage.removeItem("webforge_user");

    navigate("/login");
  };

  return (
    <div className="dashboard-page">

      <nav className="dashboard-nav">
        <Link to="/" className="auth-logo">
          AI-Powered Universal Website
        </Link>

        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </nav>

      <div className="dashboard-content">
        <span className="section-tag">YOUR WORKSPACE</span>

        <h1>Welcome to Your Dashboard</h1>
        <p>Manage your websites and create your digital presence.</p>

        <div className="dashboard-grid">

          {/* MY WEBSITES */}
          <Link
            to="/my-websites"
            className="dashboard-card"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <span className="dashboard-icon globe-icon">🌐</span>

            <h3>My Websites</h3>

            <p>
              View, edit and manage your created websites.
            </p>

            <span className="dashboard-action">
              View My Websites →
            </span>
          </Link>

          {/* CREATE WEBSITE */}
          <Link
            to="/categories"
            className="dashboard-card"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <span className="dashboard-icon stars-icon">✨</span>

            <h3>Create New Website</h3>

            <p>
              Generate a website for your organization.
            </p>

            <span className="dashboard-action">
              Start Creating →
            </span>
          </Link>

          {/* SETTINGS */}
          <Link
            to="/settings"
            className="dashboard-card"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <span className="dashboard-icon gear-icon">⚙️</span>

            <h3>Settings</h3>

            <p>
              Manage your profile and account settings.
            </p>

            <span className="dashboard-action">
              Manage Settings →
            </span>
          </Link>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;
