import React, { useState } from "react";
import Dashboard from "./pages/Dashboard";
import CropDetail from "./pages/CropDetail";
import CropList from "./pages/CropList";
import IncomeCalc from "./pages/IncomeCalc";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [lang, setLang] = useState("ta");

  const navigate = (pg, cropId = null) => {
    setPage(pg);
    if (cropId) setSelectedCrop(cropId);
    window.scrollTo(0, 0);
  };

  const navItems = [
    { id: "dashboard", label: { ta: "டாஷ்போர்ட்", en: "Dashboard" }, icon: "📊" },
    { id: "crops",     label: { ta: "பயிர்கள்", en: "Crops" },        icon: "🌿" },
    { id: "income",    label: { ta: "வருமானம்", en: "Income" },        icon: "💰" },
  ];

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo" onClick={() => navigate("dashboard")}>
            <div className="logo-icon">🌾</div>
            <div>
              <div className="logo-title">AgriPredict</div>
              <div className="logo-sub">
                {lang === "ta" ? "விலை கணிப்பு · India" : "Price Prediction · India"}
              </div>
            </div>
          </div>

          <nav className="nav">
            {navItems.map(n => (
              <button
                key={n.id}
                className={`nav-btn${page === n.id ? " active" : ""}`}
                onClick={() => navigate(n.id)}
              >
                {n.icon} {n.label[lang]}
              </button>
            ))}
          </nav>

          <button className="lang-btn" onClick={() => setLang(lang === "ta" ? "en" : "ta")}>
            {lang === "ta" ? "EN" : "த"}
          </button>
        </div>
      </header>

      <main className="main">
        {page === "dashboard" && <Dashboard lang={lang} onCropSelect={id => navigate("detail", id)} />}
        {page === "crops"     && <CropList  lang={lang} onCropSelect={id => navigate("detail", id)} />}
        {page === "income"    && <IncomeCalc lang={lang} />}
        {page === "detail" && selectedCrop && (
          <CropDetail lang={lang} cropId={selectedCrop} onBack={() => navigate("crops")} />
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>📡 {lang === "ta" ? "தரவு" : "Data"}: Agmarknet · TNAU · data.gov.in</span>
          <span>🌾 AgriPredict v2.0 · {lang === "ta" ? "இந்திய விவசாயிகளுக்காக" : "For Indian Farmers"}</span>
        </div>
      </footer>
    </div>
  );
}
