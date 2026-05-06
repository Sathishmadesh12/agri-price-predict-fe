import React, { useEffect, useState } from "react";
import { fetchCrops, fetchCategories } from "../utils/api";

const CAT_BG = {
  vegetable: "#e8f5e0", flower: "#fce8f3", grain: "#fdf5e0",
  leafy: "#e0f5ec", spice: "#fde8e0", fruit: "#fff0e0"
};

export default function CropList({ lang, onCropSelect }) {
  const [crops, setCrops]     = useState([]);
  const [cats, setCats]       = useState([]);
  const [cat, setCat]         = useState("all");
  const [search, setSearch]   = useState("");
  const [loading, setLoading] = useState(true);
  const t = (ta, en) => lang === "ta" ? ta : en;

  useEffect(() => { fetchCategories().then(r => setCats(r.categories)); }, []);
  useEffect(() => {
    setLoading(true);
    fetchCrops(cat).then(r => setCrops(r.crops)).catch(console.error).finally(() => setLoading(false));
  }, [cat]);

  const filtered = crops.filter(c => {
    const q = search.toLowerCase();
    return !q || c.name.includes(q) || c.nameEn.toLowerCase().includes(q);
  });

  const dirCls  = d => d === "up" ? "pill-up" : d === "down" ? "pill-dn" : "pill-st";
  const dirIcon = d => d === "up" ? "↑" : d === "down" ? "↓" : "→";
  const valCls  = d => d === "up" ? "up" : d === "down" ? "dn" : "st";

  return (
    <div>
      <div className="pg-header">
        <div className="pg-title">🌿 {t("அனைத்து பயிர்கள்", "All Crops")}</div>
        <div className="pg-sub">
          {t("38 பயிர்கள் · காய்கறி, பூ, தானியம், கீரை, மசாலா", "38 Crops · Vegetables, Flowers, Grains, Leafy, Spices")}
        </div>
      </div>

      <div className="search-wrap">
        <span className="search-ico">🔍</span>
        <input
          className="search-inp"
          placeholder={t("தேடு: தக்காளி, கோதுமை, Jasmine...", "Search: Tomato, Wheat, மல்லிகை...")}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="cat-filter">
        {cats.map(c => (
          <button
            key={c.id}
            className={`cat-btn${cat === c.id ? " act" : ""}`}
            onClick={() => setCat(c.id)}
          >
            {c.icon} {lang === "ta" ? c.name : c.nameEn}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading"><div className="spin" /><span>{t("ஏற்றுகிறோம்...", "Loading...")}</span></div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: "#7a9a70", marginBottom: 12, fontWeight: 600 }}>
            {filtered.length} {t("பயிர்கள்", "crops")}
          </div>
          <div className="crop-grid">
            {filtered.map(crop => (
              <div key={crop.id} className="ccard" onClick={() => onCropSelect(crop.id)}>
                <div className="ccard-hdr">
                  <div className="cicon" style={{ background: CAT_BG[crop.category] || "#f5f5f5" }}>
                    {crop.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="cname">{lang === "ta" ? crop.name : crop.nameEn}</div>
                    <div className="cname-en">{lang === "ta" ? crop.nameEn : crop.name}</div>
                  </div>
                  {crop.prediction7d && (
                    <span className={`pill ${dirCls(crop.prediction7d.direction)}`}>
                      {dirIcon(crop.prediction7d.direction)} {Math.abs(crop.prediction7d.change)}%
                    </span>
                  )}
                </div>

                <div className="cprice-row">
                  <div>
                    <span className="cprice">₹{crop.currentPrice}</span>
                    <span className="cunit">/{crop.unit}</span>
                  </div>
                  {crop.isLivePrice
                    ? <span className="clive">🟢 {t("நேரடி", "Live")}</span>
                    : <span style={{ fontSize: 10, color: "#9aaa90" }}>{t("கணிப்பு", "Estimated")}</span>
                  }
                </div>

                <div className="cpreds">
                  {crop.prediction7d && (
                    <div className="cpred">
                      <div className="cpred-lbl">{t("7 நாள்", "7-Day")}</div>
                      <div className={`cpred-val ${valCls(crop.prediction7d.direction)}`}>
                        ₹{crop.prediction7d.price}
                      </div>
                    </div>
                  )}
                  {crop.prediction30d && (
                    <div className="cpred">
                      <div className="cpred-lbl">{t("30 நாள்", "30-Day")}</div>
                      <div className={`cpred-val ${valCls(crop.prediction30d.direction)}`}>
                        ₹{crop.prediction30d.price}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
