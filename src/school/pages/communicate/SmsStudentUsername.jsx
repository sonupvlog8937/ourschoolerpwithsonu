import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { CheckCircleOutline, FilterAltOff, PeopleOutline, Search, Send, VpnKey } from "@mui/icons-material";
import {
  clearSmsStudentUsernameNotice,
  fetchSmsStudentUsernameOptions,
  searchSmsStudentUsernames,
  sendSmsStudentUsernames,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  username: "#6366f1",
  class: "#0ea5e9",
  section: "#14b8a6",
  type: "#8b5cf6",
  gender: "#ec4899",
  roll: "#f59e0b",
  admission: "#10b981",
  search: "#f4511e",
  ok: "#10b981",
  danger: "#ef4444",
  muted: "#64748b",
};
const MAX_SMS_BATCH = 100;
const EMPTY_FILTERS = {
  username: "",
  classId: "",
  sectionId: "",
  studentType: "",
  gender: "",
  rollNumber: "",
  admissionNo: "",
  q: "",
};
const sortableFields = new Set(["username", "className", "section", "rollNumber", "admissionNo", "biometricId"]);

const headSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
  "& .MuiTableSortLabel-root, & .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": { color: "#fff !important" },
  "& .MuiTableSortLabel-icon": { color: "#fff !important" },
  "& .MuiCheckbox-root": { color: "rgba(255,255,255,.85)" },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCheckbox-root.MuiCheckbox-indeterminate": { color: "#fff" },
  "& .MuiCheckbox-root.Mui-disabled": { color: "rgba(255,255,255,.45)" },
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const menuProps = { PaperProps: { sx: { borderRadius: R } } };

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function SmsStudentUsername() {
  useDocumentTitle("SMS Student Username");
  const dispatch = useDispatch();
  const {
    smsStudentUsernameOptions,
    smsStudentUsernameOptionsLoading,
    smsStudentUsernameRecords,
    smsStudentUsernameLoading,
    smsStudentUsernameSending,
    smsStudentUsernameError,
    smsStudentUsernameSuccess,
  } = useSelector((state) => state.communication);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [searchApplied, setSearchApplied] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [sort, setSort] = useState({ field: "username", direction: "asc" });
  const [localMessage, setLocalMessage] = useState("");

  useEffect(() => {
    dispatch(clearSmsStudentUsernameNotice());
    dispatch(fetchSmsStudentUsernameOptions());
  }, [dispatch]);

  const classes = smsStudentUsernameOptions.classes || [];
  const selectedClass = classes.find((item) => item._id === filters.classId);
  const sections = selectedClass ? selectedClass.sections || [] : smsStudentUsernameOptions.sections || [];

  const students = useMemo(() => {
    if (!searchApplied) return [];
    return [...smsStudentUsernameRecords].sort((a, b) => {
      const left = String(a[sort.field] || "");
      const right = String(b[sort.field] || "");
      const result = left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });
      return sort.direction === "asc" ? result : -result;
    });
  }, [searchApplied, smsStudentUsernameRecords, sort]);

  const sendableIds = students.filter((student) => student.canSend).map((student) => student._id);
  const allVisibleSelected = sendableIds.length > 0 && sendableIds.every((id) => selectedIds.includes(id));
  const hasFilters = Object.values(filters).some((value) => String(value || "").trim());

  const updateFilter = (field) => (event) => {
    setFilters((current) => ({
      ...current,
      [field]: event.target.value,
      ...(field === "classId" ? { sectionId: "" } : {}),
    }));
    setSearchApplied(false);
    setSelectedIds([]);
    setLocalMessage("");
  };

  const handleSearch = () => {
    const query = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => String(value || "").trim()).map(([key, value]) => [key, String(value).trim()])
    );
    setSearchApplied(true);
    setSelectedIds([]);
    setLocalMessage("");
    dispatch(searchSmsStudentUsernames(query));
  };

  const handleReset = () => {
    setFilters({ ...EMPTY_FILTERS });
    setSelectedIds([]);
    setSearchApplied(false);
    setLocalMessage("");
  };

  const toggleStudent = (id) => {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((selectedId) => selectedId !== id);
      if (current.length >= MAX_SMS_BATCH) {
        setLocalMessage(`Select up to ${MAX_SMS_BATCH} students per SMS batch.`);
        return current;
      }
      return [...current, id];
    });
  };

  const toggleAll = (checked) => {
    if (!checked) {
      setSelectedIds([]);
      return;
    }
    if (sendableIds.length > MAX_SMS_BATCH) {
      setSelectedIds(sendableIds.slice(0, MAX_SMS_BATCH));
      setLocalMessage(`Selected the first ${MAX_SMS_BATCH} students. Send in separate batches for the rest.`);
      return;
    }
    setSelectedIds(sendableIds);
    setLocalMessage("");
  };

  const sendUsernames = async (ids = selectedIds) => {
    try {
      await dispatch(sendSmsStudentUsernames(ids)).unwrap();
      setSelectedIds([]);
    } catch {
      // The server message is displayed in the notification.
    }
  };

  const handleSort = (field) => {
    setSort((current) => ({
      field,
      direction: current.field === field && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const sortHeader = (label, field) => (
    sortableFields.has(field) ? (
      <TableSortLabel
        active={sort.field === field}
        direction={sort.field === field ? sort.direction : "asc"}
        onClick={() => handleSort(field)}
      >
        {label}
      </TableSortLabel>
    ) : label
  );

  const notice = localMessage || smsStudentUsernameError || smsStudentUsernameSuccess;
  const noticeSeverity = localMessage || smsStudentUsernameError ? "error" : "success";
  const closeNotice = () => {
    setLocalMessage("");
    dispatch(clearSmsStudentUsernameNotice());
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2.5 }, py: { xs: 1, md: 2 }, maxWidth: 1400, mx: "auto" }}>
        {/* Header + quick stats */}
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="SMS STUDENT USERNAME"
              subtitle="Search students and send their login username by SMS"
              accent={ACCENT}
              icon={VpnKey}
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<PeopleOutline sx={{ fontSize: 20 }} />} label={searchApplied ? "Students found" : "Press Search to load"} value={searchApplied ? students.length : "-"} color={COLORS.class} />
              <StatBox icon={<CheckCircleOutline sx={{ fontSize: 20 }} />} label="Can receive SMS" value={searchApplied ? sendableIds.length : "-"} color={COLORS.ok} />
              <StatBox icon={<Send sx={{ fontSize: 20 }} />} label={`Selected (max ${MAX_SMS_BATCH})`} value={selectedIds.length} color={COLORS.gender} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx(COLORS.username)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            {/* Filters */}
            <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Username" value={filters.username} onChange={updateFilter("username")} sx={fieldSx(COLORS.username)} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth select size="small" label="Class" value={filters.classId} onChange={updateFilter("classId")} disabled={smsStudentUsernameOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.class)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Classes</MenuItem>
                  {classes.map((classItem) => <MenuItem key={classItem._id} value={classItem._id} sx={{ fontSize: 12 }}>{classItem.name}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth select size="small" label="Section" value={filters.sectionId} onChange={updateFilter("sectionId")} disabled={smsStudentUsernameOptionsLoading} SelectProps={{ MenuProps: menuProps }} sx={fieldSx(COLORS.section)}>
                  <MenuItem value="" sx={{ fontSize: 12 }}>All Sections</MenuItem>
                  {sections.map((section) => <MenuItem key={section._id} value={section._id} sx={{ fontSize: 12 }}>{section.name}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Student Type" value={filters.studentType} onChange={updateFilter("studentType")} inputProps={{ list: "sms-student-types" }} sx={fieldSx(COLORS.type)} />
                <datalist id="sms-student-types">
                  {(smsStudentUsernameOptions.studentTypes || []).map((value) => <option key={value} value={value} />)}
                </datalist>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Gender" value={filters.gender} onChange={updateFilter("gender")} inputProps={{ list: "sms-student-genders" }} sx={fieldSx(COLORS.gender)} />
                <datalist id="sms-student-genders">
                  {(smsStudentUsernameOptions.genders || []).map((value) => <option key={value} value={value} />)}
                </datalist>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Roll No." value={filters.rollNumber} onChange={updateFilter("rollNumber")} sx={fieldSx(COLORS.roll)} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField fullWidth size="small" label="Admission No." value={filters.admissionNo} onChange={updateFilter("admissionNo")} sx={fieldSx(COLORS.admission)} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Search"
                  value={filters.q}
                  onChange={updateFilter("q")}
                  onKeyDown={(event) => { if (event.key === "Enter") handleSearch(); }}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: COLORS.search }} /></InputAdornment> }}
                  sx={fieldSx(COLORS.search)}
                />
              </Grid>
            </Grid>

            {/* Actions */}
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              <Button
                variant="contained"
                size="small"
                startIcon={<Search sx={{ fontSize: 16 }} />}
                onClick={handleSearch}
                disabled={smsStudentUsernameLoading}
                sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), height: 34, minWidth: 110 }}
              >
                Search
              </Button>
              <Tooltip title="Reset filters">
                <span>
                  <IconButton
                    size="small"
                    aria-label="Reset filters"
                    onClick={handleReset}
                    disabled={!hasFilters && !searchApplied}
                    sx={{ borderRadius: R, height: 34, width: 34, color: COLORS.danger, border: `1px solid ${alpha(COLORS.danger, 0.4)}`, "&:hover": { bgcolor: alpha(COLORS.danger, 0.08) } }}
                  >
                    <FilterAltOff sx={{ fontSize: 17 }} />
                  </IconButton>
                </span>
              </Tooltip>
              <Box sx={{ flex: 1 }} />
              <Button
                variant="contained"
                size="small"
                startIcon={<Send sx={{ fontSize: 16 }} />}
                disabled={!selectedIds.length || smsStudentUsernameSending}
                onClick={() => sendUsernames()}
                sx={{ ...gradientBtn("#f4511e", "#f59e0b"), height: 34 }}
              >
                {smsStudentUsernameSending ? "Sending..." : `Send UserName${selectedIds.length ? ` (${selectedIds.length})` : ""}`}
              </Button>
            </Stack>

            {smsStudentUsernameLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3, 4].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(COLORS.username, 0.3)}`, borderRadius: R, overflowX: "auto", bgcolor: "#fff" }}>
                <Table size="small" sx={{ minWidth: 1120 }}>
                  <TableHead>
                    <TableRow sx={headSx("#6366f1", "#0ea5e9")}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={allVisibleSelected}
                          indeterminate={selectedIds.length > 0 && !allVisibleSelected}
                          onChange={(event) => toggleAll(event.target.checked)}
                          disabled={!sendableIds.length}
                          inputProps={{ "aria-label": "Select all sendable students" }}
                        />
                      </TableCell>
                      <TableCell>S.no</TableCell>
                      <TableCell>{sortHeader("Username", "username")}</TableCell>
                      <TableCell>{sortHeader("Class", "className")}</TableCell>
                      <TableCell>{sortHeader("Section", "section")}</TableCell>
                      <TableCell>{sortHeader("Roll No.", "rollNumber")}</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Father Name</TableCell>
                      <TableCell>Contact No.</TableCell>
                      <TableCell>{sortHeader("Admission No.", "admissionNo")}</TableCell>
                      <TableCell>{sortHeader("Biometric", "biometricId")}</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!searchApplied ? (
                      <TableRow>
                        <TableCell colSpan={12} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Search} title="Search students" hint="Set filters and press Search to find students." />
                        </TableCell>
                      </TableRow>
                    ) : students.map((student, index) => {
                      const isSelected = selectedIds.includes(student._id);
                      return (
                        <TableRow
                          key={student._id}
                          hover
                          selected={isSelected}
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&.Mui-selected, &.Mui-selected:hover": { bgcolor: `${alpha(COLORS.username, 0.1)} !important` },
                            "&:hover": { bgcolor: `${alpha(COLORS.username, 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155" },
                          }}
                        >
                          <TableCell padding="checkbox">
                            <Tooltip title={student.canSend ? "" : "A username and valid contact number are required"}>
                              <span>
                                <Checkbox
                                  size="small"
                                  checked={isSelected}
                                  onChange={() => toggleStudent(student._id)}
                                  disabled={!student.canSend || (!isSelected && selectedIds.length >= MAX_SMS_BATCH)}
                                  inputProps={{ "aria-label": `Select ${student.name}` }}
                                  sx={{ color: alpha(COLORS.username, 0.6), "&.Mui-checked": { color: COLORS.username } }}
                                />
                              </span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell sx={{ fontWeight: 700, color: "#4338ca !important" }}>{student.username || "-"}</TableCell>
                          <TableCell>{student.className ? <Chip size="small" label={student.className} sx={tagSx(COLORS.class)} /> : "-"}</TableCell>
                          <TableCell>{student.section ? <Chip size="small" label={student.section} sx={tagSx(COLORS.section)} /> : "-"}</TableCell>
                          <TableCell>{student.rollNumber || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{student.name || "-"}</TableCell>
                          <TableCell>{student.fatherName || "-"}</TableCell>
                          <TableCell>{student.contact || "-"}</TableCell>
                          <TableCell>{student.admissionNo ? <Chip size="small" label={student.admissionNo} sx={tagSx(COLORS.admission)} /> : "-"}</TableCell>
                          <TableCell>{student.biometricId || "-"}</TableCell>
                          <TableCell align="center">
                            <Tooltip title={student.canSend ? "Send username" : "A username and valid contact number are required"}>
                              <span>
                                <IconButton
                                  size="small"
                                  aria-label={`Send username to ${student.name}`}
                                  onClick={() => sendUsernames([student._id])}
                                  disabled={!student.canSend || smsStudentUsernameSending}
                                  sx={{ borderRadius: R, color: ACCENT, "&:hover": { bgcolor: alpha(ACCENT, 0.12) } }}
                                >
                                  <Send sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {searchApplied && !smsStudentUsernameLoading && !students.length && (
                      <TableRow>
                        <TableCell colSpan={12} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={VpnKey} title="No Data" hint="No active students match these filters." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {searchApplied && !smsStudentUsernameLoading && (
              <Box sx={{ pt: 1.25, textAlign: "right" }}>
                <Chip size="small" label={`${students.length} students`} sx={tagSx(COLORS.muted)} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Snackbar open={Boolean(notice)} autoHideDuration={5000} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={noticeSeverity} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {notice}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}