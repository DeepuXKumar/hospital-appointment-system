import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { DBProvider } from "./store.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <DBProvider>
      <App />
    </DBProvider>
  </React.StrictMode>
);
