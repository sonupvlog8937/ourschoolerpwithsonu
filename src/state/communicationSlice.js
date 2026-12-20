import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const authConfig = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchCommunication = createAsyncThunk("communication/fetch", async (input, { rejectWithValue }) => {
  try {
    const resource = typeof input === "string" ? input : input?.resource;
    const page = typeof input === "object" && input ? Number(input.page || 1) : 1;
    const limit = typeof input === "object" && input ? Number(input.limit || 10) : 10;
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await axios.get(`${baseUrl}/communicate/${resource}?${params.toString()}`, authConfig());
    const payload = response.data || {};
    return {
      resource,
      records: payload.data || payload.records || [],
      pagination: payload.pagination || {
        page,
        limit,
        total: payload.data?.length || payload.records?.length || 0,
        totalPages: 1,
      },
    };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load records");
  }
});
export const fetchAcademicCalendar = createAsyncThunk("communication/fetchAcademicCalendar", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/academic-calendar`, authConfig());
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load academic calendar");
  }
});
export const fetchBirthdayStudents = createAsyncThunk("communication/fetchBirthdayStudents", async ({ month, day }, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/birthdays`, {
      ...authConfig(),
      params: { month, day },
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load student birthdays");
  }
});
export const sendBirthdayMessage = createAsyncThunk("communication/sendBirthdayMessage", async (studentIds, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/birthdays/send`, { studentIds }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to queue birthday messages");
  }
});
export const fetchGalleryImages = createAsyncThunk("communication/fetchGalleryImages", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/gallery`, authConfig());
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load gallery images");
  }
});
export const uploadGalleryImage = createAsyncThunk("communication/uploadGalleryImage", async (file, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("image", file);
    const response = await axios.post(`${baseUrl}/communicate/gallery`, formData, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to upload gallery image");
  }
});
export const deleteGalleryImage = createAsyncThunk("communication/deleteGalleryImage", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/gallery/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete gallery image");
  }
});
export const fetchHobbyGroupOptions = createAsyncThunk("communication/fetchHobbyGroupOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/hobby-group-members/options`, authConfig());
    return response.data.data || { groups: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load hobby groups");
  }
});
export const searchHobbyGroupStudents = createAsyncThunk("communication/searchHobbyGroupStudents", async (query = "", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/hobby-group-members/students`, {
      ...authConfig(),
      params: { q: query },
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search students");
  }
});
export const fetchHobbyGroupMembers = createAsyncThunk("communication/fetchHobbyGroupMembers", async (status = "Active", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/hobby-group-members`, {
      ...authConfig(),
      params: { status },
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load hobby group members");
  }
});
export const createHobbyGroupMember = createAsyncThunk("communication/createHobbyGroupMember", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/hobby-group-members`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to assign student to hobby group");
  }
});
export const updateHobbyGroupMemberStatus = createAsyncThunk("communication/updateHobbyGroupMemberStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/communicate/hobby-group-members/${id}/status`, { status }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update hobby group status");
  }
});
export const deleteHobbyGroupMember = createAsyncThunk("communication/deleteHobbyGroupMember", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/hobby-group-members/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete hobby group assignment");
  }
});
export const createCommunication = createAsyncThunk("communication/create", async ({ resource, data }, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/${resource}`, data, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save record"); }
});
export const updateCommunication = createAsyncThunk("communication/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try { return (await axios.put(`${baseUrl}/communicate/${resource}/${id}`, data, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update record"); }
});
export const deleteCommunication = createAsyncThunk("communication/delete", async ({ resource, id }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/communicate/${resource}/${id}`, authConfig()); return id; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove record"); }
});
export const fetchCircularOptions = createAsyncThunk("communication/fetchCircularOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/circular/options`, authConfig());
    return response.data.data || { classes: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load circular options");
  }
});
export const searchCirculars = createAsyncThunk("communication/searchCirculars", async (filters, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/circular`, {
      ...authConfig(),
      params: filters,
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search circulars");
  }
});
export const createCircular = createAsyncThunk("communication/createCircular", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/circular`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create circular");
  }
});
export const updateCircularStatus = createAsyncThunk("communication/updateCircularStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/communicate/circular/${id}/status`, { status }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update circular status");
  }
});
export const deleteCircular = createAsyncThunk("communication/deleteCircular", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/circular/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete circular");
  }
});
export const searchPopups = createAsyncThunk("communication/searchPopups", async (filters, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/popups`, {
      ...authConfig(),
      params: filters,
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search popups");
  }
});
export const createPopup = createAsyncThunk("communication/createPopup", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/popups`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create popup");
  }
});
export const updatePopup = createAsyncThunk("communication/updatePopup", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/communicate/popups/${id}`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update popup");
  }
});
export const deletePopup = createAsyncThunk("communication/deletePopup", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/popups/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete popup");
  }
});
export const fetchHomeContentOptions = createAsyncThunk("communication/fetchHomeContentOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/home-content/options`, authConfig());
    return response.data.data || { contentTypes: [], placements: [], targets: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load home content options");
  }
});
export const fetchHomeContent = createAsyncThunk("communication/fetchHomeContent", async (filters = {}, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/home-content`, {
      ...authConfig(),
      params: filters,
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load home content");
  }
});
export const createHomeContent = createAsyncThunk("communication/createHomeContent", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/home-content`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create home content");
  }
});
export const updateHomeContent = createAsyncThunk("communication/updateHomeContent", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/communicate/home-content/${id}`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update home content");
  }
});
export const updateHomeContentActive = createAsyncThunk("communication/updateHomeContentActive", async ({ id, active }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/communicate/home-content/${id}/active`, { active }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update home content status");
  }
});
export const deleteHomeContent = createAsyncThunk("communication/deleteHomeContent", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/home-content/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete home content");
  }
});
export const fetchSmsStudentUsernameOptions = createAsyncThunk("communication/fetchSmsStudentUsernameOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/sms-student-username/options`, authConfig());
    return response.data.data || { classes: [], sections: [], studentTypes: [], genders: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load student filters");
  }
});
export const searchSmsStudentUsernames = createAsyncThunk("communication/searchSmsStudentUsernames", async (filters, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/sms-student-username/students`, {
      ...authConfig(),
      params: filters,
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search students");
  }
});
export const sendSmsStudentUsernames = createAsyncThunk("communication/sendSmsStudentUsernames", async (studentIds, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/sms-student-username/send`, { studentIds }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to queue username SMS");
  }
});
export const fetchSmsStaffUsernameOptions = createAsyncThunk("communication/fetchSmsStaffUsernameOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/sms-staff-username/options`, authConfig());
    return response.data.data || { roles: [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load staff filters");
  }
});
export const searchSmsStaffUsernames = createAsyncThunk("communication/searchSmsStaffUsernames", async (filters, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/sms-staff-username/staff`, {
      ...authConfig(),
      params: filters,
    });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search staff");
  }
});
export const sendSmsStaffUsernames = createAsyncThunk("communication/sendSmsStaffUsernames", async (staffIds, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/sms-staff-username/send`, { staffIds }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to queue staff username SMS");
  }
});
export const fetchHolidays = createAsyncThunk("communication/fetchHolidays", async (status = "Active", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/holidays`, { ...authConfig(), params: { status } });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load holidays");
  }
});
export const createHoliday = createAsyncThunk("communication/createHoliday", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/holidays`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create holiday");
  }
});
export const updateHoliday = createAsyncThunk("communication/updateHoliday", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/communicate/holidays/${id}`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update holiday");
  }
});
export const updateHolidayStatus = createAsyncThunk("communication/updateHolidayStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/communicate/holidays/${id}/status`, { status }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update holiday status");
  }
});
export const deleteHoliday = createAsyncThunk("communication/deleteHoliday", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/holidays/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete holiday");
  }
});
export const fetchEvents = createAsyncThunk("communication/fetchEvents", async (status = "Active", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/events`, { ...authConfig(), params: { status } });
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load events");
  }
});
export const fetchEventById = createAsyncThunk("communication/fetchEventById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/events/${id}`, authConfig());
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load event");
  }
});
export const createEvent = createAsyncThunk("communication/createEvent", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/events`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to create event");
  }
});
export const updateEvent = createAsyncThunk("communication/updateEvent", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/communicate/events/${id}`, data, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update event");
  }
});
export const updateEventStatus = createAsyncThunk("communication/updateEventStatus", async ({ id, status }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(`${baseUrl}/communicate/events/${id}/status`, { status }, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update event status");
  }
});
export const deleteEvent = createAsyncThunk("communication/deleteEvent", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/communicate/events/${id}`, authConfig());
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to delete event");
  }
});
export const fetchCommunicationStats = createAsyncThunk("communication/stats", async (_, { rejectWithValue }) => {
  try { return (await axios.get(`${baseUrl}/communicate/stats`, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to load stats"); }
});
export const processScheduledMessages = createAsyncThunk("communication/processScheduled", async (_, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/process-scheduled`, {}, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to process scheduled messages"); }
});
export const updateCommunicationStatus = createAsyncThunk("communication/updateStatus", async ({ resource, id, status }, { rejectWithValue }) => {
  try { return (await axios.patch(`${baseUrl}/communicate/${resource}/${id}/status`, { status }, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update status"); }
});
export const sendCommunication = createAsyncThunk("communication/send", async (payload, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/communicate/messages`, payload, authConfig())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to send message"); }
});
export const fetchGroupMessageOptions = createAsyncThunk("communication/groupMessageOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/group-message/options`, authConfig());
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load recipients and templates");
  }
});
export const sendGroupMessage = createAsyncThunk("communication/sendGroupMessage", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/group-message/send`, payload, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to send group message");
  }
});
export const fetchParticularStudentOptions = createAsyncThunk("communication/particularStudentOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-student/options`, authConfig());
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load message templates");
  }
});
export const searchParticularStudents = createAsyncThunk("communication/searchParticularStudents", async (query = "", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-student/students`, {
      ...authConfig(),
      params: { q: query },
    });
    return { query, students: response.data.data || [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search students");
  }
});
export const sendParticularStudentMessage = createAsyncThunk("communication/sendParticularStudentMessage", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/particular-student/send`, payload, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to send student message");
  }
});
export const fetchParticularStaffOptions = createAsyncThunk("communication/particularStaffOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-staff/options`, authConfig());
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load message templates");
  }
});
export const searchParticularStaff = createAsyncThunk("communication/searchParticularStaff", async (query = "", { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-staff/staff`, {
      ...authConfig(),
      params: { q: query },
    });
    return { query, staff: response.data.data || [] };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to search staff");
  }
});
export const sendParticularStaffMessage = createAsyncThunk("communication/sendParticularStaffMessage", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/particular-staff/send`, payload, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to send staff message");
  }
});
export const fetchParticularNumberSmsOptions = createAsyncThunk("communication/particularNumberSmsOptions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-number-sms/options`, authConfig());
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load SMS templates");
  }
});
export const fetchCommunicationSmsTemplateWorkspace = createAsyncThunk(
  "communication/fetchSmsTemplateWorkspace",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/communicate/sms-templates`, authConfig());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load Communication SMS templates");
    }
  }
);
export const updateCommunicationSystemSmsTemplate = createAsyncThunk(
  "communication/updateSystemSmsTemplate",
  async ({ key, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/communicate/sms-templates/system/${key}`, data, authConfig());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update Communication system SMS template");
    }
  }
);
export const createCommunicationSmsTemplate = createAsyncThunk(
  "communication/createSmsTemplate",
  async (data, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${baseUrl}/communicate/sms-templates`, data, authConfig());
      return { data: response.data.data, message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save Communication SMS template");
    }
  }
);
export const updateCommunicationSmsTemplate = createAsyncThunk(
  "communication/updateSmsTemplate",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${baseUrl}/communicate/sms-templates/${id}`, data, authConfig());
      return { data: response.data.data, message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update Communication SMS template");
    }
  }
);
export const deleteCommunicationSmsTemplate = createAsyncThunk(
  "communication/deleteSmsTemplate",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${baseUrl}/communicate/sms-templates/${id}`, authConfig());
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to delete Communication SMS template");
    }
  }
);
export const sendParticularNumberSms = createAsyncThunk("communication/sendParticularNumberSms", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/particular-number-sms/send`, payload, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to queue SMS");
  }
});
export const sendParticularEmail = createAsyncThunk("communication/sendParticularEmail", async (formData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/communicate/particular-email/send`, formData, authConfig());
    return { data: response.data.data, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to send email");
  }
});
export const fetchParticularEmailLogs = createAsyncThunk("communication/fetchParticularEmailLogs", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${baseUrl}/communicate/particular-email/logs`, authConfig());
    return response.data.data || [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load sent email log");
  }
});

const slice = createSlice({
  name: "communication",
  initialState: {
    resource: "",
    records: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    loading: false,
    saving: false,
    error: null,
    success: null,
    holidayRecords: [],
    holidayLoading: false,
    holidaySaving: false,
    holidayDeletingId: null,
    holidayError: null,
    holidaySuccess: null,
    eventRecords: [],
    eventLoading: false,
    eventSaving: false,
    eventDeletingId: null,
    eventError: null,
    eventSuccess: null,
    academicCalendarEntries: [],
    academicCalendarLoading: false,
    academicCalendarError: null,
    birthdayStudents: [],
    birthdayLoading: false,
    birthdaySending: false,
    birthdayError: null,
    birthdaySuccess: null,
    galleryImages: [],
    galleryLoading: false,
    galleryUploading: false,
    galleryDeletingId: null,
    galleryError: null,
    gallerySuccess: null,
    hobbyGroupOptions: { groups: [] },
    hobbyGroupOptionsLoading: false,
    hobbyGroupStudents: [],
    hobbyGroupStudentSearchLoading: false,
    hobbyGroupStudentSearchRequestId: null,
    hobbyGroupMembers: [],
    hobbyGroupMembersLoading: false,
    hobbyGroupMemberSaving: false,
    hobbyGroupMemberDeletingId: null,
    hobbyGroupError: null,
    hobbyGroupSuccess: null,
    circularOptions: { classes: [] },
    circularOptionsLoading: false,
    circularRecords: [],
    circularLoading: false,
    circularSaving: false,
    circularUpdatingId: null,
    circularDeletingId: null,
    circularError: null,
    circularSuccess: null,
    popupRecords: [],
    popupLoading: false,
    popupSaving: false,
    popupUpdatingId: null,
    popupDeletingId: null,
    popupError: null,
    popupSuccess: null,
    homeContentOptions: { contentTypes: [], placements: [], targets: [] },
    homeContentOptionsLoading: false,
    homeContentRecords: [],
    homeContentLoading: false,
    homeContentRequestId: null,
    homeContentSaving: false,
    homeContentUpdatingId: null,
    homeContentDeletingId: null,
    homeContentError: null,
    homeContentSuccess: null,
    smsStudentUsernameOptions: { classes: [], sections: [], studentTypes: [], genders: [] },
    smsStudentUsernameOptionsLoading: false,
    smsStudentUsernameRecords: [],
    smsStudentUsernameLoading: false,
    smsStudentUsernameRequestId: null,
    smsStudentUsernameSending: false,
    smsStudentUsernameError: null,
    smsStudentUsernameSuccess: null,
    smsStaffUsernameOptions: { roles: [] },
    smsStaffUsernameOptionsLoading: false,
    smsStaffUsernameRecords: [],
    smsStaffUsernameLoading: false,
    smsStaffUsernameRequestId: null,
    smsStaffUsernameSending: false,
    smsStaffUsernameError: null,
    smsStaffUsernameSuccess: null,
    stats: null,
    groupMessageOptions: { roles: [], classes: [], sections: [], templates: [] },
    groupMessageOptionsLoading: false,
    groupMessageSending: false,
    groupMessageError: null,
    groupMessageSuccess: null,
    particularStudentOptions: { templates: [] },
    particularStudentOptionsLoading: false,
    particularStudentOptionsError: null,
    particularStudentStudents: [],
    particularStudentSearchLoading: false,
    particularStudentSearchError: null,
    particularStudentSearchRequestId: null,
    particularStudentSending: false,
    particularStudentMessageError: null,
    particularStudentMessageSuccess: null,
    particularStaffOptions: { templates: [] },
    particularStaffOptionsLoading: false,
    particularStaffOptionsError: null,
    particularStaff: [],
    particularStaffSearchLoading: false,
    particularStaffSearchError: null,
    particularStaffSearchRequestId: null,
    particularStaffSending: false,
    particularStaffMessageError: null,
    particularStaffMessageSuccess: null,
    particularNumberSmsTemplates: [],
    particularNumberSmsOptionsLoading: false,
    particularNumberSmsOptionsError: null,
    particularNumberSmsSending: false,
    particularNumberSmsError: null,
    particularNumberSmsSuccess: null,
    smsTemplateWorkspace: { systemMessages: [], myTemplates: [] },
    smsTemplateLoading: false,
    smsTemplateSaving: false,
    smsTemplateError: null,
    smsTemplateSuccess: null,
    particularEmailSending: false,
    particularEmailError: null,
    particularEmailSuccess: null,
    particularEmailLogs: [],
    particularEmailLogsLoading: false,
    particularEmailLogsError: null,
  },
  reducers: {
    clearCommunicationNotice: (state) => { state.error = null; state.success = null; },
    clearHolidayNotice: (state) => {
      state.holidayError = null;
      state.holidaySuccess = null;
    },
    clearEventNotice: (state) => {
      state.eventError = null;
      state.eventSuccess = null;
    },
    clearAcademicCalendarError: (state) => {
      state.academicCalendarError = null;
    },
    clearBirthdayNotice: (state) => {
      state.birthdayError = null;
      state.birthdaySuccess = null;
    },
    clearGalleryNotice: (state) => {
      state.galleryError = null;
      state.gallerySuccess = null;
    },
    clearHobbyGroupNotice: (state) => {
      state.hobbyGroupError = null;
      state.hobbyGroupSuccess = null;
    },
    clearCircularNotice: (state) => {
      state.circularError = null;
      state.circularSuccess = null;
    },
    clearPopupNotice: (state) => {
      state.popupError = null;
      state.popupSuccess = null;
    },
    clearHomeContentNotice: (state) => {
      state.homeContentError = null;
      state.homeContentSuccess = null;
    },
    clearSmsStudentUsernameNotice: (state) => {
      state.smsStudentUsernameError = null;
      state.smsStudentUsernameSuccess = null;
    },
    clearSmsStaffUsernameNotice: (state) => {
      state.smsStaffUsernameError = null;
      state.smsStaffUsernameSuccess = null;
    },
    clearGroupMessageNotice: (state) => {
      state.groupMessageError = null;
      state.groupMessageSuccess = null;
    },
    clearParticularStudentMessageNotice: (state) => {
      state.particularStudentMessageError = null;
      state.particularStudentMessageSuccess = null;
      state.particularStudentSearchError = null;
      state.particularStudentOptionsError = null;
    },
    clearParticularStaffMessageNotice: (state) => {
      state.particularStaffMessageError = null;
      state.particularStaffMessageSuccess = null;
      state.particularStaffSearchError = null;
      state.particularStaffOptionsError = null;
    },
    clearParticularNumberSmsNotice: (state) => {
      state.particularNumberSmsError = null;
      state.particularNumberSmsSuccess = null;
      state.particularNumberSmsOptionsError = null;
    },
    clearCommunicationSmsTemplateNotice: (state) => {
      state.smsTemplateError = null;
      state.smsTemplateSuccess = null;
    },
    clearParticularEmailNotice: (state) => {
      state.particularEmailError = null;
      state.particularEmailSuccess = null;
      state.particularEmailLogsError = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCommunication.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCommunication.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCommunication.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createCommunication.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(createCommunication.fulfilled, (state, action) => { state.saving = false; state.records = [action.payload, ...state.records]; state.success = "Saved successfully"; })
      .addCase(createCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(updateCommunication.fulfilled, (state, action) => { state.saving = false; const i = state.records.findIndex((r) => r._id === action.payload?._id); if (i !== -1) state.records[i] = action.payload; state.success = "Updated successfully"; })
      .addCase(updateCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(deleteCommunication.fulfilled, (state, action) => { state.records = state.records.filter((record) => record._id !== action.payload); state.success = "Removed successfully"; })
      .addCase(deleteCommunication.rejected, (state, action) => { state.error = action.payload; })
      .addCase(fetchCircularOptions.pending, (state) => {
        state.circularOptionsLoading = true;
        state.circularError = null;
      })
      .addCase(fetchCircularOptions.fulfilled, (state, action) => {
        state.circularOptionsLoading = false;
        state.circularOptions = action.payload;
      })
      .addCase(fetchCircularOptions.rejected, (state, action) => {
        state.circularOptionsLoading = false;
        state.circularError = action.payload;
      })
      .addCase(searchCirculars.pending, (state) => {
        state.circularLoading = true;
        state.circularError = null;
      })
      .addCase(searchCirculars.fulfilled, (state, action) => {
        state.circularLoading = false;
        state.circularRecords = action.payload;
      })
      .addCase(searchCirculars.rejected, (state, action) => {
        state.circularLoading = false;
        state.circularRecords = [];
        state.circularError = action.payload;
      })
      .addCase(createCircular.pending, (state) => {
        state.circularSaving = true;
        state.circularError = null;
        state.circularSuccess = null;
      })
      .addCase(createCircular.fulfilled, (state, action) => {
        state.circularSaving = false;
        state.circularSuccess = action.payload.message;
      })
      .addCase(createCircular.rejected, (state, action) => {
        state.circularSaving = false;
        state.circularError = action.payload;
      })
      .addCase(updateCircularStatus.pending, (state, action) => {
        state.circularUpdatingId = action.meta.arg.id;
        state.circularError = null;
      })
      .addCase(updateCircularStatus.fulfilled, (state, action) => {
        state.circularUpdatingId = null;
        const index = state.circularRecords.findIndex((record) => record._id === action.payload.data?._id);
        if (index !== -1) state.circularRecords[index] = action.payload.data;
        state.circularSuccess = action.payload.message;
      })
      .addCase(updateCircularStatus.rejected, (state, action) => {
        state.circularUpdatingId = null;
        state.circularError = action.payload;
      })
      .addCase(deleteCircular.pending, (state, action) => {
        state.circularDeletingId = action.meta.arg;
        state.circularError = null;
      })
      .addCase(deleteCircular.fulfilled, (state, action) => {
        state.circularDeletingId = null;
        state.circularRecords = state.circularRecords.filter((record) => record._id !== action.payload.id);
        state.circularSuccess = action.payload.message;
      })
      .addCase(deleteCircular.rejected, (state, action) => {
        state.circularDeletingId = null;
        state.circularError = action.payload;
      })
      .addCase(searchPopups.pending, (state) => {
        state.popupLoading = true;
        state.popupError = null;
      })
      .addCase(searchPopups.fulfilled, (state, action) => {
        state.popupLoading = false;
        state.popupRecords = action.payload;
      })
      .addCase(searchPopups.rejected, (state, action) => {
        state.popupLoading = false;
        state.popupRecords = [];
        state.popupError = action.payload;
      })
      .addCase(createPopup.pending, (state) => {
        state.popupSaving = true;
        state.popupError = null;
        state.popupSuccess = null;
      })
      .addCase(createPopup.fulfilled, (state, action) => {
        state.popupSaving = false;
        state.popupSuccess = action.payload.message;
      })
      .addCase(createPopup.rejected, (state, action) => {
        state.popupSaving = false;
        state.popupError = action.payload;
      })
      .addCase(updatePopup.pending, (state, action) => {
        state.popupSaving = true;
        state.popupUpdatingId = action.meta.arg.id;
        state.popupError = null;
        state.popupSuccess = null;
      })
      .addCase(updatePopup.fulfilled, (state, action) => {
        state.popupSaving = false;
        state.popupUpdatingId = null;
        const index = state.popupRecords.findIndex((record) => record._id === action.payload.data?._id);
        if (index !== -1) state.popupRecords[index] = action.payload.data;
        state.popupSuccess = action.payload.message;
      })
      .addCase(updatePopup.rejected, (state, action) => {
        state.popupSaving = false;
        state.popupUpdatingId = null;
        state.popupError = action.payload;
      })
      .addCase(deletePopup.pending, (state, action) => {
        state.popupDeletingId = action.meta.arg;
        state.popupError = null;
      })
      .addCase(deletePopup.fulfilled, (state, action) => {
        state.popupDeletingId = null;
        state.popupRecords = state.popupRecords.filter((record) => record._id !== action.payload.id);
        state.popupSuccess = action.payload.message;
      })
      .addCase(deletePopup.rejected, (state, action) => {
        state.popupDeletingId = null;
        state.popupError = action.payload;
      })
      .addCase(fetchHomeContentOptions.pending, (state) => {
        state.homeContentOptionsLoading = true;
        state.homeContentError = null;
      })
      .addCase(fetchHomeContentOptions.fulfilled, (state, action) => {
        state.homeContentOptionsLoading = false;
        state.homeContentOptions = action.payload;
      })
      .addCase(fetchHomeContentOptions.rejected, (state, action) => {
        state.homeContentOptionsLoading = false;
        state.homeContentError = action.payload;
      })
      .addCase(fetchHomeContent.pending, (state, action) => {
        state.homeContentLoading = true;
        state.homeContentError = null;
        state.homeContentRequestId = action.meta.requestId;
      })
      .addCase(fetchHomeContent.fulfilled, (state, action) => {
        if (state.homeContentRequestId !== action.meta.requestId) return;
        state.homeContentLoading = false;
        state.homeContentRequestId = null;
        state.homeContentRecords = action.payload;
      })
      .addCase(fetchHomeContent.rejected, (state, action) => {
        if (state.homeContentRequestId !== action.meta.requestId) return;
        state.homeContentLoading = false;
        state.homeContentRequestId = null;
        state.homeContentRecords = [];
        state.homeContentError = action.payload;
      })
      .addCase(createHomeContent.pending, (state) => {
        state.homeContentSaving = true;
        state.homeContentError = null;
        state.homeContentSuccess = null;
      })
      .addCase(createHomeContent.fulfilled, (state, action) => {
        state.homeContentSaving = false;
        state.homeContentSuccess = action.payload.message;
      })
      .addCase(createHomeContent.rejected, (state, action) => {
        state.homeContentSaving = false;
        state.homeContentError = action.payload;
      })
      .addCase(updateHomeContent.pending, (state, action) => {
        state.homeContentSaving = true;
        state.homeContentUpdatingId = action.meta.arg.id;
        state.homeContentError = null;
        state.homeContentSuccess = null;
      })
      .addCase(updateHomeContent.fulfilled, (state, action) => {
        state.homeContentSaving = false;
        state.homeContentUpdatingId = null;
        const index = state.homeContentRecords.findIndex((record) => record._id === action.payload.data?._id);
        if (index !== -1) state.homeContentRecords[index] = action.payload.data;
        state.homeContentSuccess = action.payload.message;
      })
      .addCase(updateHomeContent.rejected, (state, action) => {
        state.homeContentSaving = false;
        state.homeContentUpdatingId = null;
        state.homeContentError = action.payload;
      })
      .addCase(updateHomeContentActive.pending, (state, action) => {
        state.homeContentUpdatingId = action.meta.arg.id;
        state.homeContentError = null;
      })
      .addCase(updateHomeContentActive.fulfilled, (state, action) => {
        state.homeContentUpdatingId = null;
        const index = state.homeContentRecords.findIndex((record) => record._id === action.payload.data?._id);
        if (index !== -1) state.homeContentRecords[index] = action.payload.data;
        state.homeContentSuccess = action.payload.message;
      })
      .addCase(updateHomeContentActive.rejected, (state, action) => {
        state.homeContentUpdatingId = null;
        state.homeContentError = action.payload;
      })
      .addCase(deleteHomeContent.pending, (state, action) => {
        state.homeContentDeletingId = action.meta.arg;
        state.homeContentError = null;
      })
      .addCase(deleteHomeContent.fulfilled, (state, action) => {
        state.homeContentDeletingId = null;
        state.homeContentRecords = state.homeContentRecords.filter((record) => record._id !== action.payload.id);
        state.homeContentSuccess = action.payload.message;
      })
      .addCase(deleteHomeContent.rejected, (state, action) => {
        state.homeContentDeletingId = null;
        state.homeContentError = action.payload;
      })
      .addCase(fetchSmsStudentUsernameOptions.pending, (state) => {
        state.smsStudentUsernameOptionsLoading = true;
        state.smsStudentUsernameError = null;
      })
      .addCase(fetchSmsStudentUsernameOptions.fulfilled, (state, action) => {
        state.smsStudentUsernameOptionsLoading = false;
        state.smsStudentUsernameOptions = action.payload;
      })
      .addCase(fetchSmsStudentUsernameOptions.rejected, (state, action) => {
        state.smsStudentUsernameOptionsLoading = false;
        state.smsStudentUsernameError = action.payload;
      })
      .addCase(searchSmsStudentUsernames.pending, (state, action) => {
        state.smsStudentUsernameLoading = true;
        state.smsStudentUsernameError = null;
        state.smsStudentUsernameRequestId = action.meta.requestId;
      })
      .addCase(searchSmsStudentUsernames.fulfilled, (state, action) => {
        if (state.smsStudentUsernameRequestId !== action.meta.requestId) return;
        state.smsStudentUsernameLoading = false;
        state.smsStudentUsernameRequestId = null;
        state.smsStudentUsernameRecords = action.payload;
      })
      .addCase(searchSmsStudentUsernames.rejected, (state, action) => {
        if (state.smsStudentUsernameRequestId !== action.meta.requestId) return;
        state.smsStudentUsernameLoading = false;
        state.smsStudentUsernameRequestId = null;
        state.smsStudentUsernameRecords = [];
        state.smsStudentUsernameError = action.payload;
      })
      .addCase(sendSmsStudentUsernames.pending, (state) => {
        state.smsStudentUsernameSending = true;
        state.smsStudentUsernameError = null;
        state.smsStudentUsernameSuccess = null;
      })
      .addCase(sendSmsStudentUsernames.fulfilled, (state, action) => {
        state.smsStudentUsernameSending = false;
        state.smsStudentUsernameSuccess = action.payload.message;
      })
      .addCase(sendSmsStudentUsernames.rejected, (state, action) => {
        state.smsStudentUsernameSending = false;
        state.smsStudentUsernameError = action.payload;
      })
      .addCase(fetchSmsStaffUsernameOptions.pending, (state) => {
        state.smsStaffUsernameOptionsLoading = true;
        state.smsStaffUsernameError = null;
      })
      .addCase(fetchSmsStaffUsernameOptions.fulfilled, (state, action) => {
        state.smsStaffUsernameOptionsLoading = false;
        state.smsStaffUsernameOptions = action.payload;
      })
      .addCase(fetchSmsStaffUsernameOptions.rejected, (state, action) => {
        state.smsStaffUsernameOptionsLoading = false;
        state.smsStaffUsernameError = action.payload;
      })
      .addCase(searchSmsStaffUsernames.pending, (state, action) => {
        state.smsStaffUsernameLoading = true;
        state.smsStaffUsernameError = null;
        state.smsStaffUsernameRequestId = action.meta.requestId;
      })
      .addCase(searchSmsStaffUsernames.fulfilled, (state, action) => {
        if (state.smsStaffUsernameRequestId !== action.meta.requestId) return;
        state.smsStaffUsernameLoading = false;
        state.smsStaffUsernameRequestId = null;
        state.smsStaffUsernameRecords = action.payload;
      })
      .addCase(searchSmsStaffUsernames.rejected, (state, action) => {
        if (state.smsStaffUsernameRequestId !== action.meta.requestId) return;
        state.smsStaffUsernameLoading = false;
        state.smsStaffUsernameRequestId = null;
        state.smsStaffUsernameRecords = [];
        state.smsStaffUsernameError = action.payload;
      })
      .addCase(sendSmsStaffUsernames.pending, (state) => {
        state.smsStaffUsernameSending = true;
        state.smsStaffUsernameError = null;
        state.smsStaffUsernameSuccess = null;
      })
      .addCase(sendSmsStaffUsernames.fulfilled, (state, action) => {
        state.smsStaffUsernameSending = false;
        state.smsStaffUsernameSuccess = action.payload.message;
      })
      .addCase(sendSmsStaffUsernames.rejected, (state, action) => {
        state.smsStaffUsernameSending = false;
        state.smsStaffUsernameError = action.payload;
      })
      .addCase(fetchAcademicCalendar.pending, (state) => {
        state.academicCalendarLoading = true;
        state.academicCalendarError = null;
      })
      .addCase(fetchAcademicCalendar.fulfilled, (state, action) => {
        state.academicCalendarLoading = false;
        state.academicCalendarEntries = action.payload;
      })
      .addCase(fetchAcademicCalendar.rejected, (state, action) => {
        state.academicCalendarLoading = false;
        state.academicCalendarError = action.payload;
      })
      .addCase(fetchBirthdayStudents.pending, (state) => {
        state.birthdayLoading = true;
        state.birthdayError = null;
      })
      .addCase(fetchBirthdayStudents.fulfilled, (state, action) => {
        state.birthdayLoading = false;
        state.birthdayStudents = action.payload;
      })
      .addCase(fetchBirthdayStudents.rejected, (state, action) => {
        state.birthdayLoading = false;
        state.birthdayError = action.payload;
      })
      .addCase(sendBirthdayMessage.pending, (state) => {
        state.birthdaySending = true;
        state.birthdayError = null;
        state.birthdaySuccess = null;
      })
      .addCase(sendBirthdayMessage.fulfilled, (state, action) => {
        state.birthdaySending = false;
        state.birthdaySuccess = action.payload.message;
      })
      .addCase(sendBirthdayMessage.rejected, (state, action) => {
        state.birthdaySending = false;
        state.birthdayError = action.payload;
      })
      .addCase(fetchGalleryImages.pending, (state) => {
        state.galleryLoading = true;
        state.galleryError = null;
      })
      .addCase(fetchGalleryImages.fulfilled, (state, action) => {
        state.galleryLoading = false;
        state.galleryImages = action.payload;
      })
      .addCase(fetchGalleryImages.rejected, (state, action) => {
        state.galleryLoading = false;
        state.galleryError = action.payload;
      })
      .addCase(uploadGalleryImage.pending, (state) => {
        state.galleryUploading = true;
        state.galleryError = null;
        state.gallerySuccess = null;
      })
      .addCase(uploadGalleryImage.fulfilled, (state, action) => {
        state.galleryUploading = false;
        state.galleryImages = [action.payload.data, ...state.galleryImages];
        state.gallerySuccess = action.payload.message;
      })
      .addCase(uploadGalleryImage.rejected, (state, action) => {
        state.galleryUploading = false;
        state.galleryError = action.payload;
      })
      .addCase(deleteGalleryImage.pending, (state, action) => {
        state.galleryDeletingId = action.meta.arg;
        state.galleryError = null;
        state.gallerySuccess = null;
      })
      .addCase(deleteGalleryImage.fulfilled, (state, action) => {
        state.galleryDeletingId = null;
        state.galleryImages = state.galleryImages.filter((image) => image._id !== action.payload.id);
        state.gallerySuccess = action.payload.message;
      })
      .addCase(deleteGalleryImage.rejected, (state, action) => {
        state.galleryDeletingId = null;
        state.galleryError = action.payload;
      })
      .addCase(fetchHobbyGroupOptions.pending, (state) => {
        state.hobbyGroupOptionsLoading = true;
        state.hobbyGroupError = null;
      })
      .addCase(fetchHobbyGroupOptions.fulfilled, (state, action) => {
        state.hobbyGroupOptionsLoading = false;
        state.hobbyGroupOptions = action.payload;
      })
      .addCase(fetchHobbyGroupOptions.rejected, (state, action) => {
        state.hobbyGroupOptionsLoading = false;
        state.hobbyGroupError = action.payload;
      })
      .addCase(searchHobbyGroupStudents.pending, (state, action) => {
        state.hobbyGroupStudentSearchLoading = true;
        state.hobbyGroupError = null;
        state.hobbyGroupStudentSearchRequestId = action.meta.requestId;
      })
      .addCase(searchHobbyGroupStudents.fulfilled, (state, action) => {
        if (state.hobbyGroupStudentSearchRequestId !== action.meta.requestId) return;
        state.hobbyGroupStudentSearchLoading = false;
        state.hobbyGroupStudents = action.payload;
      })
      .addCase(searchHobbyGroupStudents.rejected, (state, action) => {
        if (state.hobbyGroupStudentSearchRequestId !== action.meta.requestId) return;
        state.hobbyGroupStudentSearchLoading = false;
        state.hobbyGroupError = action.payload;
      })
      .addCase(fetchHobbyGroupMembers.pending, (state) => {
        state.hobbyGroupMembersLoading = true;
        state.hobbyGroupError = null;
      })
      .addCase(fetchHobbyGroupMembers.fulfilled, (state, action) => {
        state.hobbyGroupMembersLoading = false;
        state.hobbyGroupMembers = action.payload;
      })
      .addCase(fetchHobbyGroupMembers.rejected, (state, action) => {
        state.hobbyGroupMembersLoading = false;
        state.hobbyGroupError = action.payload;
      })
      .addCase(createHobbyGroupMember.pending, (state) => {
        state.hobbyGroupMemberSaving = true;
        state.hobbyGroupError = null;
        state.hobbyGroupSuccess = null;
      })
      .addCase(createHobbyGroupMember.fulfilled, (state, action) => {
        state.hobbyGroupMemberSaving = false;
        state.hobbyGroupSuccess = action.payload.message;
      })
      .addCase(createHobbyGroupMember.rejected, (state, action) => {
        state.hobbyGroupMemberSaving = false;
        state.hobbyGroupError = action.payload;
      })
      .addCase(updateHobbyGroupMemberStatus.pending, (state) => {
        state.hobbyGroupMemberSaving = true;
        state.hobbyGroupError = null;
        state.hobbyGroupSuccess = null;
      })
      .addCase(updateHobbyGroupMemberStatus.fulfilled, (state, action) => {
        state.hobbyGroupMemberSaving = false;
        state.hobbyGroupSuccess = action.payload.message;
      })
      .addCase(updateHobbyGroupMemberStatus.rejected, (state, action) => {
        state.hobbyGroupMemberSaving = false;
        state.hobbyGroupError = action.payload;
      })
      .addCase(deleteHobbyGroupMember.pending, (state, action) => {
        state.hobbyGroupMemberDeletingId = action.meta.arg;
        state.hobbyGroupError = null;
        state.hobbyGroupSuccess = null;
      })
      .addCase(deleteHobbyGroupMember.fulfilled, (state, action) => {
        state.hobbyGroupMemberDeletingId = null;
        state.hobbyGroupMembers = state.hobbyGroupMembers.filter((record) => record._id !== action.payload.id);
        state.hobbyGroupSuccess = action.payload.message;
      })
      .addCase(deleteHobbyGroupMember.rejected, (state, action) => {
        state.hobbyGroupMemberDeletingId = null;
        state.hobbyGroupError = action.payload;
      })
      .addCase(fetchHolidays.pending, (state) => {
        state.holidayLoading = true;
        state.holidayError = null;
      })
      .addCase(fetchHolidays.fulfilled, (state, action) => {
        state.holidayLoading = false;
        state.holidayRecords = action.payload;
      })
      .addCase(fetchHolidays.rejected, (state, action) => {
        state.holidayLoading = false;
        state.holidayError = action.payload;
      })
      .addCase(createHoliday.pending, (state) => {
        state.holidaySaving = true;
        state.holidayError = null;
        state.holidaySuccess = null;
      })
      .addCase(createHoliday.fulfilled, (state, action) => {
        state.holidaySaving = false;
        state.holidaySuccess = action.payload.message;
      })
      .addCase(createHoliday.rejected, (state, action) => {
        state.holidaySaving = false;
        state.holidayError = action.payload;
      })
      .addCase(updateHoliday.pending, (state) => {
        state.holidaySaving = true;
        state.holidayError = null;
        state.holidaySuccess = null;
      })
      .addCase(updateHoliday.fulfilled, (state, action) => {
        state.holidaySaving = false;
        state.holidaySuccess = action.payload.message;
      })
      .addCase(updateHoliday.rejected, (state, action) => {
        state.holidaySaving = false;
        state.holidayError = action.payload;
      })
      .addCase(updateHolidayStatus.pending, (state) => {
        state.holidaySaving = true;
        state.holidayError = null;
        state.holidaySuccess = null;
      })
      .addCase(updateHolidayStatus.fulfilled, (state, action) => {
        state.holidaySaving = false;
        state.holidaySuccess = action.payload.message;
      })
      .addCase(updateHolidayStatus.rejected, (state, action) => {
        state.holidaySaving = false;
        state.holidayError = action.payload;
      })
      .addCase(deleteHoliday.pending, (state, action) => {
        state.holidayDeletingId = action.meta.arg;
        state.holidayError = null;
        state.holidaySuccess = null;
      })
      .addCase(deleteHoliday.fulfilled, (state, action) => {
        state.holidayDeletingId = null;
        state.holidayRecords = state.holidayRecords.filter((record) => record._id !== action.payload.id);
        state.holidaySuccess = action.payload.message;
      })
      .addCase(deleteHoliday.rejected, (state, action) => {
        state.holidayDeletingId = null;
        state.holidayError = action.payload;
      })
      .addCase(fetchEvents.pending, (state) => {
        state.eventLoading = true;
        state.eventError = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.eventLoading = false;
        state.eventRecords = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.eventLoading = false;
        state.eventError = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.eventError = action.payload;
      })
      .addCase(createEvent.pending, (state) => {
        state.eventSaving = true;
        state.eventError = null;
        state.eventSuccess = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.eventSaving = false;
        state.eventSuccess = action.payload.message;
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.eventSaving = false;
        state.eventError = action.payload;
      })
      .addCase(updateEvent.pending, (state) => {
        state.eventSaving = true;
        state.eventError = null;
        state.eventSuccess = null;
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        state.eventSaving = false;
        state.eventSuccess = action.payload.message;
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.eventSaving = false;
        state.eventError = action.payload;
      })
      .addCase(updateEventStatus.pending, (state) => {
        state.eventSaving = true;
        state.eventError = null;
        state.eventSuccess = null;
      })
      .addCase(updateEventStatus.fulfilled, (state, action) => {
        state.eventSaving = false;
        state.eventSuccess = action.payload.message;
      })
      .addCase(updateEventStatus.rejected, (state, action) => {
        state.eventSaving = false;
        state.eventError = action.payload;
      })
      .addCase(deleteEvent.pending, (state, action) => {
        state.eventDeletingId = action.meta.arg;
        state.eventError = null;
        state.eventSuccess = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.eventDeletingId = null;
        state.eventRecords = state.eventRecords.filter((record) => record._id !== action.payload.id);
        state.eventSuccess = action.payload.message;
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.eventDeletingId = null;
        state.eventError = action.payload;
      })
      .addCase(sendCommunication.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(sendCommunication.fulfilled, (state, action) => { state.saving = false; state.records = [action.payload, ...state.records]; state.success = "Message queued successfully"; })
      .addCase(sendCommunication.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(fetchCommunicationStats.fulfilled, (state, action) => { state.stats = action.payload; })
      .addCase(processScheduledMessages.fulfilled, (state, action) => { state.success = action.payload?.message || "Scheduled messages processed"; })
      .addCase(updateCommunicationStatus.fulfilled, (state, action) => { const i = state.records.findIndex((r) => r._id === action.payload?._id); if (i !== -1) state.records[i] = action.payload; });
    builder
      .addCase(fetchGroupMessageOptions.pending, (state) => {
        state.groupMessageOptionsLoading = true;
        state.groupMessageError = null;
      })
      .addCase(fetchGroupMessageOptions.fulfilled, (state, action) => {
        state.groupMessageOptionsLoading = false;
        state.groupMessageOptions = action.payload || { roles: [], classes: [], sections: [], templates: [] };
      })
      .addCase(fetchGroupMessageOptions.rejected, (state, action) => {
        state.groupMessageOptionsLoading = false;
        state.groupMessageError = action.payload;
      })
      .addCase(sendGroupMessage.pending, (state) => {
        state.groupMessageSending = true;
        state.groupMessageError = null;
        state.groupMessageSuccess = null;
      })
      .addCase(sendGroupMessage.fulfilled, (state, action) => {
        state.groupMessageSending = false;
        state.groupMessageSuccess = action.payload.message;
      })
      .addCase(sendGroupMessage.rejected, (state, action) => {
        state.groupMessageSending = false;
        state.groupMessageError = action.payload;
      });
    builder
      .addCase(fetchParticularStudentOptions.pending, (state) => {
        state.particularStudentOptionsLoading = true;
        state.particularStudentOptionsError = null;
      })
      .addCase(fetchParticularStudentOptions.fulfilled, (state, action) => {
        state.particularStudentOptionsLoading = false;
        state.particularStudentOptions = action.payload || { templates: [] };
      })
      .addCase(fetchParticularStudentOptions.rejected, (state, action) => {
        state.particularStudentOptionsLoading = false;
        state.particularStudentOptionsError = action.payload;
      })
      .addCase(searchParticularStudents.pending, (state, action) => {
        state.particularStudentSearchLoading = true;
        state.particularStudentSearchError = null;
        state.particularStudentSearchRequestId = action.meta.requestId;
      })
      .addCase(searchParticularStudents.fulfilled, (state, action) => {
        if (state.particularStudentSearchRequestId !== action.meta.requestId) return;
        state.particularStudentSearchLoading = false;
        state.particularStudentStudents = action.payload.students;
      })
      .addCase(searchParticularStudents.rejected, (state, action) => {
        if (state.particularStudentSearchRequestId !== action.meta.requestId) return;
        state.particularStudentSearchLoading = false;
        state.particularStudentSearchError = action.payload;
      })
      .addCase(sendParticularStudentMessage.pending, (state) => {
        state.particularStudentSending = true;
        state.particularStudentMessageError = null;
        state.particularStudentMessageSuccess = null;
      })
      .addCase(sendParticularStudentMessage.fulfilled, (state, action) => {
        state.particularStudentSending = false;
        state.particularStudentMessageSuccess = action.payload.message;
      })
      .addCase(sendParticularStudentMessage.rejected, (state, action) => {
        state.particularStudentSending = false;
        state.particularStudentMessageError = action.payload;
      });
    builder
      .addCase(fetchParticularStaffOptions.pending, (state) => {
        state.particularStaffOptionsLoading = true;
        state.particularStaffOptionsError = null;
      })
      .addCase(fetchParticularStaffOptions.fulfilled, (state, action) => {
        state.particularStaffOptionsLoading = false;
        state.particularStaffOptions = action.payload || { templates: [] };
      })
      .addCase(fetchParticularStaffOptions.rejected, (state, action) => {
        state.particularStaffOptionsLoading = false;
        state.particularStaffOptionsError = action.payload;
      })
      .addCase(searchParticularStaff.pending, (state, action) => {
        state.particularStaffSearchLoading = true;
        state.particularStaffSearchError = null;
        state.particularStaffSearchRequestId = action.meta.requestId;
      })
      .addCase(searchParticularStaff.fulfilled, (state, action) => {
        if (state.particularStaffSearchRequestId !== action.meta.requestId) return;
        state.particularStaffSearchLoading = false;
        state.particularStaff = action.payload.staff;
      })
      .addCase(searchParticularStaff.rejected, (state, action) => {
        if (state.particularStaffSearchRequestId !== action.meta.requestId) return;
        state.particularStaffSearchLoading = false;
        state.particularStaffSearchError = action.payload;
      })
      .addCase(sendParticularStaffMessage.pending, (state) => {
        state.particularStaffSending = true;
        state.particularStaffMessageError = null;
        state.particularStaffMessageSuccess = null;
      })
      .addCase(sendParticularStaffMessage.fulfilled, (state, action) => {
        state.particularStaffSending = false;
        state.particularStaffMessageSuccess = action.payload.message;
      })
      .addCase(sendParticularStaffMessage.rejected, (state, action) => {
        state.particularStaffSending = false;
        state.particularStaffMessageError = action.payload;
      });
    builder
      .addCase(fetchParticularNumberSmsOptions.pending, (state) => {
        state.particularNumberSmsOptionsLoading = true;
        state.particularNumberSmsOptionsError = null;
      })
      .addCase(fetchParticularNumberSmsOptions.fulfilled, (state, action) => {
        state.particularNumberSmsOptionsLoading = false;
        state.particularNumberSmsTemplates = action.payload?.templates || [];
      })
      .addCase(fetchParticularNumberSmsOptions.rejected, (state, action) => {
        state.particularNumberSmsOptionsLoading = false;
        state.particularNumberSmsOptionsError = action.payload;
      })
      .addCase(sendParticularNumberSms.pending, (state) => {
        state.particularNumberSmsSending = true;
        state.particularNumberSmsError = null;
        state.particularNumberSmsSuccess = null;
      })
      .addCase(sendParticularNumberSms.fulfilled, (state, action) => {
        state.particularNumberSmsSending = false;
        state.particularNumberSmsSuccess = action.payload.message;
      })
      .addCase(sendParticularNumberSms.rejected, (state, action) => {
        state.particularNumberSmsSending = false;
        state.particularNumberSmsError = action.payload;
      });
    builder
      .addCase(fetchCommunicationSmsTemplateWorkspace.pending, (state) => {
        state.smsTemplateLoading = true;
        state.smsTemplateError = null;
      })
      .addCase(fetchCommunicationSmsTemplateWorkspace.fulfilled, (state, action) => {
        state.smsTemplateLoading = false;
        state.smsTemplateWorkspace = action.payload || { systemMessages: [], myTemplates: [] };
      })
      .addCase(fetchCommunicationSmsTemplateWorkspace.rejected, (state, action) => {
        state.smsTemplateLoading = false;
        state.smsTemplateError = action.payload;
      })
      .addCase(updateCommunicationSystemSmsTemplate.pending, (state) => {
        state.smsTemplateSaving = true;
        state.smsTemplateError = null;
        state.smsTemplateSuccess = null;
      })
      .addCase(updateCommunicationSystemSmsTemplate.fulfilled, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateSuccess = action.payload?.message || "System SMS template updated.";
      })
      .addCase(updateCommunicationSystemSmsTemplate.rejected, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateError = action.payload;
      })
      .addCase(createCommunicationSmsTemplate.pending, (state) => {
        state.smsTemplateSaving = true;
        state.smsTemplateError = null;
        state.smsTemplateSuccess = null;
      })
      .addCase(createCommunicationSmsTemplate.fulfilled, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateSuccess = action.payload.message;
      })
      .addCase(createCommunicationSmsTemplate.rejected, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateError = action.payload;
      })
      .addCase(updateCommunicationSmsTemplate.pending, (state) => {
        state.smsTemplateSaving = true;
        state.smsTemplateError = null;
        state.smsTemplateSuccess = null;
      })
      .addCase(updateCommunicationSmsTemplate.fulfilled, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateSuccess = action.payload.message;
      })
      .addCase(updateCommunicationSmsTemplate.rejected, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateError = action.payload;
      })
      .addCase(deleteCommunicationSmsTemplate.pending, (state) => {
        state.smsTemplateSaving = true;
        state.smsTemplateError = null;
        state.smsTemplateSuccess = null;
      })
      .addCase(deleteCommunicationSmsTemplate.fulfilled, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateSuccess = action.payload.message;
      })
      .addCase(deleteCommunicationSmsTemplate.rejected, (state, action) => {
        state.smsTemplateSaving = false;
        state.smsTemplateError = action.payload;
      });
    builder
      .addCase(sendParticularEmail.pending, (state) => {
        state.particularEmailSending = true;
        state.particularEmailError = null;
        state.particularEmailSuccess = null;
      })
      .addCase(sendParticularEmail.fulfilled, (state, action) => {
        state.particularEmailSending = false;
        state.particularEmailSuccess = action.payload.message;
      })
      .addCase(sendParticularEmail.rejected, (state, action) => {
        state.particularEmailSending = false;
        state.particularEmailError = action.payload;
      })
      .addCase(fetchParticularEmailLogs.pending, (state) => {
        state.particularEmailLogsLoading = true;
        state.particularEmailLogsError = null;
      })
      .addCase(fetchParticularEmailLogs.fulfilled, (state, action) => {
        state.particularEmailLogsLoading = false;
        state.particularEmailLogs = action.payload;
      })
      .addCase(fetchParticularEmailLogs.rejected, (state, action) => {
        state.particularEmailLogsLoading = false;
        state.particularEmailLogsError = action.payload;
      });
  },
});

export const {
  clearCommunicationNotice,
  clearHolidayNotice,
  clearEventNotice,
  clearAcademicCalendarError,
  clearBirthdayNotice,
  clearGalleryNotice,
  clearHobbyGroupNotice,
  clearCircularNotice,
  clearPopupNotice,
  clearHomeContentNotice,
  clearGroupMessageNotice,
  clearParticularStudentMessageNotice,
  clearParticularStaffMessageNotice,
  clearParticularNumberSmsNotice,
  clearCommunicationSmsTemplateNotice,
  clearParticularEmailNotice,
  clearSmsStudentUsernameNotice,
  clearSmsStaffUsernameNotice,
} = slice.actions;
export default slice.reducer;