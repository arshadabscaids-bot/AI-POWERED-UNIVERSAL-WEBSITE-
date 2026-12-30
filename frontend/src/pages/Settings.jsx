
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Settings() {
  const navigate = useNavigate();
  const token = localStorage.getItem("AI-Powered Universal Website_token");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:5000/api/auth/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile.");
        }

        setProfile({
          name: data.user.name,
          email: data.user.email,
        });
      } catch (error) {
        setProfileMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage("");

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/auth/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(profile),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Profile update failed.");
      }

      localStorage.setItem(
        "AI-Powered Universal Website_user",
        JSON.stringify(data.user)
      );

      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileMessage(error.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMessage("");

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/auth/password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(password),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Password change failed.");
      }

      setPassword({
        currentPassword: "",
        newPassword: "",
      });

      setPasswordMessage("Password changed successfully!");
    } catch (error) {
      setPasswordMessage(error.message);
    }
  };

  if (loading) {
    return <div className="dashboard-page">Loading settings...</div>;
  }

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
        <span className="section-tag">ACCOUNT MANAGEMENT</span>

        <h1>Settings</h1>
        <p>Manage your profile and account security.</p>

        <div className="dashboard-grid">

          <div className="dashboard-card">
            <span>👤</span>
            <h3>Profile Settings</h3>

            <form onSubmit={handleProfileUpdate}>
              <label>Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                required
              />

              <button type="submit">Update Profile</button>

              {profileMessage && <p>{profileMessage}</p>}
            </form>
          </div>

          <div className="dashboard-card">
            <span>🔐</span>
            <h3>Change Password</h3>

            <form onSubmit={handlePasswordChange}>
              <label>Current Password</label>
              <input
                type="password"
                value={password.currentPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    currentPassword: e.target.value,
                  })
                }
                required
              />

              <label>New Password</label>
              <input
                type="password"
                minLength="8"
                value={password.newPassword}
                onChange={(e) =>
                  setPassword({
                    ...password,
                    newPassword: e.target.value,
                  })
                }
                required
              />

              <button type="submit">Change Password</button>

              {passwordMessage && <p>{passwordMessage}</p>}
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Settings;
