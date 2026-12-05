import { createRoot } from "react-dom/client";
import favicon from "../FAV SVG-02.svg";
import App from "./App.jsx";
import "./style.css";

const faviconLink = document.createElement("link");
faviconLink.rel = "icon";
faviconLink.type = "image/svg+xml";
faviconLink.href = favicon;
document.head.append(faviconLink);

createRoot(document.getElementById("root")).render(<App />);
