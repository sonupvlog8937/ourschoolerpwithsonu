import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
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
  LinearProgress,
  MenuItem,
  Paper,
  Snackbar,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import {
  applyMyLeave,
  cancelMyLeave,
  clearMyProfileNotice,
  fetchMyProfile,
  updateMyProfile,
} from "../../state/myProfileSlice";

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

const TABS = [
  { label: "My Profile", color: C.orange, icon: <PersonOutlineIcon sx={{ fontSize: 17 }} /> },
  { label: "My Attendance", color: C.blue, icon: <EventAvailableOutlinedIcon sx={{ fontSize: 17 }} /> },
  { label: "My Payroll", color: C.green, icon: <PaymentsOutlinedIcon sx={{ fontSize: 17 }} /> },
  { label: "My Leave", color: C.violet, icon: <BeachAccessOutlinedIcon sx={{ fontSize: 17 }} /> },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR + 1, CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2];

const initialLeaveForm = {
  type: "Casual Leave",
  from: "",
  to: "",
  duration: "Full Day",
  reason: "",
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
  "& .Mui-disabled": { WebkitTextFillColor: C.muted },
});

const headCellSx = (accent) => ({
  fontWeight: 600,
  fontSize: 12,
  py: 1,
  whiteSpace: "nowrap",
  color: accent,
  bgcolor: `${accent}12`,
  borderBottom: `2px solid ${accent}55`,
});

const bodyCellSx = { fontSize: 12.5, py: 0.9, color: C.ink };

const rowSx = (accent) => ({
  transition: "background-color .15s ease",
  "&:nth-of-type(even)": { bgcolor: "#fafbfd" },
  "&:hover": { bgcolor: `${accent}0d` },
});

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

function SoftChip({ label, bg, color }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 22,
        borderRadius: R,
        fontSize: 11.5,
        fontWeight: 600,
        bgcolor: bg,
        color,
      }}
    />
  );
}

function SectionTitle({ title, hint, accent, children }) {
  return (
    <Box
      sx={{
        px: { xs: 2, sm: 2.5 },
        py: 1.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.25,
        borderBottom: `1px solid ${C.line}`,
        borderLeft: `3px solid ${accent}`,
      }}
    >
      <Box>
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{title}</Typography>
        {hint && <Typography sx={{ fontSize: 11.5, color: C.muted }}>{hint}</Typography>}
      </Box>
      {children}
    </Box>
  );
}

function EmptyState({ accent, title = "No data found", hint }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75 }}>
      <InboxOutlinedIcon sx={{ fontSize: 38, color: `${accent}66` }} />
      <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{title}</Typography>
      {hint && <Typography sx={{ fontSize: 12, color: "#9ca3af" }}>{hint}</Typography>}
    </Box>
  );
}

function FieldLabel({ children }) {
  return (
    <Typography sx={{ fontSize: 12.5, fontWeight: 600, mb: 0.5, color: C.ink }}>
      {children}
    </Typography>
  );
}

const leaveStatusStyle = (status) =>
  status === "Approved"
    ? { bg: "#dcfce7", color: "#166534" }
    : status === "Rejected"
      ? { bg: "#fee2e2", color: "#991b1b" }
      : { bg: "#fef3c7", color: "#92400e" };

const num = (v) => Number(v) || 0;

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */
export default function MyProfile() {
  const dispatch = useDispatch();
  const { profile, attendance, payroll, leaves, leaveTypes, loading, saving, error, success } =
    useSelector((state) => state.myProfile);

  const [activeTab, setActiveTab] = useState(0);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [qualification, setQualification] = useState("");

  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState(initialLeaveForm);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchMyProfile(selectedYear));
  }, [dispatch, selectedYear]);

  useEffect(() => {
    setPhone(profile.phone || "");
    setAddress(profile.address || "");
    setQualification(profile.qualification || "");
  }, [profile]);

  const accent = TABS[activeTab].color;
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");
  const initials =
    [profile.firstName, profile.lastName]
      .filter(Boolean)
      .map((p) => p[0].toUpperCase())
      .join("") || "?";

  const profileDirty =
    phone !== (profile.phone || "") ||
    address !== (profile.address || "") ||
    qualification !== (profile.qualification || "");

  const handleSaveProfile = (e) => {
    e.preventDefault();
    dispatch(updateMyProfile({ phone, address, qualification }));
  };

  const handleResetProfile = () => {
    setPhone(profile.phone || "");
    setAddress(profile.address || "");
    setQualification(profile.qualification || "");
  };

  const openLeaveModal = () => {
    setLeaveForm({ ...initialLeaveForm, type: leaveTypes?.[0] || "Casual Leave" });
    setLeaveModalOpen(true);
  };

  const dateError = leaveForm.from && leaveForm.to && leaveForm.to < leaveForm.from;
  const leaveDays =
    leaveForm.from && leaveForm.to && !dateError
      ? Math.round((new Date(leaveForm.to) - new Date(leaveForm.from)) / 86400000) + 1
      : 0;

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!leaveForm.type || !leaveForm.from || !leaveForm.to || dateError) return;
    const action = await dispatch(applyMyLeave(leaveForm));
    if (!action.error) {
      setLeaveModalOpen(false);
      setLeaveForm({ ...initialLeaveForm, type: leaveTypes?.[0] || "Casual Leave" });
    }
  };

  const confirmCancelLeave = async () => {
    if (!cancelTarget) return;
    const id = cancelTarget._id;
    setCancelTarget(null);
    await dispatch(cancelMyLeave(id));
  };

  // Summary numbers
  const totals = attendance.reduce(
    (a, r) => ({
      working: a.working + num(r.workingDays),
      present: a.present + num(r.present),
      absent: a.absent + num(r.absent),
      half: a.half + num(r.halfDay),
      late: a.late + num(r.late),
      leave: a.leave + num(r.leave),
    }),
    { working: 0, present: 0, absent: 0, half: 0, late: 0, leave: 0 }
  );
  const presentPct = totals.working ? Math.round((totals.present / totals.working) * 100) : 0;

  const paidCount = payroll.filter((r) => r.status === "Paid").length;
  const pendingPayCount = payroll.length - paidCount;

  const leaveCount = (s) => leaves.filter((l) => l.status === s).length;
  const pendingLeaves = leaves.filter(
    (l) => l.status !== "Approved" && l.status !== "Rejected"
  ).length;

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
        {/* Banner with user summary */}
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            background: `linear-gradient(90deg, ${C.orange} 0%, ${C.amber} 100%)`,
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            gap: 1.75,
          }}
        >
          <Avatar
            sx={{
              width: 46,
              height: 46,
              borderRadius: R,
              fontSize: 17,
              fontWeight: 700,
              bgcolor: "rgba(255,255,255,0.22)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.45)",
            }}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Typography sx={{ fontSize: 17, fontWeight: 700, lineHeight: 1.25 }} noWrap>
                {fullName || "My Profile"}
              </Typography>
              {profile.role && (
                <Chip
                  size="small"
                  label={profile.role}
                  sx={{
                    height: 20,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: "rgba(255,255,255,0.22)",
                    color: "#fff",
                  }}
                />
              )}
            </Box>
            <Typography sx={{ fontSize: 12, opacity: 0.95 }} noWrap>
              {[profile.email, profile.schoolName].filter(Boolean).join(" • ") ||
                "Profile, attendance, payroll aur leave ek jagah"}
            </Typography>
          </Box>
        </Box>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            px: { xs: 0.5, sm: 1.5 },
            minHeight: 40,
            borderBottom: `1px solid ${C.line}`,
            "& .MuiTabs-indicator": { backgroundColor: accent, height: 3, transition: "all .25s ease" },
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: 13,
              fontWeight: 500,
              minHeight: 40,
              px: 2,
              gap: 0.5,
              color: C.muted,
              transition: "color .2s ease, background-color .2s ease",
              "&:hover": { bgcolor: "#f7f8fb" },
            },
            "& .MuiTab-root.Mui-selected": { fontWeight: 700 },
          }}
        >
          {TABS.map((t) => (
            <Tab
              key={t.label}
              icon={t.icon}
              iconPosition="start"
              label={t.label}
              sx={{ "&.Mui-selected": { color: t.color } }}
            />
          ))}
        </Tabs>

        {loading && !profile.firstName && attendance.length === 0 ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
            <CircularProgress size={28} sx={{ color: C.orange }} />
          </Box>
        ) : (
          <>
            {loading && <LinearProgress sx={{ height: 2, "& .MuiLinearProgress-bar": { bgcolor: accent } }} />}

            {/* ============ TAB 0: My Profile ============ */}
            {activeTab === 0 && (
              <Box>
                <SectionTitle
                  accent={C.orange}
                  title="My Profile"
                  hint="Naam aur email lock hain. Phone, address aur qualification aap badal sakte hain."
                />

                <Box component="form" onSubmit={handleSaveProfile} sx={{ p: { xs: 2, sm: 2.5 } }}>
                  {/* Locked fields */}
                  <Box
                    sx={{
                      p: 1.75,
                      mb: 2.25,
                      bgcolor: "#f8fafc",
                      border: `1px solid ${C.line}`,
                      borderRadius: R,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.25 }}>
                      <LockOutlinedIcon sx={{ fontSize: 15, color: C.muted }} />
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.muted }}>
                        Account details (read only)
                      </Typography>
                    </Box>
                    <Grid container spacing={1.5}>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="First name"
                          InputLabelProps={{ shrink: true }}
                          value={profile.firstName || ""}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="Last name"
                          InputLabelProps={{ shrink: true }}
                          value={profile.lastName || ""}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="Email"
                          InputLabelProps={{ shrink: true }}
                          value={profile.email || ""}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <EmailOutlinedIcon sx={{ fontSize: 16 }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="Role"
                          InputLabelProps={{ shrink: true }}
                          value={profile.role || ""}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="School"
                          InputLabelProps={{ shrink: true }}
                          value={profile.schoolName || ""}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          disabled
                          label="Username / Designation"
                          InputLabelProps={{ shrink: true }}
                          value={profile.username || profile.designation || ""}
                          sx={fieldSx(C.muted)}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Editable fields */}
                  <Box
                    sx={{
                      p: 1.75,
                      mb: 2,
                      bgcolor: `${C.orange}08`,
                      border: `1px solid ${C.orange}30`,
                      borderTop: `3px solid ${C.orange}`,
                      borderRadius: R,
                    }}
                  >
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.orange, mb: 1.25 }}>
                      Editable details
                    </Typography>
                    <Grid container spacing={1.5}>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Phone"
                          InputLabelProps={{ shrink: true }}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <PhoneOutlinedIcon sx={{ fontSize: 16, color: C.green }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={fieldSx(C.green)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Address"
                          InputLabelProps={{ shrink: true }}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <HomeOutlinedIcon sx={{ fontSize: 16, color: C.blue }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={fieldSx(C.blue)}
                        />
                      </Grid>
                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Qualification"
                          InputLabelProps={{ shrink: true }}
                          value={qualification}
                          onChange={(e) => setQualification(e.target.value)}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SchoolOutlinedIcon sx={{ fontSize: 16, color: C.violet }} />
                              </InputAdornment>
                            ),
                          }}
                          sx={fieldSx(C.violet)}
                        />
                      </Grid>
                    </Grid>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving || !profileDirty}
                      startIcon={
                        saving ? (
                          <CircularProgress size={14} sx={{ color: "#fff" }} />
                        ) : (
                          <SaveOutlinedIcon sx={{ fontSize: 17 }} />
                        )
                      }
                      sx={{
                        bgcolor: C.orange,
                        "&:hover": { bgcolor: C.orange, filter: "brightness(0.92)" },
                        textTransform: "none",
                        fontSize: 12.5,
                        fontWeight: 600,
                        px: 2.25,
                        height: 34,
                        boxShadow: "none",
                        borderRadius: R,
                      }}
                    >
                      {saving ? "Saving..." : "Save changes"}
                    </Button>
                    <Button
                      variant="outlined"
                      disabled={!profileDirty || saving}
                      onClick={handleResetProfile}
                      startIcon={<RestartAltIcon sx={{ fontSize: 17 }} />}
                      sx={{
                        textTransform: "none",
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: C.muted,
                        borderColor: "#d1d5db",
                        borderRadius: R,
                        height: 34,
                      }}
                    >
                      Undo
                    </Button>
                    {profileDirty && (
                      <Typography sx={{ fontSize: 11.5, color: C.amber, fontWeight: 600 }}>
                        Unsaved changes
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            )}

            {/* ============ TAB 1: My Attendance ============ */}
            {activeTab === 1 && (
              <Box>
                <SectionTitle
                  accent={C.blue}
                  title="My Attendance"
                  hint="Month-wise attendance summary"
                >
                  <TextField
                    select
                    size="small"
                    label="Year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    InputLabelProps={{ shrink: true }}
                    SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarTodayOutlinedIcon sx={{ fontSize: 15, color: C.blue }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ minWidth: 130, ...fieldSx(C.blue) }}
                  >
                    {YEAR_OPTIONS.map((yr) => (
                      <MenuItem key={yr} value={yr} sx={{ fontSize: 12.5 }}>
                        {yr}
                      </MenuItem>
                    ))}
                  </TextField>
                </SectionTitle>

                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                  {attendance.length > 0 && (
                    <>
                      <Grid container spacing={1.25} sx={{ mb: 1.5 }}>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.blue}
                            label="Working days"
                            value={totals.working}
                            icon={<WorkOutlineIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.green}
                            label="Present"
                            value={totals.present}
                            icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.red}
                            label="Absent"
                            value={totals.absent}
                            icon={<HighlightOffIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.amber}
                            label="Half day"
                            value={totals.half}
                            icon={<HourglassEmptyIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.orange}
                            label="Late"
                            value={totals.late}
                            icon={<AccessTimeIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                        <Grid item xs={6} sm={4} md={2}>
                          <StatTile
                            color={C.violet}
                            label="Leave"
                            value={totals.leave}
                            icon={<EventBusyOutlinedIcon sx={{ fontSize: 17 }} />}
                          />
                        </Grid>
                      </Grid>

                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                          <Typography sx={{ fontSize: 11.5, color: C.muted }}>
                            Overall attendance {selectedYear}
                          </Typography>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: C.green }}>
                            {presentPct}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={presentPct}
                          sx={{
                            height: 6,
                            borderRadius: R,
                            bgcolor: "#e5e7eb",
                            "& .MuiLinearProgress-bar": { bgcolor: C.green, borderRadius: R },
                          }}
                        />
                      </Box>
                    </>
                  )}

                  <TableContainer
                    sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 460 }}
                  >
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          {["Month", "Working Days", "Present", "Absent", "Half Day", "Late", "Leave"].map(
                            (h) => (
                              <TableCell key={h} sx={headCellSx(C.blue)}>
                                {h}
                              </TableCell>
                            )
                          )}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {attendance.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                              <EmptyState
                                accent={C.blue}
                                title="Is saal ka attendance data nahi mila"
                                hint="Doosra year chun kar dekhiye"
                              />
                            </TableCell>
                          </TableRow>
                        ) : (
                          attendance.map((row) => (
                            <TableRow key={row.month} hover sx={rowSx(C.blue)}>
                              <TableCell sx={{ ...bodyCellSx, fontWeight: 600 }}>
                                {row.month}
                              </TableCell>
                              <TableCell sx={bodyCellSx}>{row.workingDays}</TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip label={row.present} bg="#dcfce7" color="#166534" />
                              </TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip label={row.absent} bg="#fee2e2" color="#991b1b" />
                              </TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip label={row.halfDay} bg="#fef3c7" color="#92400e" />
                              </TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip label={row.late} bg="#ffedd5" color="#9a3412" />
                              </TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip label={row.leave} bg="#ede9fe" color="#5b21b6" />
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            )}

            {/* ============ TAB 2: My Payroll ============ */}
            {activeTab === 2 && (
              <Box>
                <SectionTitle accent={C.green} title="My Payroll" hint="Salary aur payment status" />

                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                  {payroll.length > 0 && (
                    <Grid container spacing={1.25} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={4}>
                        <StatTile
                          color={C.blue}
                          label="Total records"
                          value={payroll.length}
                          icon={<PaymentsOutlinedIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <StatTile
                          color={C.green}
                          label="Paid"
                          value={paidCount}
                          icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <StatTile
                          color={C.amber}
                          label="Pending"
                          value={pendingPayCount}
                          icon={<HourglassEmptyIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                    </Grid>
                  )}

                  <TableContainer
                    sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 460 }}
                  >
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          {["Month", "Year", "Basic Salary", "Total Salary", "Status", "Paid On"].map(
                            (h) => (
                              <TableCell key={h} sx={headCellSx(C.green)}>
                                {h}
                              </TableCell>
                            )
                          )}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {payroll.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                              <EmptyState accent={C.green} title="Abhi koi payroll record nahi hai" />
                            </TableCell>
                          </TableRow>
                        ) : (
                          payroll.map((row) => (
                            <TableRow key={row._id} hover sx={rowSx(C.green)}>
                              <TableCell sx={{ ...bodyCellSx, fontWeight: 600 }}>
                                {row.month}
                              </TableCell>
                              <TableCell sx={bodyCellSx}>{row.year}</TableCell>
                              <TableCell sx={bodyCellSx}>{row.basicSalary}</TableCell>
                              <TableCell sx={{ ...bodyCellSx, fontWeight: 700, color: C.green }}>
                                {row.totalSalary}
                              </TableCell>
                              <TableCell sx={bodyCellSx}>
                                <SoftChip
                                  label={row.status}
                                  bg={row.status === "Paid" ? "#dcfce7" : "#fef3c7"}
                                  color={row.status === "Paid" ? "#166534" : "#92400e"}
                                />
                              </TableCell>
                              <TableCell sx={bodyCellSx}>{row.paidOn || "-"}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
            )}

            {/* ============ TAB 3: My Leave ============ */}
            {activeTab === 3 && (
              <Box>
                <SectionTitle accent={C.violet} title="My Leave" hint="Apply karein ya purani leave cancel karein">
                  <Button
                    variant="contained"
                    startIcon={<AddIcon sx={{ fontSize: 18 }} />}
                    onClick={openLeaveModal}
                    sx={{
                      bgcolor: C.violet,
                      "&:hover": { bgcolor: C.violet, filter: "brightness(0.92)" },
                      textTransform: "none",
                      fontSize: 12.5,
                      fontWeight: 600,
                      px: 2,
                      height: 34,
                      boxShadow: "none",
                      borderRadius: R,
                    }}
                  >
                    Apply Leave
                  </Button>
                </SectionTitle>

                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                  {leaves.length > 0 && (
                    <Grid container spacing={1.25} sx={{ mb: 2 }}>
                      <Grid item xs={6} sm={3}>
                        <StatTile
                          color={C.violet}
                          label="Total"
                          value={leaves.length}
                          icon={<BeachAccessOutlinedIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <StatTile
                          color={C.amber}
                          label="Pending"
                          value={pendingLeaves}
                          icon={<HourglassEmptyIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <StatTile
                          color={C.green}
                          label="Approved"
                          value={leaveCount("Approved")}
                          icon={<CheckCircleOutlineIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <StatTile
                          color={C.red}
                          label="Rejected"
                          value={leaveCount("Rejected")}
                          icon={<HighlightOffIcon sx={{ fontSize: 17 }} />}
                        />
                      </Grid>
                    </Grid>
                  )}

                  <TableContainer
                    sx={{ border: `1px solid ${C.line}`, borderRadius: R, maxHeight: 460 }}
                  >
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          {["Type", "From", "To", "Days", "Duration", "Status"].map((h) => (
                            <TableCell key={h} sx={headCellSx(C.violet)}>
                              {h}
                            </TableCell>
                          ))}
                          <TableCell sx={{ ...headCellSx(C.violet), width: 80 }}>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {leaves.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                              <EmptyState
                                accent={C.violet}
                                title="Abhi koi leave nahi hai"
                                hint={'Upar "Apply Leave" se nayi leave apply kijiye'}
                              />
                            </TableCell>
                          </TableRow>
                        ) : (
                          leaves.map((row) => {
                            const s = leaveStatusStyle(row.status);
                            return (
                              <TableRow key={row._id} hover sx={rowSx(C.violet)}>
                                <TableCell sx={{ ...bodyCellSx, fontWeight: 600 }}>
                                  {row.type}
                                </TableCell>
                                <TableCell sx={bodyCellSx}>{row.from}</TableCell>
                                <TableCell sx={bodyCellSx}>{row.to}</TableCell>
                                <TableCell sx={bodyCellSx}>
                                  <SoftChip label={row.days} bg="#dbeafe" color="#1e40af" />
                                </TableCell>
                                <TableCell sx={bodyCellSx}>
                                  <SoftChip label={row.duration} bg="#ccfbf1" color="#115e59" />
                                </TableCell>
                                <TableCell sx={bodyCellSx}>
                                  <SoftChip label={row.status} bg={s.bg} color={s.color} />
                                </TableCell>
                                <TableCell sx={bodyCellSx}>
                                  <Tooltip title="Cancel leave">
                                    <IconButton
                                      size="small"
                                      onClick={() => setCancelTarget(row)}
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
                </Box>
              </Box>
            )}
          </>
        )}
      </Paper>

      {/* Apply Leave Modal */}
      <Dialog
        open={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: R, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            background: `linear-gradient(90deg, ${C.violet} 0%, ${C.blue} 100%)`,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <BeachAccessOutlinedIcon sx={{ fontSize: 19 }} />
            <Typography sx={{ fontSize: 15.5, fontWeight: 700 }}>Apply Leave</Typography>
          </Box>
          <IconButton size="small" onClick={() => setLeaveModalOpen(false)} sx={{ color: "#fff" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <form onSubmit={handleApplyLeave}>
          <DialogContent sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ pt: 0.5 }}>
              <FieldLabel>Leave Type</FieldLabel>
              <TextField
                select
                fullWidth
                size="small"
                value={leaveForm.type}
                onChange={(e) => setLeaveForm((p) => ({ ...p, type: e.target.value }))}
                SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                sx={fieldSx(C.violet)}
              >
                {(leaveTypes || []).map((lt) => (
                  <MenuItem key={lt} value={lt} sx={{ fontSize: 12.5 }}>
                    {lt}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Grid container spacing={1.5}>
              <Grid item xs={6}>
                <FieldLabel>From</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  required
                  value={leaveForm.from}
                  onChange={(e) => setLeaveForm((p) => ({ ...p, from: e.target.value }))}
                  sx={fieldSx(C.blue)}
                />
              </Grid>
              <Grid item xs={6}>
                <FieldLabel>To</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  required
                  error={Boolean(dateError)}
                  inputProps={{ min: leaveForm.from || undefined }}
                  value={leaveForm.to}
                  onChange={(e) => setLeaveForm((p) => ({ ...p, to: e.target.value }))}
                  sx={fieldSx(dateError ? C.red : C.blue)}
                />
              </Grid>
            </Grid>
            {dateError ? (
              <FormHelperText error sx={{ mx: 0, mt: -1.25, fontSize: 11.5 }}>
                "To" date, "From" date se pehle nahi ho sakti.
              </FormHelperText>
            ) : leaveDays > 0 ? (
              <Box
                sx={{
                  mt: -0.75,
                  px: 1.25,
                  py: 0.75,
                  bgcolor: "#eaf1ff",
                  color: "#1e40af",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: R,
                }}
              >
                Selected: {leaveDays} day{leaveDays > 1 ? "s" : ""}
              </Box>
            ) : null}

            <Box>
              <FieldLabel>Duration</FieldLabel>
              <ToggleButtonGroup
                exclusive
                fullWidth
                size="small"
                value={leaveForm.duration}
                onChange={(_, v) => v && setLeaveForm((p) => ({ ...p, duration: v }))}
              >
                {[
                  { v: "Full Day", c: C.teal },
                  { v: "Half Day", c: C.amber },
                ].map(({ v, c }) => (
                  <ToggleButton
                    key={v}
                    value={v}
                    sx={{
                      textTransform: "none",
                      fontSize: 12.5,
                      borderRadius: R,
                      color: C.muted,
                      transition: "all .2s ease",
                      "&.Mui-selected": {
                        bgcolor: `${c}1a`,
                        color: c,
                        fontWeight: 700,
                        borderColor: `${c}77`,
                      },
                      "&.Mui-selected:hover": { bgcolor: `${c}26` },
                    }}
                  >
                    {v}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>

            <Box>
              <FieldLabel>Reason</FieldLabel>
              <TextField
                fullWidth
                multiline
                minRows={2}
                placeholder="Reason for leave..."
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))}
                sx={fieldSx(C.amber)}
              />
            </Box>
          </DialogContent>

          <DialogActions
            sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: "#fafbfd", borderTop: `1px solid ${C.line}` }}
          >
            <Button
              variant="outlined"
              onClick={() => setLeaveModalOpen(false)}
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
              disabled={saving || Boolean(dateError)}
              startIcon={
                saving ? <CircularProgress size={14} sx={{ color: "#fff" }} /> : null
              }
              sx={{
                bgcolor: C.violet,
                "&:hover": { bgcolor: C.violet, filter: "brightness(0.92)" },
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 600,
                px: 2.25,
                boxShadow: "none",
                borderRadius: R,
              }}
            >
              {saving ? "Submitting..." : "Submit"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Cancel leave confirmation */}
      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R } }}
      >
        <DialogTitle sx={{ fontSize: 15, fontWeight: 700, color: C.red, pb: 0.5 }}>
          Cancel this leave?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: C.ink }}>
            <b>{cancelTarget?.type}</b> ({cancelTarget?.from} se {cancelTarget?.to}) cancel ho
            jayegi.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setCancelTarget(null)}
            variant="outlined"
            sx={{
              textTransform: "none",
              fontSize: 12.5,
              color: C.muted,
              borderColor: "#d1d5db",
              borderRadius: R,
            }}
          >
            Keep
          </Button>
          <Button
            onClick={confirmCancelLeave}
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
            Cancel leave
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearMyProfileNotice())}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearMyProfileNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}