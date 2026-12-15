import { createRoot } from "react-dom/client";
import App from "./App";
import { connectedMode, loadMeals, requestDelivery } from "./api";
import { preview } from "./preview";

const service = connectedMode ? { loadMeals, requestDelivery } : preview;
createRoot(document.getElementById("root")).render(<App {...service} />);
