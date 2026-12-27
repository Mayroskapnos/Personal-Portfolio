import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import reportWebVitals from "./reportWebVitals";

// Keep the rollback implementation out of the production navigation and bundle.
const legacy = import.meta.env.DEV && new URLSearchParams(location.search).get("preview") === "legacy";
const Portfolio = React.lazy(() => (legacy ? import("./App") : import("./preview/DeskPreview")));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <React.Suspense fallback={<p role="status">Loading portfolio…</p>}>
      <Portfolio />
    </React.Suspense>
  </React.StrictMode>,
);

reportWebVitals();
