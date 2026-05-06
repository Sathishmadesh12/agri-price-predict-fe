import React, { useState } from "react";
import { fetchIncome } from "../utils/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CROPS_LIST = [
  { id:"tomato",name:"தக்காளி / Tomato" }, { id:"onion",name:"வெங்காயம் / Onion" },
  { id:"potato",name:"உருளைக்கிழங்கு / Potato" }, { id:"brinjal",name:"கத்திரிக்காய் / Brinjal" },
  { id:"garlic",name:"பூண்டு / Garlic" }, { id:"greenchilli",name:"பச்சை மிளகாய் / Green Chilli" },
  { id:"okra",name:"வெண்டைக்காய் / Okra" }, { id:"carrot",name:"கேரட் / Carrot" },
  { id:"beans",name:"பீன்ஸ் / Beans" }, { id:"cauliflower",name:"காலிஃப்ளவர் / Cauliflower" },
  { id:"drumstick",name:"முருங்கைக்காய் / Drumstick" }, { id:"coconut",name:"தேங்காய் / Coconut" },
  { id:"jasmine",name:"மல்லிகை / Jasmine" }, { id:"rose",name:"ரோஜா / Rose" },
  { id:"marigold",name:"செண்டு மல்லி / Marigold" }, { id:"crossandra",name:"கனகாம்பரம் / Crossandra" },
  { id:"paddy",name:"நெல் / Paddy" }, { id:"wheat",name:"கோதுமை / Wheat" },
  { id:"ragi",name:"ராகி / Ragi" }, { id:"maize",name:"மக்காச்சோளம் / Maize" },
  { id:"groundnut",name:"வேர்க்கடலை / Groundnut" }, { id:"blackgram",name:"உளுந்து / Black Gram" },
  { id:"redchilli",name:"சிவப்பு மிளகாய் / Red Chilli" }, { id:"turmeric",name:"மஞ்சள் / Turmeric" },
  { id:"banana",name:"வாழைப்பழம் / Banana" },
];

const MONTH_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_TA = ["ஜன","பிப்","மார்","ஏப்","மே","ஜூன்","ஜூலை","ஆக","செப்","அக்","நவ","டிச"];

export default function IncomeCalc({ lang }) {
  const [cropId, setCropId]     = useState("tomato");
  const [area, setArea]         = useState(10);
  const [year, setYear]         = useState(new Date().getFullYear());
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const t = (ta, en) => lang === "ta" ? ta : en;
  const MONTH = lang === "ta" ? MONTH_TA : MONTH_EN;

  const calculate = async () => {
    setLoading(true);
    try {
      const r = await fetchIncome(cropId, area, year);
      setData(r);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const chartData = data?.monthlyForecast?.map((m, i) => ({
    name: MONTH[i], revenue: Math.round(m.predictedPrice * (data.income?.yieldPerCentPerMonth || 1) * area),
    price: m.predictedPrice,
  }));

  return (
    <div>
      <div className="pg-header">
        <div className="pg-title">💰 {t("வருமான கணக்கீடு", "Income Calculator")}</div>
        <div className="pg-sub">{t("பயிர் & நிலம் தேர்ந்தெடுத்து வருமான கணிப்பு பெறுங்கள்", "Select crop & land to get income prediction")}</div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-title">⚙️ {t("உள்ளீடுகள்", "Parameters")}</div>
        <div className="income-form">
          <div className="form-field" style={{ minWidth: 220 }}>
            <label className="form-label">{t("பயிர் வகை", "Crop")}</label>
            <select className="form-select" value={cropId} onChange={e => setCropId(e.target.value)}>
              {CROPS_LIST.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">{t("நிலம் (சென்ட்)", "Area (Cents)")}</label>
            <input
              className="form-input" type="number" min={1} max={1000}
              value={area} onChange={e => setArea(Number(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label className="form-label">{t("வருடம்", "Year")}</label>
            <select className="form-select" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[new Date().getFullYear(), new Date().getFullYear()+1, new Date().getFullYear()+2].map(y =>
                <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          <button className="btn-primary" onClick={calculate} disabled={loading}>
            {loading ? "⏳ " + t("கணக்கிடுகிறோம்...", "Calculating...") : "🧮 " + t("கணக்கிடு", "Calculate")}
          </button>
        </div>
      </div>

      {data && (
        <>
          {/* Result Banner */}
          <div className="income-result">
            <div style={{ fontSize: 13, opacity: .8 }}>
              {CROPS_LIST.find(c => c.id === cropId)?.name} · {area} {t("சென்ட்", "Cents")} · {year}
            </div>
            <div className="income-main">
              ₹{(data.income?.estimatedAnnualRevenue || 0).toLocaleString("en-IN")}
            </div>
            <div className="income-sub">{t("மொத்த ஆண்டு வருமான கணிப்பு", "Estimated Annual Revenue")}</div>

            <div className="income-grid">
              {[
                { lbl: t("நிகர லாபம்","Net Profit"), val: `₹${((data.income?.estimatedAnnualRevenue||0)*0.65).toLocaleString("en-IN")}` },
                { lbl: t("1 ஏக்கர் வருமானம்","Per Acre"), val: `₹${((data.income?.estimatedAnnualRevenue||0)*(100/area)).toLocaleString("en-IN")}` },
                { lbl: t("சிறந்த விற்பனை","Best Sell"), val: data.bestSellMonths?.slice(0,2).map(m => MONTH_EN[m-1]).join(", ") || "—" },
                { lbl: t("விதைக்க","Best Sow"), val: data.bestSowMonths?.slice(0,2).map(m => MONTH_EN[m-1]).join(", ") || "—" },
              ].map((item, i) => (
                <div className="income-item" key={i}>
                  <div className="income-item-lbl">{item.lbl}</div>
                  <div className="income-item-val">{item.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Revenue Chart */}
          {chartData && (
            <div className="card" style={{ marginBottom: "1.2rem" }}>
              <div className="card-title">📅 {t("மாதவாரி வருமான கணிப்பு", "Monthly Revenue Forecast")} — {year}</div>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8f0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9aaa90" }} />
                    <YAxis tick={{ fontSize: 10, fill: "#9aaa90" }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={55} />
                    <Tooltip formatter={(v, n) => [`₹${v.toLocaleString("en-IN")}`, n === "revenue" ? t("வருமானம்","Revenue") : t("விலை","Price")]} />
                    <Bar dataKey="price" fill="#2d7a1a" radius={[4,4,0,0]} name={t("விலை","Price")} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="card">
            <div className="card-title">💡 {t("விவசாய குறிப்புகள்", "Farming Tips")}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 10 }}>
              {[
                { icon: "⭐", title: t("சிறந்த விற்பனை மாதங்கள்","Best Sell Months"),
                  val: data.bestSellMonths?.map(m => (lang==="ta" ? MONTH_TA : MONTH_EN)[m-1]).join(", ") || "—" },
                { icon: "🌱", title: t("விதைக்க சரியான நேரம்","Best Sow Months"),
                  val: data.bestSowMonths?.map(m => (lang==="ta" ? MONTH_TA : MONTH_EN)[m-1]).join(", ") || "—" },
                { icon: "📈", title: t("தேவை வளர்ச்சி","Demand Growth"),
                  val: data.income?.demandGrowth ? `+${data.income.demandGrowth}% ${t("ஆண்டு","yearly")}` : "+5% yearly" },
              ].map((tip, i) => (
                <div key={i} style={{ background: "#f9fbf6", borderRadius: 10, padding: "12px 14px", border: "1px solid #dde8d0" }}>
                  <div style={{ fontSize: 20, marginBottom: 5 }}>{tip.icon}</div>
                  <div style={{ fontSize: 11, color: "#7a9a70", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: ".06em" }}>{tip.title}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#1a2e14" }}>{tip.val}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!data && !loading && (
        <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🌾</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#3a4a34", marginBottom: 8 }}>
            {t("மேலே பயிர் & நிலம் தேர்ந்தெடுத்து கணக்கிடு அழுத்துங்கள்", "Select crop & land above, then click Calculate")}
          </div>
          <div style={{ fontSize: 13, color: "#7a9a70" }}>
            {t("12 மாத வருமான கணிப்பு கிடைக்கும்", "You'll get a 12-month income projection")}
          </div>
        </div>
      )}
    </div>
  );
}
