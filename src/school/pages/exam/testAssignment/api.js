import axios from "axios";
import { baseUrl } from "../../../../environment";

const authConfig = (extra = {}) => {
  const token = localStorage.getItem("token");
  return { ...extra, headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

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
  sources: (code = "") => unwrap(axios.get(`${baseUrl}/exam/test-assignments/sources`, authConfig({ params: code ? { code } : {} })), "Unable to load test sources"),
  list: (params = {}) => unwrap(axios.get(`${baseUrl}/exam/test-assignments`, authConfig({ params })), "Unable to load test assignments"),
  detail: (id) => unwrap(axios.get(`${baseUrl}/exam/test-assignments/${id}`, authConfig()), "Unable to load assignment details"),
  create: (data) => unwrap(axios.post(`${baseUrl}/exam/test-assignments`, data, authConfig()), "Unable to create test assignment"),
  update: (id, data) => unwrap(axios.put(`${baseUrl}/exam/test-assignments/${id}`, data, authConfig()), "Unable to update test assignment"),
  remove: (id) => unwrap(axios.delete(`${baseUrl}/exam/test-assignments/${id}`, authConfig()), "Unable to delete test assignment"),
  toggleStatus: (id, status) => unwrap(axios.patch(`${baseUrl}/exam/test-assignments/${id}/status`, { status }, authConfig()), "Unable to update status"),
  duplicate: (id, data = {}) => unwrap(axios.post(`${baseUrl}/exam/test-assignments/${id}/duplicate`, data, authConfig()), "Unable to duplicate assignment"),
  addStudents: (id, data) => unwrap(axios.post(`${baseUrl}/exam/test-assignments/${id}/students`, data, authConfig()), "Unable to add students"),
  removeStudent: (id, assigneeId) => unwrap(axios.delete(`${baseUrl}/exam/test-assignments/${id}/students/${assigneeId}`, authConfig()), "Unable to remove student"),
  updateStudent: (id, assigneeId, data) => unwrap(axios.patch(`${baseUrl}/exam/test-assignments/${id}/students/${assigneeId}`, data, authConfig()), "Unable to update student"),
  bulkUpdateStudents: (id, rows) => unwrap(axios.post(`${baseUrl}/exam/test-assignments/${id}/students/bulk-update`, { rows }, authConfig()), "Unable to bulk update students"),
  syncMarks: (id, data) => unwrap(axios.post(`${baseUrl}/exam/test-assignments/${id}/sync-marks`, data, authConfig()), "Unable to sync scores to Exam Marks"),
  classStudents: (params) => unwrap(axios.get(`${baseUrl}/exam/students`, authConfig({ params })), "Unable to load students"),
  // Public student test runner (no auth header needed)
  publicGet: (token) => unwrap(axios.get(`${baseUrl}/exam/public/test/${encodeURIComponent(token)}`), "Unable to load test"),
  publicStart: (token) => unwrap(axios.post(`${baseUrl}/exam/public/test/${encodeURIComponent(token)}/start`), "Unable to start test"),
  publicSubmit: (token, data) => unwrap(axios.post(`${baseUrl}/exam/public/test/${encodeURIComponent(token)}/submit`, data), "Unable to submit test"),
};

export default api;
