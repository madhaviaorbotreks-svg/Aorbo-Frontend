// Import global date fix FIRST to patch Date constructor
import './utils/globalDateFix.js';

import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(<App />);
