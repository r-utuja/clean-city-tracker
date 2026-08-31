import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";

export default function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("cleancity-theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  return (
    <div className="app-shell">
      <Navbar />
      <div className="workspace">
        <Sidebar />
        <main className="content">
          <AppRoutes />
        </main>
      </div>
    </div>
  );
}
