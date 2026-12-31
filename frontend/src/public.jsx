
import React from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import PublicWebsite from "./pages/PublicWebsite.jsx";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<PublicWebsite />}
        />
        <Route
          path="*"
          element={<PublicWebsite />}
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
