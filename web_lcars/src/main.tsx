import { createRoot } from "react-dom/client";
import { getBasePath } from "@hermes/bootstrap";
import "./lcars-global.css";
import App from "./App";

const BASE = getBasePath();

createRoot(document.getElementById("root")!).render(
  <App frontend="lcars" basePath={BASE} currentPath={window.location.pathname} />
);
