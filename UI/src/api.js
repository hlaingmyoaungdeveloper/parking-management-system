import axios from "axios";

const api = axios.create({ baseURL: "/api" });

const unwrap = (res) => {
  const body = res?.data;
  if (body && typeof body === "object" && "success" in body) {
    if (!body.success) {
      throw new Error(body.message || "Request failed");
    }
    return body.data;
  }
  return body;
};

export const getApiErrorMessage = (err, fallback = "Request failed") =>
  err?.response?.data?.message || err?.message || fallback;

export const getAll = async (params = {}) => unwrap(await api.get("/parking", { params })) || { content: [], totalElements: 0, totalPages: 0 };
export const getDashboardStats = async () => unwrap(await api.get("/parking/dashboard"));
export const getById = async (id) => unwrap(await api.get(`/parking/${id}`));
export const createEntry = async (payload) => unwrap(await api.post("/parking", payload));

export const exitByQr = async (qrCode) => unwrap(await api.put("/parking/exit", { qrCode }));
export const getQrImageUrl = (ticketId) => `/api/parking/qr/${ticketId}`;

export default api;
