import React, { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell
} from "recharts";
import { fetchCropDetail } from "../utils/api";

const CAT_COLOR = {
  vegetable: "#2d6a1a", flower: "#c0507a", grain: "#8a6a1a",
  leafy: "#0d7a5a", spice: "#c0420a", fruit: "#c07a0a"
};
const CAT_BG = {
  vegetable: "#e8f5e0", flower: "#fce8f3", grain: "#fdf5e0",
  leafy: "#e0f5ec", spice: "#fde8e0", fruit: "#fff0e0"
};
const MONTH_SHORT_TA = ["ஜன","பிப்","மார்","ஏப்","மே","ஜூன்","ஜூலை","ஆக","செப்","அக்","நவ","டிச"];
const MONTH_SHORT_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function ConfBar({ value }) {
  const color = value >= 75 ? "#1a7a1a" : value >= 55 ? "#c8902a" : "#c0392b";
  return (
    <div className="conf">
      <div className="conf-bar">
        <div className="conf-fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span style={{ fontSize: 12, color, fontWeight: 700 }}>{value}%</span>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{ background: "#fff", border: "1.5px solid #d4e6c4", borderRadius: 10, padding: "10px 14px", boxShadow: "0 4px 16px rgba(0,0,0,.12)" }}>
      <div style={{ fontSize: 12, color: "#6b8060", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1f16" }}>₹{p.value}</span>
          <span style={{ fontSize: 11, color: "#6b8060" }}>{p.name}</span>
        </div>
      ))}
    </div>
  );
};

export default function CropDetail({ lang, cropId, onBack }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [histDays, setHistDays] = useState(30);
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState("chart");
  const t = (ta, en) => lang === "ta" ? ta : en;
  const curYear = new Date().getFullYear();
  const MONTH_SHORT = lang === "ta" ? MONTH_SHORT_TA : MONTH_SHORT_EN;

  useEffect(() => {
    setLoading(true);
    fetchCropDetail(cropId, histDays, 90, viewYear)
      .then(setData).catch(console.error).finally(() => setLoading(false));
  }, [cropId, histDays, viewYear]);

  if (loading) return (
    <div className="loading"><div className="spin" /><span>{t("ஏற்றுகிறோம்...", "Loading...")}</span></div>
  );
  if (!data) return <div className="loading">Error loading crop data</div>;

  const { crop, history, predictions, summary, monthlyForecast, bestSellMonths, bestSowMonths } = data;
  const accent = CAT_COLOR[crop.category] || "#2d6a1a";
  const catBg  = CAT_BG[crop.category] || "#e8f5e0";

  // Chart data
  const histPoints = history.map(h => ({ date: h.date, actual: h.price }));
  const predSlice  = predictions.slice(0, histDays === 7 ? 14 : histDays === 30 ? 30 : 60);
  const lastHist   = histPoints[histPoints.length - 1];
  const chartData  = [
    ...histPoints,
    ...predSlice.map((p, i) => ({
      date: p.date,
      predicted: p.predicted || p.price,
      ...(i === 0 ? { actual: lastHist?.price } : {})
    }))
  ];

  // Monthly bar
  const monthChartData = (monthlyForecast || []).map((m, i) => ({
    name: MONTH_SHORT[i], price: m.predictedPrice,
    isHarvest: m.isHarvestMonth, isSow: m.isSowMonth, festival: m.festival,
  }));

  const dirLabel = d => d === "up" ? t("உயரும் ↑","Rising ↑") : d === "down" ? t("குறையும் ↓","Falling ↓") : t("நிலையான →","Stable →");
  const dirCls   = d => d === "up" ? "up" : d === "down" ? "dn" : "st";

  return (
    <div>
      {/* Header */}
      <div className="detail-header">
        <button className="detail-back" onClick={onBack}>← {t("திரும்பு", "Back")}</button>
        <div className="detail-icon" style={{ background: catBg }}>{crop.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="detail-name">{lang === "ta" ? crop.name : crop.nameEn}</div>
          <div className="detail-name-en">{lang === "ta" ? crop.nameEn : crop.name}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 5, flexWrap: "wrap" }}>
            <span className="detail-cat" style={{ background: catBg, color: accent }}>{crop.category}</span>
            {crop.isLivePrice && (
              <span style={{ background: "#e0f5ec", color: "#0d7a5a", fontSize: 11, padding: "2px 9px", borderRadius: 20, fontWeight: 700 }}>
                🟢 {t("நேரடி விலை", "Live Price")}
              </span>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={viewYear}
            onChange={e => setViewYear(Number(e.target.value))}
            className="form-select"
            style={{ minWidth: 90 }}
          >
            {[curYear, curYear + 1, curYear + 2].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Key Stats */}
      <div className="stats-grid" style={{ marginBottom: "1.4rem" }}>
        {[
          { lbl: t("இன்று விலை","Today's Price"), val: `₹${crop.currentPrice}`, sub: `/${crop.unit}`, cls: "stable" },
          { lbl: t("7 நாள் கணிப்பு","7-Day Forecast"), val: summary?.[1] ? `₹${summary[1].predictedPrice}` : "—",
            sub: summary?.[1] ? `${summary[1].changePercent > 0 ? "+" : ""}${summary[1].changePercent}%` : "", cls: summary?.[1]?.direction || "" },
          { lbl: t("1 மாத கணிப்பு","1-Month Forecast"), val: summary?.[3] ? `₹${summary[3].predictedPrice}` : "—",
            sub: summary?.[3] ? `${summary[3].changePercent > 0 ? "+" : ""}${summary[3].changePercent}%` : "", cls: summary?.[3]?.direction || "" },
          { lbl: t("1 வருட கணிப்பு","1-Year Forecast"), val: summary?.[6] ? `₹${summary[6].predictedPrice}` : "—",
            sub: summary?.[6] ? `${summary[6].changePercent > 0 ? "+" : ""}${summary[6].changePercent}%` : "", cls: summary?.[6]?.direction || "" },
        ].map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-label">{s.lbl}</div>
            <div className="stat-value" style={{ color: accent }}>{s.val}</div>
            <div className={`stat-sub ${s.cls}`}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: "chart",    label: t("📈 விலை வரைபடம்", "📈 Price Chart") },
          { id: "forecast", label: t("📅 மாதவாரி கணிப்பு", "📅 Monthly Forecast") },
          { id: "summary",  label: t("📊 சுருக்கம்", "📊 Summary") },
          { id: "info",     label: t("ℹ️ விவரம்", "ℹ️ Info") },
        ].map(tab => (
          <button key={tab.id} className={`tab${activeTab === tab.id ? " active" : ""}`}
            onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart Tab */}
      {activeTab === "chart" && (
        <>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {[7, 30, 60].map(d => (
              <button key={d}
                style={{
                  padding: "5px 13px", borderRadius: 18, fontSize: 12, fontWeight: 600,
                  border: `1.5px solid ${histDays === d ? accent : "#d4e6c4"}`,
                  background: histDays === d ? accent : "#fff",
                  color: histDays === d ? "#fff" : "#4a6040",
                  cursor: "pointer", transition: ".15s"
                }}
                onClick={() => setHistDays(d)}>
                {d} {t("நாள்", "Days")}
              </button>
            ))}
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f0e0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9aaa90" }} interval={Math.floor(chartData.length / 8)} />
                <YAxis tick={{ fontSize: 10, fill: "#9aaa90" }} tickFormatter={v => `₹${v}`} width={60} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine x={lastHist?.date} stroke="#ccc" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="actual" stroke={accent} strokeWidth={2.5}
                  dot={false} name={t("உண்மை விலை","Actual")} connectNulls />
                <Line type="monotone" dataKey="predicted" stroke="#f0a030" strokeWidth={2}
                  strokeDasharray="6 3" dot={false} name={t("கணிப்பு","Forecast")} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 11, color: "#7a9a70", marginTop: 6 }}>
            <span>─── {t("உண்மை விலை","Actual Price")}</span>
            <span style={{ color: "#f0a030" }}>- - - {t("கணிப்பு","Forecast")}</span>
          </div>
        </>
      )}

      {/* Monthly Forecast Tab */}
      {activeTab === "forecast" && (
        <>
          <div style={{ display: "flex", gap: 14, fontSize: 11, color: "#6b8060", marginBottom: 12, flexWrap: "wrap" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: "#1a7a1a", display: "inline-block" }}></span>
              {t("சிறந்த விற்பனை மாதம்", "Best Sell Month")}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: "#c0392b", display: "inline-block" }}></span>
              {t("குறைந்த விலை மாதம்", "Lowest Price Month")}
            </span>
          </div>

          <div style={{ height: 200, marginBottom: 16 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthChartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f0e0" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9aaa90" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9aaa90" }} tickFormatter={v => `₹${v}`} width={60} />
                <Tooltip formatter={(v) => [`₹${v}`, t("கணிப்பு விலை","Predicted Price")]} />
                <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                  {monthChartData.map((m, i) => (
                    <Cell key={i} fill={
                      bestSellMonths?.includes(i + 1) ? "#1a7a1a" :
                      (monthlyForecast?.[i]?.isLowMonth ? "#c0392b" : accent)
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="month-grid">
            {(monthlyForecast || []).map((m, i) => {
              const isBest = bestSellMonths?.includes(i + 1);
              const isWorst = monthlyForecast?.[i]?.isLowMonth;
              const isCurr  = i === new Date().getMonth();
              const chg = Math.round(((m.predictedPrice - crop.currentPrice) / crop.currentPrice) * 100);
              return (
                <div key={i}
                  className={`month-card ${isBest ? "best" : isWorst ? "worst" : ""} ${isCurr ? "current" : ""}`}>
                  {isBest && <span className="month-badge" style={{ background: "#e4f7e0", color: "#1a7a1a" }}>⭐ {t("சிறந்தது","Best")}</span>}
                  {isCurr && !isBest && <span className="month-badge" style={{ background: "#dcefd4", color: "#2d7a1a" }}>▶ {t("இப்போது","Now")}</span>}
                  <div className="month-name">{MONTH_SHORT_TA[i]}</div>
                  <div className="month-en">{MONTH_SHORT_EN[i]} {viewYear}</div>
                  <div className="month-price">₹{m.predictedPrice}</div>
                  <div className={`month-chg ${chg >= 0 ? "up" : "dn"}`}>
                    {chg >= 0 ? "+" : ""}{chg}%
                  </div>
                  {m.festival && <div className="month-fest">🎉 {m.festival}</div>}
                  {bestSowMonths?.includes(i + 1) && (
                    <div style={{ fontSize: 10, color: "#0d7a5a", marginTop: 4, background: "#e0f5ec", padding: "2px 7px", borderRadius: 10, display: "inline-block" }}>
                      🌱 {t("விதைக்க","Sow")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Summary Tab */}
      {activeTab === "summary" && (
        <div className="pred-table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("காலம்","Period")}</th>
                <th>{t("கணிப்பு விலை","Predicted Price")}</th>
                <th>{t("மாற்றம்","Change")}</th>
                <th>{t("திசை","Direction")}</th>
                <th>{t("நம்பகத்தன்மை","Confidence")}</th>
                <th>{t("காரணம்","Reason")}</th>
              </tr>
            </thead>
            <tbody>
              {(summary || []).map((s, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 700 }}>{lang === "ta" ? s.label : s.labelEn}</td>
                  <td style={{ fontWeight: 700, color: accent }}>₹{s.predictedPrice}</td>
                  <td className={dirCls(s.direction)} style={{ fontWeight: 700 }}>
                    {s.changePercent > 0 ? "+" : ""}{s.changePercent}%
                  </td>
                  <td><span className={`pill ${s.direction === "up" ? "pill-up" : s.direction === "down" ? "pill-dn" : "pill-st"}`}>{dirLabel(s.direction)}</span></td>
                  <td><ConfBar value={s.confidence} /></td>
                  <td style={{ fontSize: 11, color: "#6b8060" }}>{s.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Info Tab */}
      {activeTab === "info" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px,1fr))", gap: 12 }}>
          <div className="card">
            <div className="card-title">📊 {t("விலை வரம்பு","Price Range")}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { lbl: t("குறைந்தபட்சம்","Minimum"), val: `₹${crop.minPrice}/${crop.unit}`, color: "#c0392b" },
                { lbl: t("நடுத்தர","Base/Average"), val: `₹${crop.currentPrice}/${crop.unit}`, color: accent },
                { lbl: t("அதிகபட்சம்","Maximum"), val: `₹${crop.maxPrice}/${crop.unit}`, color: "#1a7a1a" },
              ].map((r, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < 2 ? "1px solid #e8f0e0" : "none" }}>
                  <span style={{ fontSize: 13, color: "#6b8060" }}>{r.lbl}</span>
                  <span style={{ fontWeight: 700, color: r.color, fontSize: 15 }}>{r.val}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-title">🏪 {t("சந்தைகள்","Markets")}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {crop.markets.map((m, i) => (
                <span key={i} style={{ background: "#f0f8ea", border: "1px solid #d4e6c4", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "#2d7a1a", fontWeight: 600 }}>
                  📍 {m}
                </span>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-title">⚡ {t("விலை தாக்கும் காரணிகள்","Price Factors")}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {crop.factors.map((f, i) => (
                <span key={i} style={{ background: "#fdf6e3", border: "1px solid #f0dea8", borderRadius: 20, padding: "4px 12px", fontSize: 12, color: "#8a6a1a", fontWeight: 600 }}>
                  {f.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-title">📦 {t("சேமிப்பு & சீசன்","Storage & Season")}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: "#6b8060" }}>🕐 {t("சேமிப்பு காலம்","Storage Life")}</span>
                <span style={{ fontWeight: 700 }}>{crop.storageLife} {t("நாட்கள்","days")}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: "#6b8060" }}>📈 {t("உச்ச சீசன்","Peak Season")}</span>
                <span style={{ fontWeight: 700 }}>
                  {crop.seasonPeak.map(m => MONTH_SHORT_EN[m-1]).join(", ")}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: "#6b8060" }}>📉 {t("குறைவு சீசன்","Low Season")}</span>
                <span style={{ fontWeight: 700 }}>
                  {crop.seasonLow.map(m => MONTH_SHORT_EN[m-1]).join(", ")}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
