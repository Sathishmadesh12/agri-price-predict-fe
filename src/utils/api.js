import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_URL || "https://agri-price-predict-be.vercel.app/api";
const api = axios.create({ baseURL:BASE_URL, timeout:12000 });

export const fetchDashboard    = () => api.get("/dashboard").then(r=>r.data);
export const fetchCrops        = (cat="all") => api.get(`/crops?category=${cat}`).then(r=>r.data);
export const fetchCropDetail   = (id, histDays=30, predDays=90, year) =>
  api.get(`/crops/${id}?historyDays=${histDays}&predictionDays=${predDays}&year=${year||new Date().getFullYear()}`).then(r=>r.data);
export const fetchIncome       = (cropId, areaCents, year) =>
  api.get(`/income?cropId=${cropId}&areaCents=${areaCents}&year=${year||new Date().getFullYear()}`).then(r=>r.data);
export const fetchCategories   = () => api.get("/categories").then(r=>r.data);
export const fetchMarkets      = () => api.get("/markets").then(r=>r.data);
