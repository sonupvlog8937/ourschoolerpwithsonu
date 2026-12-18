import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AssignmentIndOutlinedIcon from "@mui/icons-material/AssignmentIndOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import {
  assignStudentsToStaff,
  clearBehaviourNotice,
  deleteBehaviour,
  fetchStaffStudentAssignments,
  searchStaffStudentCandidates,
} from "../../../state/behaviourSlice";

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const C = {
  orange: "#ef5a29",
  amber: "#f59e0b",
  blue: "#2563eb",
  teal: "#0d9488",
  violet: "#7c3aed",
  green: "#16a34a",
  red: "#dc2626",
  ink: "#1f2937",
  muted: "#6b7280",
  line: "#e8ebf1",
};
const R = "4px"; // single small radius used everywhere

const ROLE_CONTEXT_OPTIONS = [
  "Dorm Parent / Hostel Warden",
  "Mentor",
  "Counsellor",
];

// Each role context gets its own colour
const CONTEXT_STYLE = {
  "Dorm Parent / Hostel Warden": { color: C.orange, bg: "#fff1ec" },
  Mentor: { color: C.blue, bg: "#eaf1ff" },
  Counsellor: { color: C.teal, bg: "#e6faf7" },
};

const AVATAR_COLORS = [C.orange, C.blue, C.teal, C.violet, C.green, C.amber];

const SESSION_OPTIONS = ["2026-2027", "2025-2026"];

const initialForm = {
  staff: null,
  students: [],
  context: "Dorm Parent / Hostel Warden",
  session: "",
  note: "",
};

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

const colorFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

const fieldSx = (accent = C.orange) => ({
  "& .MuiInputBase-root": {
    fontSize: 12.5,
    borderRadius: R,
    bgcolor: "#fff",
    transition: "box-shadow .2s ease",
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: accent },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: accent,
    borderWidth: 1,
  },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${accent}22` },
});

const headCellSx = {
  fontWeight: 600,
  fontSize: 12,
  py: 1,
  whiteSpace: "nowrap",
  color: C.orange,
  bgcolor: `${C.orange}12`,
  borderBottom: `2px solid ${C.orange}55`,
};

const bodyCellSx = { fontSize: 12.5, py: 0.9, color: C.ink };

/* ------------------------------------------------------------------ */
/* Small reusable pieces (kept inside this file)                       */
/* ------------------------------------------------------------------ */
function StatTile({ icon, label, value, color }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        p: 1.25,
        border: `1px solid ${color}33`,
        borderLeft: `3px solid ${color}`,
        bgcolor: `${color}0d`,
        borderRadius: R,
        transition: "transform .2s ease, box-shadow .2s ease",
        "&:hover": { transform: "translateY(-1px)", boxShadow: `0 4px 12px ${color}22` },
      }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          display: "grid",
          placeItems: "center",
          borderRadius: R,
          bgcolor: color,
          color: "#fff",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: 11.5, color: C.muted, lineHeight: 1.2 }}>{label}</Typography>
        <Typography sx={{ fontSize: 17, fontWeight: 700, color, lineHeight: 1.25 }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function NameCell({ name, color, bold = true }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Avatar
        sx={{
          width: 24,
          height: 24,
          fontSize: 10.5,
          fontWeight: 700,
          bgcolor: `${color}1f`,
          color,
          borderRadius: R,
        }}
      >
        {initials(name)}
      </Avatar>
      <Typography sx={{ fontSize: 12.5, fontWeight: bold ? 600 : 500, color: C.ink }}>
        {name || "-"}
      </Typography>
    </Box>
  );
}

function SoftChip({ label, bg, color, variant }) {
  return (
    <Chip
      size="small"
      label={label}
      variant={variant}
      sx={{
        height: 22,
        borderRadius: R,
        fontSize: 11.5,
        fontWeight: 600,
        bgcolor: bg,
        color,
        ...(variant === "outlined" ? { borderColor: `${color}66` } : {}),
      }}
    />
  );
}

function FieldLabel({ required, children }) {
  return (
    <Typography sx={{ fontSize: 12.5, fontWeight: 600, mb: 0.5, color: C.ink }}>
      {required && (
        <Box component="span" sx={{ color: C.red, mr: 0.5 }}>
          *
        </Box>
      )}
      {children}
    </Typography>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */
export default function StaffStudent() {
  const dispatch = useDispatch();
  const {
    staffStudentData,
    staffStudentLoading,
    staffStudentCandidates,
    candidatesLoading,
    saving,
    error,
    success,
  } = useSelector((state) => state.behaviour);

  const [staffFilter, setStaffFilter] = useState("");
  const [contextFilter, setContextFilter] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [studentQuery, setStudentQuery] = useState("");
  const [localError, setLocalError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchStaffStudentAssignments({ staffId: staffFilter, context: contextFilter }));
  }, [dispatch, staffFilter, contextFilter]);

  useEffect(() => {
    if (studentQuery.trim().length < 2) return;
    const timer = setTimeout(() => {
      dispatch(searchStaffStudentCandidates(studentQuery.trim()));
    }, 250);
    return () => clearTimeout(timer);
  }, [dispatch, studentQuery]);

  const assignments = staffStudentData?.assignments || [];
  const staffList = staffStudentData?.staffList || [];

  // Quick local search over loaded assignments
  const q = search.trim().toLowerCase();
  const visibleAssignments = q
    ? assignments.filter((r) => {
        const d = r.data || {};
        return [d.staffName, d.studentName, d.admissionNo, d.className, d.section]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
    : assignments;

  // Summary numbers
  const uniqueStaff = new Set(assignments.map((r) => r.data?.staffName).filter(Boolean)).size;
  const uniqueStudents = new Set(
    assignments.map((r) => r.data?.admissionNo || r.data?.studentName).filter(Boolean)
  ).size;
  const activeCount = assignments.filter(
    (r) => (r.data?.status || r.status || "Active") === "Active"
  ).length;

  const hasFilters = Boolean(staffFilter || contextFilter || search);

  const handleResetFilters = () => {
    setStaffFilter("");
    setContextFilter("");
    setSearch("");
  };

  const refresh = () =>
    dispatch(fetchStaffStudentAssignments({ staffId: staffFilter, context: contextFilter }));

  const openAssignModal = () => {
    setForm(initialForm);
    setStudentQuery("");
    setLocalError("");
    setModalOpen(true);
  };

  const closeAssignModal = () => {
    setModalOpen(false);
    setLocalError("");
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!form.staff) {
      setLocalError("Please select a Staff Member.");
      return;
    }
    if (!form.students.length) {
      setLocalError("Please select at least one student.");
      return;
    }

    const action = await dispatch(
      assignStudentsToStaff({
        staffId: form.staff._id,
        staffName: form.staff.name,
        studentIds: form.students.map((s) => s._id),
        context: form.context,
        session: form.session,
        note: form.note.trim(),
      })
    );

    if (!action.error) {
      closeAssignModal();
      refresh();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget._id;
    setDeleteTarget(null);
    await dispatch(deleteBehaviour({ resource: "staff-student", id }));
    refresh();
  };

  return (
    <Box sx={{ p: { xs: 1.25, sm: 2 }, bgcolor: "#f1f4f9", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: R,
          overflow: "hidden",
          border: `1px solid ${C.line}`,
          bgcolor: "#ffffff",
          boxShadow: "0 1px 6px rgba(15, 23, 42, 0.05)",
        }}
      >
        {/* Banner */}
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            background: `linear-gradient(90deg, ${C.orange} 0%, ${C.amber} 100%)`,
            color: "#ffffff",
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PeopleOutlineIcon sx={{ fontSize: 20 }} />
              <Typography sx={{ fontSize: 17, fontWeight: 700 }}>
                Staff - Student Assignments
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 12, opacity: 0.95, mt: 0.25 }}>
              Staff aur students ke pastoral care assignments manage kijiye
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            onClick={openAssignModal}
            sx={{
              bgcolor: "#ffffff",
              color: C.orange,
              fontSize: 12.5,
              fontWeight: 700,
              textTransform: "none",
              borderRadius: R,
              px: 2,
              height: 34,
              boxShadow: "none",
              transition: "transform .15s ease, background-color .15s ease",
              "&:hover": { bgcolor: "#fff5f2", transform: "translateY(-1px)", boxShadow: "none" },
            }}
          >
            Assign Students
          </Button>
        </Box>

        <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          {/* Summary tiles */}
          <Grid container spacing={1.25} sx={{ mb: 2 }}>
            <Grid item xs={6} md={3}>
              <StatTile
                color={C.orange}
                label="Total assignments"
                value={assignments.length}
                icon={<AssignmentIndOutlinedIcon sx={{ fontSize: 17 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatTile
                color={C.blue}
                label="Staff members"
                value={uniqueStaff}
                icon={<BadgeOutlinedIcon sx={{ fontSize: 17 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatTile
                color={C.violet}
                label="Students"
                value={uniqueStudents}
                icon={<SchoolOutlinedIcon sx={{ fontSize: 17 }} />}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatTile
                color={C.green}
                label="Active"
                value={activeCount}
                icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />}
              />
            </Grid>
          </Grid>

          {/* Filter bar */}
          <Box
            sx={{
              p: 1.75,
              mb: 2,
              borderRadius: R,
              border: `1px solid ${C.orange}30`,
              borderTop: `3px solid ${C.orange}`,
              bgcolor: `${C.orange}08`,
            }}
          >
            <Grid container spacing={1.25} alignItems="flex-end">
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Staff member"
                  value={staffFilter}
                  onChange={(e) => setStaffFilter(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  SelectProps={{
                    displayEmpty: true,
                    MenuProps: { PaperProps: { sx: { borderRadius: R, maxHeight: 280 } } },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon sx={{ fontSize: 16, color: C.blue }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={fieldSx(C.blue)}
                >
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                    All staff
                  </MenuItem>
                  {staffList.length === 0 ? (
                    <MenuItem disabled value="__empty__" sx={{ fontSize: 12 }}>
                      No Data
                    </MenuItem>
                  ) : (
                    staffList.map((staff) => (
                      <MenuItem key={staff._id} value={staff._id} sx={{ fontSize: 12.5 }}>
                        {staff.name} ({staff.role})
                      </MenuItem>
                    ))
                  )}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Role context"
                  value={contextFilter}
                  onChange={(e) => setContextFilter(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  SelectProps={{
                    displayEmpty: true,
                    MenuProps: { PaperProps: { sx: { borderRadius: R } } },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocalOfferOutlinedIcon sx={{ fontSize: 16, color: C.teal }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={fieldSx(C.teal)}
                >
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                    All contexts
                  </MenuItem>
                  {ROLE_CONTEXT_OPTIONS.map((ctx) => (
                    <MenuItem key={ctx} value={ctx} sx={{ fontSize: 12.5 }}>
                      {ctx}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={8} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search in list"
                  placeholder="Student, Adm. no., class..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 17, color: C.violet }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setSearch("")}>
                          <CloseIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={fieldSx(C.violet)}
                />
              </Grid>

              <Grid item xs={12} sm={4} md={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<RefreshIcon sx={{ fontSize: 17 }} />}
                  onClick={handleResetFilters}
                  disabled={!hasFilters}
                  sx={{
                    textTransform: "none",
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: C.muted,
                    borderColor: "#d1d5db",
                    borderRadius: R,
                    height: 40,
                    bgcolor: "#fff",
                  }}
                >
                  Reset
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Assignments Table */}
          <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 520 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={headCellSx}>Staff</TableCell>
                  <TableCell sx={headCellSx}>Student</TableCell>
                  <TableCell sx={headCellSx}>Adm. No.</TableCell>
                  <TableCell sx={headCellSx}>Class</TableCell>
                  <TableCell sx={headCellSx}>Section</TableCell>
                  <TableCell sx={headCellSx}>Context</TableCell>
                  <TableCell sx={headCellSx}>Status</TableCell>
                  <TableCell sx={{ ...headCellSx, width: 80 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staffStudentLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={24} sx={{ color: C.orange }} />
                    </TableCell>
                  </TableRow>
                ) : visibleAssignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 0.75,
                        }}
                      >
                        <InboxOutlinedIcon sx={{ fontSize: 38, color: `${C.orange}66` }} />
                        <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.ink }}>
                          No assignments found
                        </Typography>
                        <Typography sx={{ fontSize: 12, color: "#9ca3af" }}>
                          {hasFilters
                            ? "Filters ya search badal kar dekhiye"
                            : "Upar \"Assign Students\" se naya assignment banaiye"}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleAssignments.map((record) => {
                    const d = record.data || {};
                    const statusVal = d.status || record.status || "Active";
                    const ctx = CONTEXT_STYLE[d.context] || { color: C.muted, bg: "#f3f4f6" };
                    return (
                      <TableRow
                        key={record._id}
                        hover
                        sx={{
                          transition: "background-color .15s ease",
                          "&:nth-of-type(even)": { bgcolor: "#fafbfd" },
                          "&:hover": { bgcolor: `${C.orange}0d` },
                        }}
                      >
                        <TableCell sx={bodyCellSx}>
                          <NameCell name={d.staffName} color={C.blue} />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>
                          <NameCell
                            name={d.studentName}
                            color={colorFor(d.studentName || "")}
                            bold={false}
                          />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>{d.admissionNo || "-"}</TableCell>
                        <TableCell sx={bodyCellSx}>
                          <SoftChip label={d.className || "-"} bg="#dbeafe" color="#1e40af" />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>
                          <SoftChip label={d.section || "-"} bg="#ede9fe" color="#5b21b6" />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>
                          <SoftChip label={d.context || "-"} bg={ctx.bg} color={ctx.color} />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>
                          <SoftChip
                            label={statusVal}
                            bg={statusVal === "Active" ? "#dcfce7" : "#f3f4f6"}
                            color={statusVal === "Active" ? "#166534" : "#6b7280"}
                          />
                        </TableCell>
                        <TableCell sx={bodyCellSx}>
                          <Tooltip title="Remove assignment">
                            <IconButton
                              size="small"
                              onClick={() => setDeleteTarget(record)}
                              sx={{
                                color: C.red,
                                borderRadius: R,
                                transition: "background-color .15s ease",
                                "&:hover": { bgcolor: `${C.red}14` },
                              }}
                            >
                              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {!staffStudentLoading && assignments.length > 0 && (
            <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 1 }}>
              Showing {visibleAssignments.length} of {assignments.length} assignments
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Assign Students to Staff Modal */}
      <Dialog
        open={modalOpen}
        onClose={closeAssignModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 1.75,
            background: `linear-gradient(90deg, ${C.orange} 0%, ${C.amber} 100%)`,
            color: "#ffffff",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PersonAddAltOutlinedIcon sx={{ fontSize: 19 }} />
              <Typography sx={{ fontSize: 15.5, fontWeight: 700 }}>
                Assign Students to Staff
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 11.5, opacity: 0.95, mt: 0.25 }}>
              Students ko staff member ke saath pastoral care ke liye link kijiye
            </Typography>
          </Box>
          <IconButton size="small" onClick={closeAssignModal} sx={{ color: "#ffffff" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <form onSubmit={handleAssignSubmit}>
          <DialogContent sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
            {localError && (
              <Alert severity="error" sx={{ borderRadius: R, fontSize: 12.5, py: 0 }}>
                {localError}
              </Alert>
            )}

            {/* Staff Member */}
            <Box sx={{ pt: 0.5 }}>
              <FieldLabel required>Staff Member</FieldLabel>
              <Autocomplete
                size="small"
                options={staffList}
                value={form.staff}
                onChange={(_, val) => setForm((prev) => ({ ...prev, staff: val }))}
                getOptionLabel={(opt) => (opt ? `${opt.name} (${opt.role})` : "")}
                isOptionEqualToValue={(opt, val) => opt._id === val?._id}
                ListboxProps={{ sx: { fontSize: 12.5 } }}
                slotProps={{ paper: { sx: { borderRadius: R } } }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Search and select staff"
                    sx={fieldSx(C.blue)}
                  />
                )}
              />
            </Box>

            {/* Students */}
            <Box>
              <FieldLabel required>Students</FieldLabel>
              <Autocomplete
                multiple
                size="small"
                options={studentQuery.trim().length >= 2 ? staffStudentCandidates : []}
                loading={candidatesLoading}
                value={form.students}
                onChange={(_, val) => setForm((prev) => ({ ...prev, students: val }))}
                inputValue={studentQuery}
                onInputChange={(_, val, reason) => {
                  if (reason === "input" || reason === "clear") setStudentQuery(val);
                }}
                getOptionLabel={(opt) => (opt ? `${opt.name} (${opt.admissionNo})` : "")}
                isOptionEqualToValue={(opt, val) => opt._id === val?._id}
                filterSelectedOptions
                noOptionsText={
                  studentQuery.trim().length < 2
                    ? "Type 2+ characters to search"
                    : "No matching students"
                }
                ListboxProps={{ sx: { fontSize: 12.5 } }}
                slotProps={{ paper: { sx: { borderRadius: R } } }}
                renderTags={(value, getTagProps) =>
                  value.map((opt, index) => {
                    const { key, ...tagProps } = getTagProps({ index });
                    const c = colorFor(opt.name);
                    return (
                      <Chip
                        key={key}
                        size="small"
                        label={opt.name}
                        {...tagProps}
                        sx={{
                          height: 22,
                          borderRadius: R,
                          fontSize: 11.5,
                          fontWeight: 600,
                          bgcolor: `${c}1a`,
                          color: c,
                          "& .MuiChip-deleteIcon": { color: c, fontSize: 15 },
                        }}
                      />
                    );
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Search by name or admission no."
                    sx={fieldSx(C.violet)}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {candidatesLoading ? <CircularProgress size={16} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
              <FormHelperText sx={{ mx: 0, fontSize: 11.5, color: "#9ca3af" }}>
                {form.students.length
                  ? `${form.students.length} student(s) selected`
                  : "Type 2+ characters to search"}
              </FormHelperText>
            </Box>

            {/* Role Context */}
            <Box>
              <FieldLabel>Role Context</FieldLabel>
              <ToggleButtonGroup
                exclusive
                size="small"
                fullWidth
                value={form.context}
                onChange={(_, v) => v && setForm((prev) => ({ ...prev, context: v }))}
                sx={{ flexWrap: { xs: "wrap", sm: "nowrap" } }}
              >
                {ROLE_CONTEXT_OPTIONS.map((ctx) => {
                  const s = CONTEXT_STYLE[ctx];
                  return (
                    <ToggleButton
                      key={ctx}
                      value={ctx}
                      sx={{
                        textTransform: "none",
                        fontSize: 12,
                        borderRadius: R,
                        color: C.muted,
                        transition: "all .2s ease",
                        "&.Mui-selected": {
                          bgcolor: s.bg,
                          color: s.color,
                          fontWeight: 700,
                          borderColor: `${s.color}77`,
                        },
                        "&.Mui-selected:hover": { bgcolor: s.bg },
                      }}
                    >
                      {ctx}
                    </ToggleButton>
                  );
                })}
              </ToggleButtonGroup>
            </Box>

            {/* Session */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FieldLabel>Session</FieldLabel>
                <TextField
                  select
                  fullWidth
                  size="small"
                  value={form.session}
                  onChange={(e) => setForm((prev) => ({ ...prev, session: e.target.value }))}
                  SelectProps={{
                    displayEmpty: true,
                    MenuProps: { PaperProps: { sx: { borderRadius: R } } },
                  }}
                  sx={fieldSx(C.teal)}
                >
                  <MenuItem value="" sx={{ fontSize: 12.5, color: "#9ca3af" }}>
                    Optional
                  </MenuItem>
                  {SESSION_OPTIONS.map((sess) => (
                    <MenuItem key={sess} value={sess} sx={{ fontSize: 12.5 }}>
                      {sess}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            {/* Note */}
            <Box>
              <FieldLabel>Note</FieldLabel>
              <TextField
                fullWidth
                multiline
                minRows={2}
                placeholder="Optional context or notes"
                value={form.note}
                onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                sx={fieldSx(C.amber)}
              />
            </Box>
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: "#fafbfd", borderTop: `1px solid ${C.line}` }}
          >
            <Button
              variant="outlined"
              onClick={closeAssignModal}
              sx={{
                textTransform: "none",
                fontSize: 12.5,
                color: C.muted,
                borderColor: "#d1d5db",
                borderRadius: R,
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={
                saving ? (
                  <CircularProgress size={14} sx={{ color: "#fff" }} />
                ) : (
                  <PersonAddAltOutlinedIcon sx={{ fontSize: 17 }} />
                )
              }
              sx={{
                bgcolor: C.orange,
                "&:hover": { bgcolor: C.orange, filter: "brightness(0.92)" },
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 600,
                boxShadow: "none",
                borderRadius: R,
                px: 2.25,
              }}
            >
              {saving ? "Assigning..." : "Assign"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R } }}
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700, color: C.red, pb: 0.5 }}>
          Remove assignment?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: C.ink }}>
            <b>{deleteTarget?.data?.studentName || "Student"}</b> ka{" "}
            <b>{deleteTarget?.data?.staffName || "staff"}</b> ke saath assignment hata diya jayega.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            variant="outlined"
            sx={{
              textTransform: "none",
              fontSize: 12.5,
              color: C.muted,
              borderColor: "#d1d5db",
              borderRadius: R,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            sx={{
              bgcolor: C.red,
              "&:hover": { bgcolor: C.red, filter: "brightness(0.92)" },
              textTransform: "none",
              fontSize: 12.5,
              fontWeight: 600,
              boxShadow: "none",
              borderRadius: R,
            }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearBehaviourNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearBehaviourNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}