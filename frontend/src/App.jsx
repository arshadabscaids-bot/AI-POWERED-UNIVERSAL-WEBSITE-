
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Categories from "./pages/categories.jsx";
import WebsiteSetup from "./pages/Websitesetup.jsx";
import Preview from "./pages/Preview.jsx";
import Editor from "./pages/Editor.jsx";
import MyWebsites from "./pages/MyWebsites.jsx";
import Settings from "./pages/Settings.jsx";
import PublicWebsite from "./pages/PublicWebsite.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/categories" element={<Categories />} />
        <Route
          path="/website-setup/:category"
          element={<WebsiteSetup />}
        />
        <Route path="/preview/:websiteId" element={<Preview />} />
        <Route path="/editor/:websiteId" element={<Editor />} />
        <Route path="/my-websites" element={<MyWebsites />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/public/:websiteId" element={<PublicWebsite />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
