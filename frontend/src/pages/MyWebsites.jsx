
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function MyWebsites() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("AI-Powered Universal Website_token");

  const fetchWebsites = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/websites",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load websites.");
      }

      setWebsites(Array.isArray(data) ? data : data.websites || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebsites();
  }, []);

  const handleDelete = async (websiteId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this website?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/websites/${websiteId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setWebsites((previous) =>
        previous.filter((website) => website.id !== websiteId)
      );

      alert("Website deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <Link to="/" className="auth-logo">
          AI-Powered Universal Website
        </Link>

        <Link to="/dashboard" className="logout-btn">
          Dashboard
        </Link>
      </nav>

      <div className="dashboard-content">
        <span className="section-tag">YOUR WORKSPACE</span>

        <h1>My Websites</h1>
        <p>View and manage all your created websites.</p>

        {loading ? (
          <p>Loading your websites...</p>
        ) : error ? (
          <p>{error}</p>
        ) : websites.length === 0 ? (
          <div className="dashboard-card">
            <span>🌐</span>
            <h3>No Websites Yet</h3>
            <p>You haven't created any websites yet.</p>
            <Link to="/categories">Create Your First Website →</Link>
          </div>
        ) : (
          <div className="dashboard-grid">
            {websites.map((website) => (
              <div className="dashboard-card" key={website.id}>
                <span>🌐</span>

                <h3>{website.name || website.title || "Untitled Website"}</h3>

                <p>
                  Category: {website.category || "Not specified"}
                </p>

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <button
                    onClick={() =>
                      navigate(`/preview/${website.id}`)
                    }
                  >
                    Preview
                  </button>

                  <button
                    onClick={() =>
                      navigate(`/editor/${website.id}`)
                    }
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(website.id)}
                    style={{ backgroundColor: "#dc3545", color: "white" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyWebsites;
