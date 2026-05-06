import React, { useEffect, useState } from "react";
import { fetchDashboard } from "../utils/api";

export default function Dashboard({ lang, onCropSelect }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const t = (ta, en) => lang === "ta" ? ta : en;

  useEffect(() => {
    fetchDashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading">
      <div className="spin" />
      <span>{t("ஏற்றுகிறோம்...", "Loading...")}</span>
    </div>
  );

  if (!data) return (
    <div className="loading" style={{ flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 32 }}>⚠️</span>
      <span style={{ color: "#c0392b", fontWeight: 600 }}>
        {t("Backend offline", "Backend offline")}
      </span>
      <span style={{ fontSize: 12 }}>cd backend && npm run dev</span>
    </div>
  );

  return (
    <div>
      <div className="pg-header">
        <div className="pg-title">📊 {t("சந்தை கண்ணோட்டம்", "Market Overview")}</div>
        <div className="pg-sub">
          {t("India · இன்றைய விலை & 7-நாள் கணிப்பு", "India · Today's prices & 7-day forecast")}
          <span style={{ marginLeft: 10 }}>
            <span className="live-dot" />
            {t("நேரடி புதுப்பிப்பு", "Live updates")}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { lbl: t("மொத்த பயிர்கள்", "Total Crops"), val: data.totalCrops, sub: t("கண்காணிக்கப்படுகின்றன", "tracked"), color: "#2d7a1a" },
          { lbl: t("காய்கறிகள்", "Vegetables"), val: data.categoryCounts.vegetable, sub: t("வகைகள்", "varieties"), color: "#27ae60" },
          { lbl: t("பூக்கள்", "Flowers"), val: data.categoryCounts.flower, sub: t("வகைகள்", "varieties"), color: "#c0507a" },
          { lbl: t("தானியம் + மசாலா", "Grains + Spices"), val: (data.categoryCounts.grain||0) + (data.categoryCounts.spice||0), sub: t("வகைகள்", "varieties"), color: "#c8902a" },
        ].map((s, i) => (
          <div className="stat" key={i}>
            <div className="stat-lbl">{s.lbl}</div>
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Movers */}
      <div className="movers-grid">
        <div className="card">
          <div className="card-title">
            <span>📈</span>
            {t("விலை உயரும் — 7 நாளில்", "Rising — Next 7 Days")}
          </div>
          {data.topGainers.map(c => (
            <div key={c.id} className="mover-row" onClick={() => onCropSelect(c.id)}>
              <div className="mover-l">
                <div className="mover-ic">{c.icon}</div>
                <div>
                  <div className="mover-nm">{lang === "ta" ? c.name : c.nameEn}</div>
                  <div className="mover-ct">₹{c.currentPrice}/{c.unit}</div>
                </div>
              </div>
              <span className="pill pill-up">↑ +{c.change7d}%</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">
            <span>📉</span>
            {t("விலை குறையும் — 7 நாளில்", "Falling — Next 7 Days")}
          </div>
          {data.topLosers.map(c => (
            <div key={c.id} className="mover-row" onClick={() => onCropSelect(c.id)}>
              <div className="mover-l">
                <div className="mover-ic">{c.icon}</div>
                <div>
                  <div className="mover-nm">{lang === "ta" ? c.name : c.nameEn}</div>
                  <div className="mover-ct">₹{c.currentPrice}/{c.unit}</div>
                </div>
              </div>
              <span className="pill pill-dn">↓ {c.change7d}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Card */}
      <div className="card" style={{ textAlign: "center", padding: "1.5rem", background: "linear-gradient(135deg, #f0f8ea, #faf8f3)" }}>
        <div style={{ fontSize: 28, marginBottom: 8 }}>🌾</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#1a4a0e", marginBottom: 6 }}>
          {t("விரிவான கணிப்பு பெற பயிர் தேர்வு செய்யுங்கள்", "Select a crop for detailed predictions")}
        </div>
        <div style={{ fontSize: 12, color: "#6b8060" }}>
          {t("📅 12 மாத கணிப்பு · 💰 வருமான கணக்கீடு · 🏆 சிறந்த விற்பனை மாதம்",
             "📅 12-Month Forecast · 💰 Income Calc · 🏆 Best Sell Month")}
        </div>
      </div>

      <div style={{ textAlign: "right", fontSize: 11, color: "#9aaa90", marginTop: 10 }}>
        {t("கடைசி புதுப்பிப்பு", "Last updated")}: {new Date(data.lastUpdated).toLocaleTimeString()}
      </div>
    </div>
  );
}
