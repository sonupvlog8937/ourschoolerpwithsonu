import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => { const token = localStorage.getItem("token"); return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } }; };

export const fetchStudentFee = createAsyncThunk("studentFee/fetch", async (resource, { rejectWithValue }) => {
  try { return { resource, records: (await axios.get(`${baseUrl}/student-fee/${resource}`, config())).data.data || [] }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load fee records"); }
});
export const createStudentFee = createAsyncThunk("studentFee/create", async ({ resource, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.post(`${baseUrl}/student-fee/${resource}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save fee record"); }
});
export const updateStudentFee = createAsyncThunk("studentFee/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try { return { resource, record: (await axios.put(`${baseUrl}/student-fee/${resource}/${id}`, data, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update fee record"); }
});
export const deleteStudentFee = createAsyncThunk("studentFee/delete", async ({ resource, id }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/student-fee/${resource}/${id}`, config()); return { resource, id }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove fee record"); }
});
export const fetchStudentFeeSummary = createAsyncThunk("studentFee/summary", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-fee/summary`, config())).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load fee summary"); }
});
export const fetchStudentFeeOptions = createAsyncThunk("studentFee/options", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/student-fee/options`, config())).data.data || {}; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load fee options"); }
});
export const fetchClassFeeSchedule = createAsyncThunk(
  "studentFee/fetchClassSchedule",
  async ({ session, classId, section = "" }, { rejectWithValue }) => {
    try {
      const params = { session, classId };
      if (section) params.section = section;
      const res = await axios.get(`${baseUrl}/student-fee/class-schedule`, { ...config(), params });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load class-wise fee schedule");
    }
  }
);
export const saveClassFeeSchedule = createAsyncThunk(
  "studentFee/saveClassSchedule",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/student-fee/class-schedule`, payload, config());
      return { data: res.data.data, message: res.data.message || "Fee schedule saved successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save class-wise fee schedule");
    }
  }
);
export const copyClassFeeSchedule = createAsyncThunk(
  "studentFee/copyClassSchedule",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/class-schedule/copy`, payload, config());
      return { data: res.data.data, message: res.data.message || "Fee schedule copied successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to copy class-wise fee schedule");
    }
  }
);
export const fetchClassScheduleOverview = createAsyncThunk(
  "studentFee/fetchClassScheduleOverview",
  async (session, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/class-schedule/overview`, { ...config(), params: { session } });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load all-classes overview");
    }
  }
);
export const clearClassScheduleOnServer = createAsyncThunk(
  "studentFee/clearClassScheduleOnServer",
  async ({ session, classId, section = "" }, { rejectWithValue }) => {
    try {
      const params = { session, classId };
      if (section) params.section = section;
      const res = await axios.delete(`${baseUrl}/student-fee/class-schedule`, { ...config(), params });
      return { data: res.data.data, message: res.data.message || "Fee schedule cleared" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to clear class-wise fee schedule");
    }
  }
);
export const fetchFeeTermsBySession = createAsyncThunk(
  "studentFee/fetchFeeTermsBySession",
  async ({ session = "" } = {}, { rejectWithValue }) => {
    try {
      const params = session ? { session } : {};
      const res = await axios.get(`${baseUrl}/student-fee/fee-terms`, { ...config(), params });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load fee terms");
    }
  }
);
export const generateSessionFeeTerms = createAsyncThunk(
  "studentFee/generateSessionFeeTerms",
  async ({ session, dueDay = 10 }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-terms/generate-session`, { session, dueDay }, config());
      return { data: res.data.data, message: res.data.message || "Fee terms generated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to generate session fee terms");
    }
  }
);
export const toggleFeeTermStatus = createAsyncThunk(
  "studentFee/toggleFeeTermStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`${baseUrl}/student-fee/fee-terms/${id}/status`, { status }, config());
      return { term: res.data.data, message: res.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update term status");
    }
  }
);
export const assignTermLateFee = createAsyncThunk(
  "studentFee/assignTermLateFee",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-terms/${id}/assign-late-fee`, payload, config());
      return { term: res.data.data?.term, message: res.data.message || "Late fee assigned" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign late fee");
    }
  }
);
export const removeTermLateFee = createAsyncThunk(
  "studentFee/removeTermLateFee",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-terms/${id}/remove-late-fee`, {}, config());
      return { term: res.data.data?.term, message: res.data.message || "Late fee removed" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove late fee");
    }
  }
);
export const purgeTermTransportFee = createAsyncThunk(
  "studentFee/purgeTermTransportFee",
  async ({ id, classIds = [] }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-terms/${id}/purge-transport-fee`, { classIds }, config());
      return { term: res.data.data?.term, message: res.data.message || "Transport fee purged" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to purge transport fee");
    }
  }
);
export const fetchFeeTypesList = createAsyncThunk(
  "studentFee/fetchFeeTypesList",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/fee-types`, config());
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load fee types");
    }
  }
);
export const toggleFeeTypeStatus = createAsyncThunk(
  "studentFee/toggleFeeTypeStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`${baseUrl}/student-fee/fee-types/${id}/status`, { status }, config());
      return { feeType: res.data.data, message: res.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update fee type status");
    }
  }
);
export const fetchRebateRulesMeta = createAsyncThunk(
  "studentFee/fetchRebateRulesMeta",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/rebate-rules-meta`, config());
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load fee rebate rules");
    }
  }
);
export const toggleRebateRuleStatus = createAsyncThunk(
  "studentFee/toggleRebateRuleStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`${baseUrl}/student-fee/rebate-rules/${id}/status`, { status }, config());
      return { rule: res.data.data, message: res.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update rebate rule status");
    }
  }
);
export const fetchFeeGroupsList = createAsyncThunk(
  "studentFee/fetchFeeGroupsList",
  async ({ session = "", classId = "", search = "", requireClass = true } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (session) params.session = session;
      if (classId) params.classId = classId;
      if (search) params.search = search;
      if (requireClass) params.requireClass = "true";
      const res = await axios.get(`${baseUrl}/student-fee/fee-groups`, { ...config(), params });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load fee groups");
    }
  }
);
export const createSingleFeeGroup = createAsyncThunk(
  "studentFee/createSingleFeeGroup",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups`, payload, config());
      return { group: res.data.data, message: res.data.message || "Fee group created" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to create fee group");
    }
  }
);
export const createMultiFeeGroupsThunk = createAsyncThunk(
  "studentFee/createMultiFeeGroups",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups/multi`, payload, config());
      return { data: res.data.data, message: res.data.message || "Multi fee groups saved" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to create multi fee groups");
    }
  }
);
export const updateSingleFeeGroup = createAsyncThunk(
  "studentFee/updateSingleFeeGroup",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/student-fee/fee-groups/${id}`, data, config());
      return { group: res.data.data, message: res.data.message || "Fee group updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update fee group");
    }
  }
);
export const deleteSingleFeeGroup = createAsyncThunk(
  "studentFee/deleteSingleFeeGroup",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.delete(`${baseUrl}/student-fee/fee-groups/${id}`, config());
      return { id, message: res.data.message || "Fee group removed" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove fee group");
    }
  }
);
export const toggleFeeGroupStatusThunk = createAsyncThunk(
  "studentFee/toggleFeeGroupStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`${baseUrl}/student-fee/fee-groups/${id}/status`, { status }, config());
      return { group: res.data.data, message: res.data.message || "Status updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update fee group status");
    }
  }
);
export const assignFeeGroupThunk = createAsyncThunk(
  "studentFee/assignFeeGroup",
  async ({ id, reassign = false }, { rejectWithValue }) => {
    try {
      const url = `${baseUrl}/student-fee/fee-groups/${id}/${reassign ? "reassign" : "assign"}`;
      const res = await axios.post(url, { reassign }, config());
      return { group: res.data.data?.group, message: res.data.message || "Fee group assigned" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign fee group");
    }
  }
);
export const purgeFeeGroupAssignThunk = createAsyncThunk(
  "studentFee/purgeFeeGroupAssign",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups/${id}/purge-assign`, {}, config());
      return { group: res.data.data?.group, message: res.data.message || "Assigned dues purged" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to purge assigned dues");
    }
  }
);
export const purgeFeeGroupTransportThunk = createAsyncThunk(
  "studentFee/purgeFeeGroupTransport",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups/${id}/purge-transport-fee`, {}, config());
      return { group: res.data.data?.group, message: res.data.message || "Transport fee purged" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to purge transport fee");
    }
  }
);
export const assignFeeGroupLateFeeThunk = createAsyncThunk(
  "studentFee/assignFeeGroupLateFee",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups/${id}/assign-late-fee`, payload, config());
      return { group: res.data.data?.group, message: res.data.message || "Late fee assigned" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign late fee");
    }
  }
);
export const removeFeeGroupLateFeeThunk = createAsyncThunk(
  "studentFee/removeFeeGroupLateFee",
  async (id, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/fee-groups/${id}/remove-late-fee`, {}, config());
      return { group: res.data.data?.group, message: res.data.message || "Late fee removed" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove late fee");
    }
  }
);
export const searchMultiGroupAssignThunk = createAsyncThunk(
  "studentFee/searchMultiGroupAssign",
  async ({ session = "", classId = "", sections = [] } = {}, { rejectWithValue }) => {
    try {
      const params = {};
      if (session) params.session = session;
      if (classId) params.classId = classId;
      if (Array.isArray(sections) && sections.length) params.sections = sections.join(",");
      const res = await axios.get(`${baseUrl}/student-fee/multi-group-assign/search`, { ...config(), params });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to search students and fee groups");
    }
  }
);
export const bulkAssignMultiGroupsThunk = createAsyncThunk(
  "studentFee/bulkAssignMultiGroups",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/multi-group-assign/assign`, payload, config());
      return { data: res.data.data, message: res.data.message || "Fee groups assigned successfully" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to assign fee groups");
    }
  }
);
export const searchStudentDuesListThunk = createAsyncThunk(
  "studentFee/searchStudentDuesList",
  async (params = {}, { rejectWithValue }) => {
    try {
      const cleanParams = {};
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") {
          cleanParams[k] = String(v).trim();
        }
      });
      const res = await axios.get(`${baseUrl}/student-fee/back-dues/search`, { ...config(), params: cleanParams });
      return res.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load student dues list");
    }
  }
);
export const upsertStudentBackDueThunk = createAsyncThunk(
  "studentFee/upsertStudentBackDue",
  async ({ studentId, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/student-fee/back-dues/student/${studentId}`, payload, config());
      return { data: res.data.data, message: res.data.message || "Back dues updated" };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update student back dues");
    }
  }
);

const computeFeeGroupCounts = (list = []) => ({
  total: list.length,
  active: list.filter((g) => g.status !== "Inactive").length,
  inactive: list.filter((g) => g.status === "Inactive").length,
  assigned: list.filter((g) => (g.assignedCount || 0) > 0).length,
});

const computeRebateRuleCounts = (list = []) => ({
  total: list.length,
  active: list.filter((r) => r.status !== "Inactive").length,
  inactive: list.filter((r) => r.status === "Inactive").length,
  percentage: list.filter((r) => r.rebateType === "Percentage").length,
  fixed: list.filter((r) => r.rebateType === "Fixed Amount").length,
});

const computeTermCounts = (list = []) => ({
  total: list.length,
  active: list.filter((t) => t.status !== "Inactive").length,
  inactive: list.filter((t) => t.status === "Inactive").length,
  lateFeeAssigned: list.filter((t) => t.lateFee?.enabled).length,
});

const computeFeeTypeCounts = (list = []) => ({
  total: list.length,
  active: list.filter((t) => t.status !== "Inactive").length,
  inactive: list.filter((t) => t.status === "Inactive").length,
  system: list.filter((t) => t.isSystem).length,
  custom: list.filter((t) => !t.isSystem).length,
});

const upsert = (list, record) => {
  const index = list.findIndex((item) => item._id === record._id);
  if (index >= 0) { list[index] = record; return [...list]; }
  return [record, ...list];
};

export const searchPaymentStudentsThunk = createAsyncThunk(
  "studentFee/searchPaymentStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/payment/search-students?${qs.toString()}`, config());
      return res.data?.data || { students: [], totalCount: 0 };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to search students"); }
  }
);

export const fetchStudentPaymentDashboardThunk = createAsyncThunk(
  "studentFee/fetchStudentPaymentDashboard",
  async ({ studentId, session = "" }, { rejectWithValue }) => {
    try {
      const qs = session ? `?session=${encodeURIComponent(session)}` : "";
      const res = await axios.get(`${baseUrl}/student-fee/payment/student/${studentId}${qs}`, config());
      return res.data?.data || null;
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load payment dashboard"); }
  }
);

export const assignStudentFeeGroupPaymentThunk = createAsyncThunk(
  "studentFee/assignStudentFeeGroupPayment",
  async ({ studentId, session, groupIds }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/payment/student/${studentId}/assign-group`, { session, groupIds }, config());
      return { data: res.data?.data, message: res.data?.message || "Fee group assigned" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to assign fee group"); }
  }
);

export const collectStudentFeePaymentThunk = createAsyncThunk(
  "studentFee/collectStudentFeePayment",
  async ({ studentId, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/payment/student/${studentId}/collect`, payload, config());
      return { receipt: res.data?.data, message: res.data?.message || "Payment collected" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to collect payment"); }
  }
);

export const updateStudentFeeReceiptThunk = createAsyncThunk(
  "studentFee/updateStudentFeeReceipt",
  async ({ receiptId, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/student-fee/payment/receipt/${receiptId}`, payload, config());
      return { receipt: res.data?.data, message: res.data?.message || "Receipt updated" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to update receipt"); }
  }
);

export const deleteStudentFeeReceiptThunk = createAsyncThunk(
  "studentFee/deleteStudentFeeReceipt",
  async (receiptId, { rejectWithValue }) => {
    try {
      const res = await axios.delete(`${baseUrl}/student-fee/payment/receipt/${receiptId}`, config());
      return { id: receiptId, message: res.data?.message || "Receipt deleted" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to delete receipt"); }
  }
);

export const removeStudentFeeDetailThunk = createAsyncThunk(
  "studentFee/removeStudentFeeDetail",
  async (feeCollectionId, { rejectWithValue }) => {
    try {
      const res = await axios.delete(`${baseUrl}/student-fee/payment/fee-detail/${feeCollectionId}`, config());
      return { id: feeCollectionId, message: res.data?.message || "Fee detail removed" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to remove fee detail"); }
  }
);

export const setFeeDetailDueDateThunk = createAsyncThunk(
  "studentFee/setFeeDetailDueDate",
  async ({ feeCollectionId, dueDate }, { rejectWithValue }) => {
    try {
      const res = await axios.patch(`${baseUrl}/student-fee/payment/fee-detail/${feeCollectionId}/due-date`, { dueDate }, config());
      return { data: res.data?.data, message: res.data?.message || "Due date updated" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to set due date"); }
  }
);

export const purgeStudentFeeHeadThunk = createAsyncThunk(
  "studentFee/purgeStudentFeeHead",
  async ({ studentId, headType, session }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/payment/student/${studentId}/purge-head`, { headType, session }, config());
      return { data: res.data?.data, message: res.data?.message || `${headType} purged` };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to purge fee head"); }
  }
);

export const purgeAllStudentFeeGroupsThunk = createAsyncThunk(
  "studentFee/purgeAllStudentFeeGroups",
  async ({ studentId, session }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/payment/student/${studentId}/purge-all-groups`, { session }, config());
      return { data: res.data?.data, message: res.data?.message || "All unpaid fee groups purged" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to purge fee groups"); }
  }
);

export const createStudentFeeAdjustmentThunk = createAsyncThunk(
  "studentFee/createStudentFeeAdjustment",
  async ({ studentId, payload }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/payment/student/${studentId}/adjustment`, payload, config());
      return { data: res.data?.data, message: res.data?.message || "Fee adjustment applied" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to apply fee adjustment"); }
  }
);

export const deleteStudentFeeAdjustmentThunk = createAsyncThunk(
  "studentFee/deleteStudentFeeAdjustment",
  async (adjustmentId, { rejectWithValue }) => {
    try {
      const res = await axios.delete(`${baseUrl}/student-fee/payment/adjustment/${adjustmentId}`, config());
      return { id: adjustmentId, message: res.data?.message || "Fee adjustment removed" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to remove fee adjustment"); }
  }
);

export const fetchStudentInventoryBalanceThunk = createAsyncThunk(
  "studentFee/fetchStudentInventoryBalance",
  async (studentId, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/payment/student/${studentId}/inventory-balance`, config());
      return res.data?.data || null;
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load inventory balance"); }
  }
);

export const fetchAdjustmentApprovalDashboardThunk = createAsyncThunk(
  "studentFee/fetchAdjustmentApprovalDashboard",
  async ({ status = "Pending", session = "" } = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      if (status) qs.set("status", status);
      if (session) qs.set("session", session);
      const res = await axios.get(`${baseUrl}/student-fee/adjustment-approvals/dashboard?${qs.toString()}`, config());
      return res.data?.data || null;
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load adjustment approval dashboard"); }
  }
);

export const saveAdjustmentApprovalSettingsThunk = createAsyncThunk(
  "studentFee/saveAdjustmentApprovalSettings",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${baseUrl}/student-fee/adjustment-approvals/settings`, payload, config());
      return { settings: res.data?.data, message: res.data?.message || "Settings saved" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to save approval settings"); }
  }
);

export const approveFeeAdjustmentThunk = createAsyncThunk(
  "studentFee/approveFeeAdjustment",
  async ({ id, reviewNote = "" }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/adjustment-approvals/${id}/approve`, { reviewNote }, config());
      return { data: res.data?.data, message: res.data?.message || "Fee adjustment approved" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to approve fee adjustment"); }
  }
);

export const rejectFeeAdjustmentThunk = createAsyncThunk(
  "studentFee/rejectFeeAdjustment",
  async ({ id, reviewNote = "" }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/adjustment-approvals/${id}/reject`, { reviewNote }, config());
      return { data: res.data?.data, message: res.data?.message || "Fee adjustment rejected" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to reject fee adjustment"); }
  }
);

export const searchFeeReminderStudentsThunk = createAsyncThunk(
  "studentFee/searchFeeReminderStudents",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/reminder/search?${qs.toString()}`, config());
      return res.data?.data || { students: [], summary: {}, meta: {} };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to search fee reminder students"); }
  }
);

export const sendFeeRemindersThunk = createAsyncThunk(
  "studentFee/sendFeeReminders",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/reminder/send`, payload, config());
      return { record: res.data?.data, message: res.data?.message || "Fee reminder sent" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to send fee reminder"); }
  }
);

export const fetchFeeReminderHistoryThunk = createAsyncThunk(
  "studentFee/fetchFeeReminderHistory",
  async (session = "", { rejectWithValue }) => {
    try {
      const qs = session ? `?session=${encodeURIComponent(session)}` : "";
      const res = await axios.get(`${baseUrl}/student-fee/reminder/history${qs}`, config());
      return res.data?.data || [];
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load reminder history"); }
  }
);

export const searchFeeDemandNoticeThunk = createAsyncThunk(
  "studentFee/searchFeeDemandNotice",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/demand-notice/search?${qs.toString()}`, config());
      return res.data?.data || { students: [], feeTypeColumns: [], summary: {}, school: null };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to search fee demand notices"); }
  }
);

export const logPrintedDemandNoticesThunk = createAsyncThunk(
  "studentFee/logPrintedDemandNotices",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/demand-notice/log`, payload, config());
      return { data: res.data?.data, message: res.data?.message || "Demand notices generated" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to log demand notice"); }
  }
);

export const searchFeeDemandTermwiseThunk = createAsyncThunk(
  "studentFee/searchFeeDemandTermwise",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/demand-notice-termwise/search?${qs.toString()}`, config());
      return res.data?.data || { students: [], termColumns: [], summary: {}, school: null };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to search termwise demand notices"); }
  }
);

export const logPrintedDemandTermwiseThunk = createAsyncThunk(
  "studentFee/logPrintedDemandTermwise",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/demand-notice-termwise/log`, payload, config());
      return { data: res.data?.data, message: res.data?.message || "Termwise demand notices generated" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to log termwise demand notice"); }
  }
);

export const previewPromoteFeeStructureThunk = createAsyncThunk(
  "studentFee/previewPromoteFeeStructure",
  async ({ fromSession, toSession }, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams({ fromSession, toSession }).toString();
      const res = await axios.get(`${baseUrl}/student-fee/promote-structure/preview?${qs}`, config());
      return res.data?.data || null;
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to preview fee structure promotion"); }
  }
);

export const executePromoteFeeStructureThunk = createAsyncThunk(
  "studentFee/executePromoteFeeStructure",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/promote-structure/execute`, payload, config());
      return { data: res.data?.data, message: res.data?.message || "Fee structure promoted" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to promote fee structure"); }
  }
);

export const fetchPromoteFeeStructureHistoryThunk = createAsyncThunk(
  "studentFee/fetchPromoteFeeStructureHistory",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/promote-structure/history`, config());
      return res.data?.data || [];
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load promotion history"); }
  }
);

export const previewPromoteBackDuesThunk = createAsyncThunk(
  "studentFee/previewPromoteBackDues",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/promote-back-dues/preview?${qs.toString()}`, config());
      return res.data?.data || { students: [], summary: {} };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to preview back dues"); }
  }
);

export const executePromoteBackDuesThunk = createAsyncThunk(
  "studentFee/executePromoteBackDues",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${baseUrl}/student-fee/promote-back-dues/execute`, payload, config());
      return { data: res.data?.data, message: res.data?.message || "Back dues promoted" };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to promote back dues"); }
  }
);

export const fetchPromoteBackDuesHistoryThunk = createAsyncThunk(
  "studentFee/fetchPromoteBackDuesHistory",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${baseUrl}/student-fee/promote-back-dues/history`, config());
      return res.data?.data || [];
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load promoted back dues history"); }
  }
);

export const searchStudentDuesReportThunk = createAsyncThunk(
  "studentFee/searchStudentDuesReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/student-dues/search?${qs.toString()}`, config());
      return res.data?.data || { students: [], summary: {}, tabCounts: {}, classBreakdown: [], meta: {} };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to load student dues"); }
  }
);

export const searchFeePaymentReceiptsThunk = createAsyncThunk(
  "studentFee/searchFeePaymentReceipts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== "") qs.set(k, String(v).trim());
      });
      const res = await axios.get(`${baseUrl}/student-fee/payment/search-receipts?${qs.toString()}`, config());
      return res.data?.data || { receipts: [], summary: {}, modeBreakdown: [], collectors: [], school: null };
    } catch (e) { return rejectWithValue(e.response?.data?.message || "Unable to search fee payments"); }
  }
);

const slice = createSlice({
  name: "studentFee",
  initialState: {
    byResource: {},
    loading: {},
    saving: false,
    error: null,
    success: null,
    summary: {},
    options: null,
    optionsLoading: false,
    classSchedule: null,
    classScheduleLoading: false,
    classScheduleSaving: false,
    classScheduleOverview: null,
    classScheduleOverviewLoading: false,
    feeTerms: [],
    feeTermCounts: { total: 0, active: 0, inactive: 0, lateFeeAssigned: 0 },
    feeTermsLoading: false,
    feeTermActionLoading: false,
    feeTypesList: [],
    feeTypeCounts: { total: 0, active: 0, inactive: 0, system: 0, custom: 0 },
    feeTypesLoading: false,
    rebateRulesList: [],
    rebateRuleCounts: { total: 0, active: 0, inactive: 0, percentage: 0, fixed: 0 },
    rebateMeta: { feeHeads: [], criteriaTypes: ["Student Type", "Gender"], criteriaOptions: {} },
    rebateRulesLoading: false,
    feeGroupsList: [],
    feeGroupCounts: { total: 0, active: 0, inactive: 0, assigned: 0 },
    feeGroupClassCounts: {},
    feeGroupMeta: { classes: [], feeTerms: [], feeTypes: [] },
    feeGroupsLoading: false,
    feeGroupActionLoading: false,
    multiAssignData: null,
    multiAssignLoading: false,
    multiAssignSaving: false,
    studentDuesList: [],
    studentDuesSummary: { totalStudents: 0, studentsWithBackDues: 0, totalBackDues: 0, totalPaid: 0, totalBalance: 0 },
    studentDuesLoading: false,
    studentDuesSaving: false,
    paymentSearchResults: [],
    paymentSearchLoading: false,
    paymentDashboard: null,
    paymentDashboardLoading: false,
    paymentActionSaving: false,
    inventoryBalanceData: null,
    inventoryBalanceLoading: false,
    adjustmentApprovalData: null,
    adjustmentApprovalLoading: false,
    adjustmentApprovalSaving: false,
    feeReminderList: [],
    feeReminderSummary: {
      totalStudents: 0,
      studentsWithDue: 0,
      totalFee: 0,
      totalAdjustment: 0,
      totalEffective: 0,
      totalPaid: 0,
      totalBalance: 0,
    },
    feeReminderMeta: { feeTypes: [], feeTerms: [] },
    feeReminderLoading: false,
    feeReminderSending: false,
    feeReminderHistory: [],
    feeReminderHistoryLoading: false,
    demandNoticeData: {
      school: null,
      feeTypeColumns: [],
      students: [],
      summary: { totalStudents: 0, studentsWithDue: 0, totalFee: 0, totalAdjustment: 0, totalPaid: 0, totalBalance: 0 },
    },
    demandNoticeLoading: false,
    demandTermwiseData: {
      school: null,
      termColumns: [],
      students: [],
      summary: { totalStudents: 0, studentsWithDue: 0, totalFee: 0, totalAdjustment: 0, totalPaid: 0, totalBalance: 0 },
    },
    demandTermwiseLoading: false,
    promoteStructurePreview: null,
    promoteStructurePreviewLoading: false,
    promoteStructureRunning: false,
    promoteStructureHistory: [],
    promoteStructureHistoryLoading: false,
    promoteBackDuesPreview: { students: [], summary: { totalStudents: 0, eligibleStudents: 0, totalPendingBalance: 0, alreadyPromotedCount: 0 } },
    promoteBackDuesPreviewLoading: false,
    promoteBackDuesRunning: false,
    promoteBackDuesHistory: [],
    promoteBackDuesHistoryLoading: false,
    studentDuesReport: {
      school: null,
      students: [],
      summary: {
        totalStudents: 0,
        defaulterCount: 0,
        overdueStudentsCount: 0,
        totalFee: 0,
        totalDiscount: 0,
        totalFine: 0,
        totalPaid: 0,
        totalBalance: 0,
        totalOverdue: 0,
      },
      tabCounts: { ALL_DUES: 0, OVERDUE: 0, PARTIAL: 0, UNPAID: 0, CLEARED: 0, ALL: 0 },
      classBreakdown: [],
      meta: { feeGroups: [], feeTerms: [] },
    },
    studentDuesReportLoading: false,
    paymentReceiptsReport: {
      school: null,
      receipts: [],
      summary: {
        totalReceipts: 0,
        uniqueStudentsCount: 0,
        totalCollected: 0,
        totalDiscount: 0,
        totalFine: 0,
        avgReceiptAmount: 0,
        todayCollected: 0,
        todayReceiptsCount: 0,
      },
      modeBreakdown: [],
      collectors: [],
    },
    paymentReceiptsLoading: false,
  },
  reducers: {
    clearStudentFeeNotice: (state) => { state.error = null; state.success = null; },
    clearClassFeeSchedule: (state) => { state.classSchedule = null; },
    clearMultiAssignData: (state) => { state.multiAssignData = null; },
    clearStudentDuesList: (state) => {
      state.studentDuesList = [];
      state.studentDuesSummary = { totalStudents: 0, studentsWithBackDues: 0, totalBackDues: 0, totalPaid: 0, totalBalance: 0 };
    },
    clearPaymentDashboard: (state) => {
      state.paymentDashboard = null;
      state.inventoryBalanceData = null;
    },
    clearPaymentSearchResults: (state) => {
      state.paymentSearchResults = [];
    },
    clearFeeReminderList: (state) => {
      state.feeReminderList = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentFee.pending, (state, action) => { state.loading[action.meta.arg] = true; state.error = null; })
      .addCase(fetchStudentFee.fulfilled, (state, action) => { state.loading[action.payload.resource] = false; state.byResource[action.payload.resource] = action.payload.records; })
      .addCase(fetchStudentFee.rejected, (state, action) => { state.loading[action.meta.arg] = false; state.error = action.payload; })
      .addCase(createStudentFee.pending, (state) => { state.saving = true; })
      .addCase(createStudentFee.fulfilled, (state, action) => {
        state.saving = false;
        state.byResource[action.payload.resource] = upsert(state.byResource[action.payload.resource] || [], action.payload.record);
        if (action.payload.resource === "term" && action.payload.record) {
          state.feeTerms = [...state.feeTerms, action.payload.record].sort((a, b) => (a.order || 0) - (b.order || 0));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        if (action.payload.resource === "type" && action.payload.record) {
          state.feeTypesList = [...state.feeTypesList, { ...action.payload.record, isSystem: false, scheduleCount: 0 }];
          state.feeTypeCounts = computeFeeTypeCounts(state.feeTypesList);
        }
        if (action.payload.resource === "rebate-rules" && action.payload.record) {
          state.rebateRulesList = [...state.rebateRulesList, action.payload.record];
          state.rebateRuleCounts = computeRebateRuleCounts(state.rebateRulesList);
        }
        state.success = "Saved successfully";
      })
      .addCase(createStudentFee.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(updateStudentFee.pending, (state) => { state.saving = true; })
      .addCase(updateStudentFee.fulfilled, (state, action) => {
        state.saving = false;
        state.byResource[action.payload.resource] = upsert(state.byResource[action.payload.resource] || [], action.payload.record);
        if (action.payload.resource === "term" && action.payload.record) {
          state.feeTerms = state.feeTerms.map((t) => (t._id === action.payload.record._id ? action.payload.record : t));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        if (action.payload.resource === "type" && action.payload.record) {
          state.feeTypesList = state.feeTypesList.map((t) =>
            t._id === action.payload.record._id ? { ...t, ...action.payload.record } : t
          );
          state.feeTypeCounts = computeFeeTypeCounts(state.feeTypesList);
        }
        if (action.payload.resource === "rebate-rules" && action.payload.record) {
          state.rebateRulesList = state.rebateRulesList.map((r) =>
            r._id === action.payload.record._id ? { ...r, ...action.payload.record } : r
          );
          state.rebateRuleCounts = computeRebateRuleCounts(state.rebateRulesList);
        }
        state.success = "Updated successfully";
      })
      .addCase(updateStudentFee.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(deleteStudentFee.fulfilled, (state, action) => {
        state.byResource[action.payload.resource] = (state.byResource[action.payload.resource] || []).filter((record) => record._id !== action.payload.id);
        if (action.payload.resource === "term") {
          state.feeTerms = state.feeTerms.filter((t) => t._id !== action.payload.id);
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        if (action.payload.resource === "type") {
          state.feeTypesList = state.feeTypesList.filter((t) => t._id !== action.payload.id);
          state.feeTypeCounts = computeFeeTypeCounts(state.feeTypesList);
        }
        if (action.payload.resource === "rebate-rules") {
          state.rebateRulesList = state.rebateRulesList.filter((r) => r._id !== action.payload.id);
          state.rebateRuleCounts = computeRebateRuleCounts(state.rebateRulesList);
        }
        state.success = "Removed successfully";
      })
      .addCase(deleteStudentFee.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchStudentFeeSummary.fulfilled, (state, action) => { state.summary = action.payload; })
      .addCase(fetchStudentFeeOptions.pending, (state) => { state.optionsLoading = true; })
      .addCase(fetchStudentFeeOptions.fulfilled, (state, action) => { state.optionsLoading = false; state.options = action.payload; })
      .addCase(fetchStudentFeeOptions.rejected, (state) => { state.optionsLoading = false; })
      .addCase(fetchClassFeeSchedule.pending, (state) => { state.classScheduleLoading = true; state.error = null; })
      .addCase(fetchClassFeeSchedule.fulfilled, (state, action) => { state.classScheduleLoading = false; state.classSchedule = action.payload; })
      .addCase(fetchClassFeeSchedule.rejected, (state, action) => { state.classScheduleLoading = false; state.error = action.payload; })
      .addCase(saveClassFeeSchedule.pending, (state) => { state.classScheduleSaving = true; state.error = null; })
      .addCase(saveClassFeeSchedule.fulfilled, (state, action) => {
        state.classScheduleSaving = false;
        state.classSchedule = action.payload.data;
        state.success = action.payload.message;
        if (state.options && action.payload.data?.session && action.payload.data?.classId) {
          const cov = { ...(state.options.scheduleCoverage || {}) };
          const sessCov = { ...(cov[action.payload.data.session] || {}) };
          sessCov[action.payload.data.classId] = action.payload.data.rows?.length || 0;
          cov[action.payload.data.session] = sessCov;
          state.options = { ...state.options, scheduleCoverage: cov };
        }
      })
      .addCase(saveClassFeeSchedule.rejected, (state, action) => { state.classScheduleSaving = false; state.error = action.payload; })
      .addCase(copyClassFeeSchedule.pending, (state) => { state.classScheduleSaving = true; state.error = null; })
      .addCase(copyClassFeeSchedule.fulfilled, (state, action) => {
        state.classScheduleSaving = false;
        state.classSchedule = action.payload.data;
        state.success = action.payload.message;
        if (state.options && action.payload.data?.session && action.payload.data?.classId) {
          const cov = { ...(state.options.scheduleCoverage || {}) };
          const sessCov = { ...(cov[action.payload.data.session] || {}) };
          sessCov[action.payload.data.classId] = action.payload.data.rows?.length || 0;
          cov[action.payload.data.session] = sessCov;
          state.options = { ...state.options, scheduleCoverage: cov };
        }
      })
      .addCase(copyClassFeeSchedule.rejected, (state, action) => { state.classScheduleSaving = false; state.error = action.payload; })
      .addCase(fetchClassScheduleOverview.pending, (state) => { state.classScheduleOverviewLoading = true; state.error = null; })
      .addCase(fetchClassScheduleOverview.fulfilled, (state, action) => { state.classScheduleOverviewLoading = false; state.classScheduleOverview = action.payload; })
      .addCase(fetchClassScheduleOverview.rejected, (state, action) => { state.classScheduleOverviewLoading = false; state.error = action.payload; })
      .addCase(clearClassScheduleOnServer.pending, (state) => { state.classScheduleSaving = true; state.error = null; })
      .addCase(clearClassScheduleOnServer.fulfilled, (state, action) => {
        state.classScheduleSaving = false;
        state.classSchedule = action.payload.data;
        state.success = action.payload.message;
        if (state.options && action.payload.data?.session && action.payload.data?.classId) {
          const cov = { ...(state.options.scheduleCoverage || {}) };
          const sessCov = { ...(cov[action.payload.data.session] || {}) };
          sessCov[action.payload.data.classId] = 0;
          cov[action.payload.data.session] = sessCov;
          state.options = { ...state.options, scheduleCoverage: cov };
        }
      })
      .addCase(clearClassScheduleOnServer.rejected, (state, action) => { state.classScheduleSaving = false; state.error = action.payload; })
      .addCase(fetchFeeTermsBySession.pending, (state) => { state.feeTermsLoading = true; state.error = null; })
      .addCase(fetchFeeTermsBySession.fulfilled, (state, action) => {
        state.feeTermsLoading = false;
        state.feeTerms = action.payload?.terms || [];
        state.feeTermCounts = action.payload?.counts || computeTermCounts(state.feeTerms);
      })
      .addCase(fetchFeeTermsBySession.rejected, (state, action) => { state.feeTermsLoading = false; state.error = action.payload; })
      .addCase(generateSessionFeeTerms.pending, (state) => { state.feeTermActionLoading = true; state.error = null; })
      .addCase(generateSessionFeeTerms.fulfilled, (state, action) => {
        state.feeTermActionLoading = false;
        state.feeTerms = action.payload.data?.terms || state.feeTerms;
        state.feeTermCounts = action.payload.data?.counts || computeTermCounts(state.feeTerms);
        state.success = action.payload.message;
      })
      .addCase(generateSessionFeeTerms.rejected, (state, action) => { state.feeTermActionLoading = false; state.error = action.payload; })
      .addCase(toggleFeeTermStatus.fulfilled, (state, action) => {
        if (action.payload.term) {
          state.feeTerms = state.feeTerms.map((t) => (t._id === action.payload.term._id ? action.payload.term : t));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        state.success = action.payload.message;
      })
      .addCase(toggleFeeTermStatus.rejected, (state, action) => { state.error = action.payload; })
      .addCase(assignTermLateFee.pending, (state) => { state.feeTermActionLoading = true; state.error = null; })
      .addCase(assignTermLateFee.fulfilled, (state, action) => {
        state.feeTermActionLoading = false;
        if (action.payload.term) {
          state.feeTerms = state.feeTerms.map((t) => (t._id === action.payload.term._id ? action.payload.term : t));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        state.success = action.payload.message;
      })
      .addCase(assignTermLateFee.rejected, (state, action) => { state.feeTermActionLoading = false; state.error = action.payload; })
      .addCase(removeTermLateFee.pending, (state) => { state.feeTermActionLoading = true; state.error = null; })
      .addCase(removeTermLateFee.fulfilled, (state, action) => {
        state.feeTermActionLoading = false;
        if (action.payload.term) {
          state.feeTerms = state.feeTerms.map((t) => (t._id === action.payload.term._id ? action.payload.term : t));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        state.success = action.payload.message;
      })
      .addCase(removeTermLateFee.rejected, (state, action) => { state.feeTermActionLoading = false; state.error = action.payload; })
      .addCase(purgeTermTransportFee.pending, (state) => { state.feeTermActionLoading = true; state.error = null; })
      .addCase(purgeTermTransportFee.fulfilled, (state, action) => {
        state.feeTermActionLoading = false;
        if (action.payload.term) {
          state.feeTerms = state.feeTerms.map((t) => (t._id === action.payload.term._id ? action.payload.term : t));
          state.feeTermCounts = computeTermCounts(state.feeTerms);
        }
        state.success = action.payload.message;
      })
      .addCase(purgeTermTransportFee.rejected, (state, action) => { state.feeTermActionLoading = false; state.error = action.payload; })
      .addCase(fetchFeeTypesList.pending, (state) => { state.feeTypesLoading = true; state.error = null; })
      .addCase(fetchFeeTypesList.fulfilled, (state, action) => {
        state.feeTypesLoading = false;
        state.feeTypesList = action.payload?.feeTypes || [];
        state.feeTypeCounts = action.payload?.counts || computeFeeTypeCounts(state.feeTypesList);
      })
      .addCase(fetchFeeTypesList.rejected, (state, action) => { state.feeTypesLoading = false; state.error = action.payload; })
      .addCase(toggleFeeTypeStatus.fulfilled, (state, action) => {
        if (action.payload.feeType) {
          state.feeTypesList = state.feeTypesList.map((t) =>
            t._id === action.payload.feeType._id ? { ...t, ...action.payload.feeType } : t
          );
          state.feeTypeCounts = computeFeeTypeCounts(state.feeTypesList);
        }
        state.success = action.payload.message;
      })
      .addCase(toggleFeeTypeStatus.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchRebateRulesMeta.pending, (state) => { state.rebateRulesLoading = true; state.error = null; })
      .addCase(fetchRebateRulesMeta.fulfilled, (state, action) => {
        state.rebateRulesLoading = false;
        state.rebateRulesList = action.payload?.rules || [];
        state.rebateRuleCounts = action.payload?.counts || computeRebateRuleCounts(state.rebateRulesList);
        state.rebateMeta = {
          feeHeads: action.payload?.feeHeads || [],
          criteriaTypes: action.payload?.criteriaTypes || ["Student Type", "Gender"],
          criteriaOptions: action.payload?.criteriaOptions || {},
        };
      })
      .addCase(fetchRebateRulesMeta.rejected, (state, action) => { state.rebateRulesLoading = false; state.error = action.payload; })
      .addCase(toggleRebateRuleStatus.fulfilled, (state, action) => {
        if (action.payload.rule) {
          state.rebateRulesList = state.rebateRulesList.map((r) =>
            r._id === action.payload.rule._id ? { ...r, ...action.payload.rule } : r
          );
          state.rebateRuleCounts = computeRebateRuleCounts(state.rebateRulesList);
        }
        state.success = action.payload.message;
      })
      .addCase(toggleRebateRuleStatus.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchFeeGroupsList.pending, (state) => { state.feeGroupsLoading = true; state.error = null; })
      .addCase(fetchFeeGroupsList.fulfilled, (state, action) => {
        state.feeGroupsLoading = false;
        state.feeGroupsList = action.payload?.groups || [];
        state.feeGroupCounts = action.payload?.counts || computeFeeGroupCounts(state.feeGroupsList);
        state.feeGroupClassCounts = action.payload?.classCounts || {};
        state.feeGroupMeta = action.payload?.meta || state.feeGroupMeta;
      })
      .addCase(fetchFeeGroupsList.rejected, (state, action) => { state.feeGroupsLoading = false; state.error = action.payload; })
      .addCase(createSingleFeeGroup.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(createSingleFeeGroup.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = [...state.feeGroupsList, action.payload.group];
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(createSingleFeeGroup.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(createMultiFeeGroupsThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(createMultiFeeGroupsThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        state.success = action.payload.message;
      })
      .addCase(createMultiFeeGroupsThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(updateSingleFeeGroup.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(updateSingleFeeGroup.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(updateSingleFeeGroup.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(deleteSingleFeeGroup.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(deleteSingleFeeGroup.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        state.feeGroupsList = state.feeGroupsList.filter((g) => g._id !== action.payload.id);
        state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        state.success = action.payload.message;
      })
      .addCase(deleteSingleFeeGroup.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(toggleFeeGroupStatusThunk.fulfilled, (state, action) => {
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(toggleFeeGroupStatusThunk.rejected, (state, action) => { state.error = action.payload; })
      .addCase(assignFeeGroupThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(assignFeeGroupThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(assignFeeGroupThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(purgeFeeGroupAssignThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(purgeFeeGroupAssignThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(purgeFeeGroupAssignThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(purgeFeeGroupTransportThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(purgeFeeGroupTransportThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(purgeFeeGroupTransportThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(assignFeeGroupLateFeeThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(assignFeeGroupLateFeeThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(assignFeeGroupLateFeeThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(removeFeeGroupLateFeeThunk.pending, (state) => { state.feeGroupActionLoading = true; state.error = null; })
      .addCase(removeFeeGroupLateFeeThunk.fulfilled, (state, action) => {
        state.feeGroupActionLoading = false;
        if (action.payload.group) {
          state.feeGroupsList = state.feeGroupsList.map((g) => (g._id === action.payload.group._id ? action.payload.group : g));
          state.feeGroupCounts = computeFeeGroupCounts(state.feeGroupsList);
        }
        state.success = action.payload.message;
      })
      .addCase(removeFeeGroupLateFeeThunk.rejected, (state, action) => { state.feeGroupActionLoading = false; state.error = action.payload; })
      .addCase(searchMultiGroupAssignThunk.pending, (state) => { state.multiAssignLoading = true; state.error = null; })
      .addCase(searchMultiGroupAssignThunk.fulfilled, (state, action) => { state.multiAssignLoading = false; state.multiAssignData = action.payload; })
      .addCase(searchMultiGroupAssignThunk.rejected, (state, action) => { state.multiAssignLoading = false; state.error = action.payload; })
      .addCase(bulkAssignMultiGroupsThunk.pending, (state) => { state.multiAssignSaving = true; state.error = null; })
      .addCase(bulkAssignMultiGroupsThunk.fulfilled, (state, action) => { state.multiAssignSaving = false; state.success = action.payload.message; })
      .addCase(bulkAssignMultiGroupsThunk.rejected, (state, action) => { state.multiAssignSaving = false; state.error = action.payload; })
      .addCase(searchStudentDuesListThunk.pending, (state) => { state.studentDuesLoading = true; state.error = null; })
      .addCase(searchStudentDuesListThunk.fulfilled, (state, action) => {
        state.studentDuesLoading = false;
        state.studentDuesList = action.payload?.students || [];
        state.studentDuesSummary = action.payload?.summary || {
          totalStudents: 0,
          studentsWithBackDues: 0,
          totalBackDues: 0,
          totalPaid: 0,
          totalBalance: 0,
        };
      })
      .addCase(searchStudentDuesListThunk.rejected, (state, action) => { state.studentDuesLoading = false; state.error = action.payload; })
      .addCase(upsertStudentBackDueThunk.pending, (state) => { state.studentDuesSaving = true; state.error = null; })
      .addCase(upsertStudentBackDueThunk.fulfilled, (state, action) => {
        state.studentDuesSaving = false;
        const updated = action.payload?.data;
        if (updated?.studentId) {
          state.studentDuesList = state.studentDuesList.map((st) =>
            st._id === updated.studentId ? { ...st, ...updated } : st
          );
          const list = state.studentDuesList;
          state.studentDuesSummary = {
            totalStudents: list.length,
            studentsWithBackDues: list.filter((s) => (s.backDueAmount || 0) > 0).length,
            totalBackDues: Number(list.reduce((sum, s) => sum + (Number(s.backDueAmount) || 0), 0).toFixed(2)),
            totalPaid: Number(list.reduce((sum, s) => sum + (Number(s.paidAmount) || 0), 0).toFixed(2)),
            totalBalance: Number(list.reduce((sum, s) => sum + (Number(s.balance) || 0), 0).toFixed(2)),
          };
        }
        state.success = action.payload?.message || "Back dues updated";
      })
      .addCase(upsertStudentBackDueThunk.rejected, (state, action) => { state.studentDuesSaving = false; state.error = action.payload; })
      .addCase(searchPaymentStudentsThunk.pending, (state) => { state.paymentSearchLoading = true; state.error = null; })
      .addCase(searchPaymentStudentsThunk.fulfilled, (state, action) => {
        state.paymentSearchLoading = false;
        state.paymentSearchResults = action.payload?.students || [];
      })
      .addCase(searchPaymentStudentsThunk.rejected, (state, action) => { state.paymentSearchLoading = false; state.error = action.payload; })
      .addCase(fetchStudentPaymentDashboardThunk.pending, (state) => { state.paymentDashboardLoading = true; state.error = null; })
      .addCase(fetchStudentPaymentDashboardThunk.fulfilled, (state, action) => {
        state.paymentDashboardLoading = false;
        state.paymentDashboard = action.payload;
      })
      .addCase(fetchStudentPaymentDashboardThunk.rejected, (state, action) => { state.paymentDashboardLoading = false; state.error = action.payload; })
      .addCase(assignStudentFeeGroupPaymentThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(assignStudentFeeGroupPaymentThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(assignStudentFeeGroupPaymentThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(collectStudentFeePaymentThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(collectStudentFeePaymentThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(collectStudentFeePaymentThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(updateStudentFeeReceiptThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(updateStudentFeeReceiptThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(updateStudentFeeReceiptThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(deleteStudentFeeReceiptThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(deleteStudentFeeReceiptThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(deleteStudentFeeReceiptThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(removeStudentFeeDetailThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(removeStudentFeeDetailThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(removeStudentFeeDetailThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(setFeeDetailDueDateThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(setFeeDetailDueDateThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(setFeeDetailDueDateThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(purgeStudentFeeHeadThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(purgeStudentFeeHeadThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(purgeStudentFeeHeadThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(purgeAllStudentFeeGroupsThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(purgeAllStudentFeeGroupsThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(purgeAllStudentFeeGroupsThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(createStudentFeeAdjustmentThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(createStudentFeeAdjustmentThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(createStudentFeeAdjustmentThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(deleteStudentFeeAdjustmentThunk.pending, (state) => { state.paymentActionSaving = true; state.error = null; })
      .addCase(deleteStudentFeeAdjustmentThunk.fulfilled, (state, action) => { state.paymentActionSaving = false; state.success = action.payload.message; })
      .addCase(deleteStudentFeeAdjustmentThunk.rejected, (state, action) => { state.paymentActionSaving = false; state.error = action.payload; })
      .addCase(fetchStudentInventoryBalanceThunk.pending, (state) => { state.inventoryBalanceLoading = true; state.error = null; })
      .addCase(fetchStudentInventoryBalanceThunk.fulfilled, (state, action) => { state.inventoryBalanceLoading = false; state.inventoryBalanceData = action.payload; })
      .addCase(fetchStudentInventoryBalanceThunk.rejected, (state, action) => { state.inventoryBalanceLoading = false; state.error = action.payload; })
      .addCase(fetchAdjustmentApprovalDashboardThunk.pending, (state) => { state.adjustmentApprovalLoading = true; state.error = null; })
      .addCase(fetchAdjustmentApprovalDashboardThunk.fulfilled, (state, action) => {
        state.adjustmentApprovalLoading = false;
        state.adjustmentApprovalData = action.payload;
      })
      .addCase(fetchAdjustmentApprovalDashboardThunk.rejected, (state, action) => { state.adjustmentApprovalLoading = false; state.error = action.payload; })
      .addCase(saveAdjustmentApprovalSettingsThunk.pending, (state) => { state.adjustmentApprovalSaving = true; state.error = null; })
      .addCase(saveAdjustmentApprovalSettingsThunk.fulfilled, (state, action) => {
        state.adjustmentApprovalSaving = false;
        if (state.adjustmentApprovalData && action.payload.settings) {
          state.adjustmentApprovalData = {
            ...state.adjustmentApprovalData,
            settings: action.payload.settings,
          };
        }
        state.success = action.payload.message;
      })
      .addCase(saveAdjustmentApprovalSettingsThunk.rejected, (state, action) => { state.adjustmentApprovalSaving = false; state.error = action.payload; })
      .addCase(approveFeeAdjustmentThunk.pending, (state) => { state.adjustmentApprovalSaving = true; state.error = null; })
      .addCase(approveFeeAdjustmentThunk.fulfilled, (state, action) => {
        state.adjustmentApprovalSaving = false;
        state.success = action.payload.message;
      })
      .addCase(approveFeeAdjustmentThunk.rejected, (state, action) => { state.adjustmentApprovalSaving = false; state.error = action.payload; })
      .addCase(rejectFeeAdjustmentThunk.pending, (state) => { state.adjustmentApprovalSaving = true; state.error = null; })
      .addCase(rejectFeeAdjustmentThunk.fulfilled, (state, action) => {
        state.adjustmentApprovalSaving = false;
        state.success = action.payload.message;
      })
      .addCase(rejectFeeAdjustmentThunk.rejected, (state, action) => { state.adjustmentApprovalSaving = false; state.error = action.payload; })
      .addCase(searchFeeReminderStudentsThunk.pending, (state) => { state.feeReminderLoading = true; state.error = null; })
      .addCase(searchFeeReminderStudentsThunk.fulfilled, (state, action) => {
        state.feeReminderLoading = false;
        state.feeReminderList = action.payload?.students || [];
        state.feeReminderSummary = action.payload?.summary || state.feeReminderSummary;
        if (action.payload?.meta) state.feeReminderMeta = action.payload.meta;
      })
      .addCase(searchFeeReminderStudentsThunk.rejected, (state, action) => { state.feeReminderLoading = false; state.error = action.payload; })
      .addCase(sendFeeRemindersThunk.pending, (state) => { state.feeReminderSending = true; state.error = null; })
      .addCase(sendFeeRemindersThunk.fulfilled, (state, action) => {
        state.feeReminderSending = false;
        if (action.payload.record) {
          state.feeReminderHistory = [action.payload.record, ...state.feeReminderHistory];
        }
        state.success = action.payload.message;
      })
      .addCase(sendFeeRemindersThunk.rejected, (state, action) => { state.feeReminderSending = false; state.error = action.payload; })
      .addCase(fetchFeeReminderHistoryThunk.pending, (state) => { state.feeReminderHistoryLoading = true; })
      .addCase(fetchFeeReminderHistoryThunk.fulfilled, (state, action) => {
        state.feeReminderHistoryLoading = false;
        state.feeReminderHistory = action.payload || [];
      })
      .addCase(fetchFeeReminderHistoryThunk.rejected, (state, action) => { state.feeReminderHistoryLoading = false; state.error = action.payload; })
      .addCase(searchFeeDemandNoticeThunk.pending, (state) => { state.demandNoticeLoading = true; state.error = null; })
      .addCase(searchFeeDemandNoticeThunk.fulfilled, (state, action) => {
        state.demandNoticeLoading = false;
        state.demandNoticeData = {
          school: action.payload?.school || null,
          feeTypeColumns: action.payload?.feeTypeColumns || [],
          students: action.payload?.students || [],
          summary: action.payload?.summary || {
            totalStudents: 0,
            studentsWithDue: 0,
            totalFee: 0,
            totalAdjustment: 0,
            totalPaid: 0,
            totalBalance: 0,
          },
        };
      })
      .addCase(searchFeeDemandNoticeThunk.rejected, (state, action) => { state.demandNoticeLoading = false; state.error = action.payload; })
      .addCase(logPrintedDemandNoticesThunk.fulfilled, (state, action) => {
        state.success = action.payload?.message || "Demand notices generated";
      })
      .addCase(searchFeeDemandTermwiseThunk.pending, (state) => { state.demandTermwiseLoading = true; state.error = null; })
      .addCase(searchFeeDemandTermwiseThunk.fulfilled, (state, action) => {
        state.demandTermwiseLoading = false;
        state.demandTermwiseData = {
          school: action.payload?.school || null,
          termColumns: action.payload?.termColumns || [],
          students: action.payload?.students || [],
          summary: action.payload?.summary || {
            totalStudents: 0,
            studentsWithDue: 0,
            totalFee: 0,
            totalAdjustment: 0,
            totalPaid: 0,
            totalBalance: 0,
          },
        };
      })
      .addCase(searchFeeDemandTermwiseThunk.rejected, (state, action) => { state.demandTermwiseLoading = false; state.error = action.payload; })
      .addCase(logPrintedDemandTermwiseThunk.fulfilled, (state, action) => {
        state.success = action.payload?.message || "Termwise demand notices generated";
      })
      .addCase(previewPromoteFeeStructureThunk.pending, (state) => { state.promoteStructurePreviewLoading = true; state.error = null; })
      .addCase(previewPromoteFeeStructureThunk.fulfilled, (state, action) => {
        state.promoteStructurePreviewLoading = false;
        state.promoteStructurePreview = action.payload;
      })
      .addCase(previewPromoteFeeStructureThunk.rejected, (state, action) => { state.promoteStructurePreviewLoading = false; state.error = action.payload; })
      .addCase(executePromoteFeeStructureThunk.pending, (state) => { state.promoteStructureRunning = true; state.error = null; })
      .addCase(executePromoteFeeStructureThunk.fulfilled, (state, action) => {
        state.promoteStructureRunning = false;
        if (action.payload?.data?.log) {
          state.promoteStructureHistory = [action.payload.data.log, ...state.promoteStructureHistory];
        }
        state.success = action.payload?.message || "Fee structure promoted";
      })
      .addCase(executePromoteFeeStructureThunk.rejected, (state, action) => { state.promoteStructureRunning = false; state.error = action.payload; })
      .addCase(fetchPromoteFeeStructureHistoryThunk.pending, (state) => { state.promoteStructureHistoryLoading = true; })
      .addCase(fetchPromoteFeeStructureHistoryThunk.fulfilled, (state, action) => {
        state.promoteStructureHistoryLoading = false;
        state.promoteStructureHistory = action.payload || [];
      })
      .addCase(fetchPromoteFeeStructureHistoryThunk.rejected, (state, action) => { state.promoteStructureHistoryLoading = false; state.error = action.payload; })
      .addCase(previewPromoteBackDuesThunk.pending, (state) => { state.promoteBackDuesPreviewLoading = true; state.error = null; })
      .addCase(previewPromoteBackDuesThunk.fulfilled, (state, action) => {
        state.promoteBackDuesPreviewLoading = false;
        state.promoteBackDuesPreview = action.payload || { students: [], summary: {} };
      })
      .addCase(previewPromoteBackDuesThunk.rejected, (state, action) => { state.promoteBackDuesPreviewLoading = false; state.error = action.payload; })
      .addCase(executePromoteBackDuesThunk.pending, (state) => { state.promoteBackDuesRunning = true; state.error = null; })
      .addCase(executePromoteBackDuesThunk.fulfilled, (state, action) => {
        state.promoteBackDuesRunning = false;
        state.success = action.payload?.message || "Back dues promoted";
      })
      .addCase(executePromoteBackDuesThunk.rejected, (state, action) => { state.promoteBackDuesRunning = false; state.error = action.payload; })
      .addCase(fetchPromoteBackDuesHistoryThunk.pending, (state) => { state.promoteBackDuesHistoryLoading = true; })
      .addCase(fetchPromoteBackDuesHistoryThunk.fulfilled, (state, action) => {
        state.promoteBackDuesHistoryLoading = false;
        state.promoteBackDuesHistory = action.payload || [];
      })
      .addCase(fetchPromoteBackDuesHistoryThunk.rejected, (state, action) => { state.promoteBackDuesHistoryLoading = false; state.error = action.payload; })
      .addCase(searchStudentDuesReportThunk.pending, (state) => { state.studentDuesReportLoading = true; state.error = null; })
      .addCase(searchStudentDuesReportThunk.fulfilled, (state, action) => {
        state.studentDuesReportLoading = false;
        state.studentDuesReport = {
          school: action.payload?.school || null,
          students: action.payload?.students || [],
          summary: action.payload?.summary || state.studentDuesReport.summary,
          tabCounts: action.payload?.tabCounts || state.studentDuesReport.tabCounts,
          classBreakdown: action.payload?.classBreakdown || [],
          meta: action.payload?.meta || { feeGroups: [], feeTerms: [] },
        };
      })
      .addCase(searchStudentDuesReportThunk.rejected, (state, action) => { state.studentDuesReportLoading = false; state.error = action.payload; })
      .addCase(searchFeePaymentReceiptsThunk.pending, (state) => { state.paymentReceiptsLoading = true; state.error = null; })
      .addCase(searchFeePaymentReceiptsThunk.fulfilled, (state, action) => {
        state.paymentReceiptsLoading = false;
        state.paymentReceiptsReport = {
          school: action.payload?.school || null,
          receipts: action.payload?.receipts || [],
          summary: action.payload?.summary || state.paymentReceiptsReport.summary,
          modeBreakdown: action.payload?.modeBreakdown || [],
          collectors: action.payload?.collectors || [],
        };
      })
      .addCase(searchFeePaymentReceiptsThunk.rejected, (state, action) => { state.paymentReceiptsLoading = false; state.error = action.payload; });
  },
});
export const {
  clearStudentFeeNotice,
  clearClassFeeSchedule,
  clearMultiAssignData,
  clearStudentDuesList,
  clearPaymentDashboard,
  clearPaymentSearchResults,
  clearFeeReminderList,
} = slice.actions;
export default slice.reducer;
