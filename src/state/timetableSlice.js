import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
    },
  };
};

export const fetchTimetable = createAsyncThunk("timetable/fetch", async (arg, { rejectWithValue }) => {
  try {
    const resource = typeof arg === "string" ? arg : arg.resource;
    const params = typeof arg === "object" && arg?.params ? arg.params : undefined;
    const response = await axios.get(`${baseUrl}/timetable-resource/${resource}`, { ...config(), params });
    return { resource, records: response.data.data || [], summary: response.data.summary || {} };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load timetable records");
  }
});

export const fetchSubjectRequirementOptions = createAsyncThunk(
  "timetable/fetchSubjectRequirementOptions",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [configsRes, classesRes, sectionsRes, subjectsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/timetable-resource/configurations`, reqConfig),
        axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
        axios.get(`${baseUrl}/sections`, reqConfig),
        axios.get(`${baseUrl}/subject/fetch-all`, reqConfig),
      ]);

      return {
        configurations: configsRes.status === "fulfilled" ? configsRes.value.data?.data || [] : [],
        classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
        sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
        subjects: subjectsRes.status === "fulfilled" ? subjectsRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load subject requirement options");
    }
  }
);

export const fetchTeacherWorkloadData = createAsyncThunk(
  "timetable/fetchTeacherWorkloadData",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [hrStaffRes, teachersRes, workloadRes, configsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/human-resource/manage-staff`, { ...reqConfig, params: { status: "Active" } }),
        axios.get(`${baseUrl}/teacher/fetch-with-query`, reqConfig),
        axios.get(`${baseUrl}/timetable-resource/teacher-workload`, reqConfig),
        axios.get(`${baseUrl}/timetable-resource/configurations`, reqConfig),
      ]);

      const hrStaff = hrStaffRes.status === "fulfilled" ? hrStaffRes.value.data?.data || [] : [];
      const hrTeachers = hrStaff
        .filter((staff) => {
          const role = String(staff.data?.staffRole || "").toLowerCase();
          const designation = String(staff.data?.designation || "").toLowerCase();
          return role.includes("teacher") || designation.includes("teacher");
        })
        .map((staff) => ({
          _id: staff._id,
          name: staff.data?.name || "-",
          username: staff.data?.username || staff.data?.email || "-",
          staffRole: staff.data?.staffRole || "",
          designation: staff.data?.designation || "",
        }));

      const legacyTeachers = (teachersRes.status === "fulfilled" ? teachersRes.value.data?.data || [] : []).map(
        (t) => ({
          _id: t._id,
          name: t.name || "-",
          username: t.username || t.employeeCode || t.email || "-",
        })
      );

      const seen = new Set(hrTeachers.map((t) => `${t.name.toLowerCase()}|${t.username.toLowerCase()}`));
      const mergedTeachers = [
        ...hrTeachers,
        ...legacyTeachers.filter((t) => !seen.has(`${t.name.toLowerCase()}|${t.username.toLowerCase()}`)),
      ];

      return {
        teachers: mergedTeachers,
        workloadRecords: workloadRes.status === "fulfilled" ? workloadRes.value.data?.data || [] : [],
        configurations: configsRes.status === "fulfilled" ? configsRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load teacher workload data");
    }
  }
);

export const fetchGenerateTimetableData = createAsyncThunk(
  "timetable/fetchGenerateTimetableData",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [configsRes, generatedRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/timetable-resource/configurations`, reqConfig),
        axios.get(`${baseUrl}/timetable-resource/generate`, reqConfig),
      ]);

      return {
        configurations: configsRes.status === "fulfilled" ? configsRes.value.data?.data || [] : [],
        generated: generatedRes.status === "fulfilled" ? generatedRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load generated timetables");
    }
  }
);

export const fetchActiveTimetableOptions = createAsyncThunk(
  "timetable/fetchActiveTimetableOptions",
  async (_, { rejectWithValue }) => {
    try {
      const reqConfig = config();
      const [classesRes, sectionsRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/class/fetch-all`, reqConfig),
        axios.get(`${baseUrl}/sections`, reqConfig),
      ]);

      return {
        classes: classesRes.status === "fulfilled" ? classesRes.value.data?.data || [] : [],
        sections: sectionsRes.status === "fulfilled" ? sectionsRes.value.data?.data || [] : [],
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load class and section options");
    }
  }
);

export const fetchActiveTimetable = createAsyncThunk(
  "timetable/fetchActiveTimetable",
  async ({ classId, sectionId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/timetable-resource/active-timetable`, {
        ...config(),
        params: { classId, sectionId },
      });
      return response.data?.data || { found: false, slots: [] };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load active timetable");
    }
  }
);

export const fetchStudentTimetableOptions = createAsyncThunk(
  "timetable/fetchStudentTimetableOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/student-timetable/options`, config());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load student timetable options");
    }
  }
);

export const fetchStudentTimetable = createAsyncThunk(
  "timetable/fetchStudentTimetable",
  async ({ classId, sectionId }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/student-timetable/${classId}`, {
        ...config(),
        params: sectionId ? { sectionId } : undefined,
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load student timetable");
    }
  }
);

export const fetchTeacherTimetable = createAsyncThunk(
  "timetable/fetchTeacherTimetable",
  async (teacherId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/student-timetable/teachers/${teacherId}`, config());
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load teacher timetable");
    }
  }
);

export const saveStudentTimetableSlot = createAsyncThunk(
  "timetable/saveStudentTimetableSlot",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = id
        ? await axios.put(`${baseUrl}/student-timetable/slots/${id}`, data, config())
        : await axios.post(`${baseUrl}/student-timetable/slots`, data, config());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save timetable entry");
    }
  }
);

export const deleteStudentTimetableSlot = createAsyncThunk(
  "timetable/deleteStudentTimetableSlot",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${baseUrl}/student-timetable/slots/${id}`, config());
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to remove timetable entry");
    }
  }
);

export const createTimetable = createAsyncThunk("timetable/create", async ({ resource, data }, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${baseUrl}/timetable-resource/${resource}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Saved successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to save timetable record");
  }
});

export const updateTimetable = createAsyncThunk("timetable/update", async ({ resource, id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${baseUrl}/timetable-resource/${resource}/${id}`, data, config());
    return { resource, record: response.data.data, message: response.data.message || "Updated successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to update timetable record");
  }
});

export const deleteTimetable = createAsyncThunk("timetable/delete", async ({ resource, id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(`${baseUrl}/timetable-resource/${resource}/${id}`, config());
    return { resource, id, message: response.data.message || "Removed successfully" };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to remove timetable record");
  }
});

const slice = createSlice({
  name: "timetable",
  initialState: {
    resource: "",
    records: [],
    recordsByResource: {},
    summary: {},
    options: {
      classes: [],
      sections: [],
      subjects: [],
      teachers: [],
    },
    activeTimetable: null,
    activeTimetableLoading: false,
    studentTimetableOptions: { classSections: [], periods: [], subjects: [], teachers: [], days: [] },
    studentSchedule: null,
    teacherSchedule: null,
    studentTimetableOptionsLoading: false,
    studentScheduleLoading: false,
    teacherScheduleLoading: false,
    studentTimetableSaving: false,
    optionsLoading: false,
    loading: false,
    saving: false,
    error: null,
    success: null,
  },
  reducers: {
    clearTimetableNotice: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTimetable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTimetable.fulfilled, (state, action) => {
        state.loading = false;
        state.resource = action.payload.resource;
        state.records = action.payload.records;
        state.recordsByResource[action.payload.resource] = action.payload.records;
        state.summary = action.payload.summary;
      })
      .addCase(fetchTimetable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSubjectRequirementOptions.pending, (state) => {
        state.optionsLoading = true;
      })
      .addCase(fetchSubjectRequirementOptions.fulfilled, (state, action) => {
        state.optionsLoading = false;
        state.options = {
          ...state.options,
          classes: action.payload.classes,
          sections: action.payload.sections,
          subjects: action.payload.subjects,
        };
        state.recordsByResource.configurations = action.payload.configurations;
      })
      .addCase(fetchSubjectRequirementOptions.rejected, (state) => {
        state.optionsLoading = false;
      })
      .addCase(fetchTeacherWorkloadData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeacherWorkloadData.fulfilled, (state, action) => {
        state.loading = false;
        state.options = {
          ...state.options,
          teachers: action.payload.teachers,
        };
        state.recordsByResource["teacher-workload"] = action.payload.workloadRecords;
        state.recordsByResource.configurations = action.payload.configurations;
      })
      .addCase(fetchTeacherWorkloadData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchGenerateTimetableData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGenerateTimetableData.fulfilled, (state, action) => {
        state.loading = false;
        state.recordsByResource.configurations = action.payload.configurations;
        state.recordsByResource.generate = action.payload.generated;
      })
      .addCase(fetchGenerateTimetableData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchActiveTimetableOptions.fulfilled, (state, action) => {
        state.options = {
          ...state.options,
          classes: action.payload.classes,
          sections: action.payload.sections,
        };
      })
      .addCase(fetchActiveTimetable.pending, (state) => {
        state.activeTimetableLoading = true;
        state.error = null;
      })
      .addCase(fetchActiveTimetable.fulfilled, (state, action) => {
        state.activeTimetableLoading = false;
        state.activeTimetable = action.payload;
      })
      .addCase(fetchActiveTimetable.rejected, (state, action) => {
        state.activeTimetableLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchStudentTimetableOptions.pending, (state) => {
        state.studentTimetableOptionsLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentTimetableOptions.fulfilled, (state, action) => {
        state.studentTimetableOptionsLoading = false;
        state.studentTimetableOptions = action.payload;
      })
      .addCase(fetchStudentTimetableOptions.rejected, (state, action) => {
        state.studentTimetableOptionsLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchStudentTimetable.pending, (state) => {
        state.studentScheduleLoading = true;
        state.studentSchedule = null;
        state.error = null;
        state.success = null;
      })
      .addCase(fetchStudentTimetable.fulfilled, (state, action) => {
        state.studentScheduleLoading = false;
        state.studentSchedule = action.payload;
      })
      .addCase(fetchStudentTimetable.rejected, (state, action) => {
        state.studentScheduleLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchTeacherTimetable.pending, (state) => {
        state.teacherScheduleLoading = true;
        state.teacherSchedule = null;
        state.error = null;
      })
      .addCase(fetchTeacherTimetable.fulfilled, (state, action) => {
        state.teacherScheduleLoading = false;
        state.teacherSchedule = action.payload;
      })
      .addCase(fetchTeacherTimetable.rejected, (state, action) => {
        state.teacherScheduleLoading = false;
        state.error = action.payload;
      })
      .addCase(saveStudentTimetableSlot.pending, (state) => {
        state.studentTimetableSaving = true;
        state.error = null;
      })
      .addCase(saveStudentTimetableSlot.fulfilled, (state, action) => {
        state.studentTimetableSaving = false;
        const slot = action.payload.data;
        if (slot && state.studentSchedule) {
          const index = state.studentSchedule.slots.findIndex((item) => item._id === slot._id);
          if (index >= 0) state.studentSchedule.slots[index] = slot;
          else state.studentSchedule.slots.push(slot);
        }
        state.success = action.payload.message;
      })
      .addCase(saveStudentTimetableSlot.rejected, (state, action) => {
        state.studentTimetableSaving = false;
        state.error = action.payload;
      })
      .addCase(deleteStudentTimetableSlot.fulfilled, (state, action) => {
        state.studentTimetableSaving = false;
        if (state.studentSchedule) {
          state.studentSchedule.slots = state.studentSchedule.slots.filter((slot) => slot._id !== action.payload);
        }
      })
      .addCase(deleteStudentTimetableSlot.pending, (state) => {
        state.studentTimetableSaving = true;
        state.error = null;
      })
      .addCase(deleteStudentTimetableSlot.rejected, (state, action) => {
        state.studentTimetableSaving = false;
        state.error = action.payload;
      })
      .addCase(createTimetable.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createTimetable.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record, message } = action.payload;
        if (record) {
          const upsert = (list) => {
            const exists = list.some((item) => item._id === record._id);
            return exists ? list.map((item) => (item._id === record._id ? record : item)) : [record, ...list];
          };
          if (state.resource === resource) {
            state.records = upsert(state.records);
          }
          state.recordsByResource[resource] = upsert(state.recordsByResource[resource] || []);
        }
        state.success = message;
      })
      .addCase(createTimetable.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(updateTimetable.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateTimetable.fulfilled, (state, action) => {
        state.saving = false;
        const { resource, record: updated, message } = action.payload;
        if (updated?._id) {
          if (state.resource === resource) {
            state.records = state.records.map((record) => (record._id === updated._id ? updated : record));
          }
          const existing = state.recordsByResource[resource] || [];
          state.recordsByResource[resource] = existing.map((record) => (record._id === updated._id ? updated : record));
        }
        state.success = message;
      })
      .addCase(updateTimetable.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      })
      .addCase(deleteTimetable.fulfilled, (state, action) => {
        const { resource, id, message } = action.payload;
        if (state.resource === resource) {
          state.records = state.records.filter((record) => record._id !== id);
        }
        const existing = state.recordsByResource[resource] || [];
        state.recordsByResource[resource] = existing.filter((record) => record._id !== id);
        state.success = message;
      })
      .addCase(deleteTimetable.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearTimetableNotice } = slice.actions;
export default slice.reducer;
