
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import WebsiteSetup from "./pages/WebsiteSetup";
import Preview from "./pages/Preview";
import Editor from "./pages/Editor";
import MyWebsites from "./pages/MyWebsites";
import Settings from "./pages/Settings";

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

        <Route
          path="/preview/:websiteId"
          element={<Preview />}
        />

        <Route
          path="/editor/:websiteId"
          element={<Editor />}
        />

        <Route
          path="/my-websites"
          element={<MyWebsites />}
        />

        <Route
          path="/settings"
          element={<Settings />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
