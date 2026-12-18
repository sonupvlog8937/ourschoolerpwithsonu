import axios from "axios";
import { baseUrl } from "../../../../environment";

const config = (extra = {}) => {
  const token = localStorage.getItem("token");
  return { ...extra, headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

/** Normalises axios errors into { message, errors } so the UI can show row-level problems. */
const unwrap = async (promise, fallback) => {
  try {
    const res = await promise;
    return res.data;
  } catch (error) {
    const data = error.response?.data || {};
    const err = new Error(data.message || (error.code === "ERR_NETWORK" ? "Network error — check your connection" : fallback));
    err.status = error.response?.status;
    err.errors = Array.isArray(data.errors) ? data.errors : [];
    throw err;
  }
};

const api = {
  sheet: (params) => unwrap(axios.get(`${baseUrl}/exam/bulk-attendance/sheet`, config({ params })), "Unable to load attendance sheet"),
  save: (data) => unwrap(axios.post(`${baseUrl}/exam/bulk-attendance/save`, data, config()), "Unable to save attendance"),
  records: (params) => unwrap(axios.get(`${baseUrl}/exam/bulk-attendance/records`, config({ params })), "Unable to load saved sheets"),
  lock: (id, locked) => unwrap(axios.patch(`${baseUrl}/exam/bulk-attendance/${id}/lock`, { locked }, config()), "Unable to update lock"),
  removeSheet: (id) => unwrap(axios.delete(`${baseUrl}/exam/bulk-attendance/${id}`, config()), "Unable to delete sheet"),
  templates: () => unwrap(axios.get(`${baseUrl}/exam/working-days`, config()), "Unable to load templates"),
  saveTemplate: (data, id) => unwrap(
    id ? axios.put(`${baseUrl}/exam/working-days/${id}`, data, config()) : axios.post(`${baseUrl}/exam/working-days`, data, config()),
    "Unable to save template",
  ),
  removeTemplate: (id) => unwrap(axios.delete(`${baseUrl}/exam/working-days/${id}`, config()), "Unable to delete template"),
  calculate: (data) => unwrap(axios.post(`${baseUrl}/exam/working-days/calculate`, data, config()), "Unable to calculate working days"),
};

export default api;
