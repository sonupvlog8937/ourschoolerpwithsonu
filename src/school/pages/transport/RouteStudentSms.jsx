import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  MenuItem,
  Select,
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
  Typography,
} from "@mui/material";
import {
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
  Send as SendIcon,
  Sms as SmsIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearTransportNotice,
  fetchStoppagePageData,
  searchRouteSmsStudents,
  sendRouteStudentSms,
} from "../../../state/transportSlice";

/* ---------- Theme ---------- */
const C = {
  primary: "#4f46e5",
  primaryDark: "#4338ca",
  primarySoft: "#eef2ff",
  teal: "#0d9488",
  tealSoft: "#ccfbf1",
  sky: "#0284c7",
  skySoft: "#e0f2fe",
  violet: "#7c3aed",
  violetSoft: "#ede9fe",
  amber: "#d97706",
  amberSoft: "#fef3c7",
  rose: "#e11d48",
  green: "#16a34a",
  greenSoft: "#dcfce7",
  text: "#1e293b",
  muted: "#64748b",
  border: "#e2e8f0",
  bg: "#f4f6fb",
};
const RADIUS = "4px";
const STUDENT_STATUSES = ["CURRENTLY STUDYING", "DROPOUT", "PASSOUT"];
const AVATAR_COLORS = [C.primary, C.teal, C.sky, C.violet, C.amber, C.rose, C.green];

const avatarColor = (name = "") => {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    transition: "box-shadow .2s, border-color .2s",
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: "#c7d2fe" },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(79,70,229,.12)" },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: C.primary,
      borderWidth: "1px",
    },
  },
  "& .MuiInputBase-input::placeholder": { fontSize: "12.5px", opacity: 0.7 },
};

const FieldLabel = ({ children }) => (
  <Typography
    sx={{
      fontSize: "10.5px",
      fontWeight: 600,
      color: C.muted,
      mb: 0.5,
      textTransform: "uppercase",
      letterSpacing: "0.04em",
    }}
  >
    {children}
  </Typography>
);

const placeholder = (text) => <span style={{ color: "#94a3b8" }}>{text}</span>;

const statusChipColors = {
  "CURRENTLY STUDYING": { bg: C.greenSoft, fg: C.green },
  DROPOUT: { bg: C.amberSoft, fg: C.amber },
  PASSOUT: { bg: C.violetSoft, fg: C.violet },
};

const chipSx = (bg, fg) => ({
  borderRadius: "3px",
  height: 20,
  fontSize: "11px",
  fontWeight: 600,
  bgcolor: bg,
  color: fg,
});

export default function RouteStudentSms() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    recordsByResource = {},
    smsStudents = [],
    smsLoading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.transport || {});

  const routes = recordsByResource.routes || [];
  const allStoppages = recordsByResource.stoppage || [];

  const [routeId, setRouteId] = useState("");
  const [stoppageId, setStoppageId] = useState("");
  const [studentStatus, setStudentStatus] = useState("CURRENTLY STUDYING");
  const [message, setMessage] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    dispatch(fetchStoppagePageData());
  }, [dispatch]);

  const routeStoppages = useMemo(() => {
    if (!routeId) return [];
    return allStoppages.filter((s) => String(s.data?.routeId) === String(routeId));
  }, [allStoppages, routeId]);

  const handleSearch = async () => {
    if (!routeId) return;
    setSelectedIds([]);
    setHasSearched(true);
    await dispatch(
      searchRouteSmsStudents({
        routeId,
        stoppageId: stoppageId || "",
        studentStatus,
      })
    );
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const sortedStudents = useMemo(() => {
    if (!sortBy) return smsStudents;
    return [...smsStudents].sort((a, b) => {
      const valA = String(a[sortBy] || "").toLowerCase();
      const valB = String(b[sortBy] || "").toLowerCase();
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [smsStudents, sortBy, sortDir]);

  const allChecked =
    sortedStudents.length > 0 && selectedIds.length === sortedStudents.length;
  const someChecked =
    selectedIds.length > 0 && selectedIds.length < sortedStudents.length;

  const toggleSelectAll = () => {
    if (allChecked) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sortedStudents.map((s) => s._id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const canSend = selectedIds.length > 0 && Boolean(message.trim()) && !saving;

  const handleSendMessage = async () => {
    if (!canSend) return;
    const recipients = sortedStudents
      .filter((s) => selectedIds.includes(s._id))
      .map((s) => ({
        studentId: s._id,
        name: s.name,
        contactNo: s.contactNo,
        stoppageName: s.stoppageName,
      }));

    const result = await dispatch(
      sendRouteStudentSms({
        routeId,
        stoppageId,
        studentStatus,
        message: message.trim(),
        recipients,
      })
    );

    if (!result.error) {
      setMessage("");
      setSelectedIds([]);
    }
  };

  const sortCell = (column, label) => (
    <TableCell>
      <TableSortLabel
        active={sortBy === column}
        direction={sortBy === column ? sortDir : "asc"}
        onClick={() => handleSort(column)}
        sx={{
          "&.Mui-active": { color: C.primary },
          "& .MuiTableSortLabel-icon": { color: `${C.primary} !important`, fontSize: 16 },
        }}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  );

  const checkboxSx = { p: 0.25, "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: C.primary } };
  const statusColor = statusChipColors[studentStatus] || statusChipColors["CURRENTLY STUDYING"];

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: C.bg, minHeight: "calc(100vh - 64px)" }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: `1px solid ${C.border}`,
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          backgroundColor: "#fff",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            height: 3,
            background: `linear-gradient(90deg, ${C.primary}, ${C.violet}, ${C.teal}, ${C.amber})`,
          }}
        />
        <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
          {/* Header */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Avatar sx={{ width: 28, height: 28, bgcolor: C.tealSoft, color: C.teal, borderRadius: RADIUS }}>
                <SmsIcon sx={{ fontSize: 17 }} />
              </Avatar>
              <Box>
                <Typography sx={{ color: C.text, fontWeight: 700, fontSize: "13.5px", lineHeight: 1.2 }}>
                  Route Student SMS
                </Typography>
                <Typography sx={{ color: C.muted, fontSize: "11px" }}>
                  Pick a route, select students and send an SMS
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Chip
                size="small"
                label={`${sortedStudents.length} student${sortedStudents.length === 1 ? "" : "s"}`}
                sx={chipSx(C.violetSoft, C.violet)}
              />
              <Chip
                size="small"
                label={`${selectedIds.length} selected`}
                sx={chipSx(selectedIds.length ? C.greenSoft : "#f1f5f9", selectedIds.length ? C.green : C.muted)}
              />
            </Stack>
          </Stack>

          {/* Filters */}
          <Box
            sx={{
              p: 1.5,
              mb: 2,
              borderRadius: RADIUS,
              backgroundColor: "#f8faff",
              border: `1px solid ${C.primarySoft}`,
            }}
          >
            <Grid container spacing={1.5} alignItems="flex-end">
              <Grid item xs={12} sm={6} md={3.2}>
                <FieldLabel>Route</FieldLabel>
                <FormControl
                  fullWidth
                  size="small"
                  sx={{ ...fieldSx, "& .MuiOutlinedInput-root fieldset": { borderColor: "#a5b4fc" } }}
                >
                  <Select
                    displayEmpty
                    value={routeId}
                    onChange={(e) => {
                      setRouteId(e.target.value);
                      setStoppageId("");
                    }}
                    renderValue={(val) => {
                      if (!val) return placeholder("Select route");
                      const r = routes.find((rt) => rt._id === val);
                      return r?.data?.routeName || r?.data?.name || val;
                    }}
                  >
                    {routes.map((rt) => (
                      <MenuItem key={rt._id} value={rt._id} sx={{ fontSize: "12.5px" }}>
                        {rt.data?.routeName || rt.data?.name || "Unnamed Route"}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3.2}>
                <FieldLabel>Stoppage</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx} disabled={!routeId}>
                  <Select
                    displayEmpty
                    value={stoppageId}
                    onChange={(e) => setStoppageId(e.target.value)}
                    renderValue={(val) => {
                      if (!val) return placeholder(routeId ? "All Stoppages" : "Select route first");
                      const stp = routeStoppages.find((s) => s._id === val);
                      return stp?.data?.stoppageName || val;
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: "12.5px" }}>All Stoppages</MenuItem>
                    {routeStoppages.map((stp) => (
                      <MenuItem key={stp._id} value={stp._id} sx={{ fontSize: "12.5px" }}>
                        {`${stp.data?.stoppageName || "Stoppage"} (₹${stp.data?.farePerStudent ?? 0})`}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <FieldLabel>Student Status</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select value={studentStatus} onChange={(e) => setStudentStatus(e.target.value)}>
                    {STUDENT_STATUSES.map((st) => (
                      <MenuItem key={st} value={st} sx={{ fontSize: "12.5px" }}>
                        {st}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2.6}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSearch}
                  disabled={!routeId || smsLoading}
                  startIcon={<SearchIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    height: 36,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "12.5px",
                    borderRadius: RADIUS,
                    boxShadow: "none",
                    backgroundColor: C.primary,
                    transition: "all .2s",
                    "&:hover": { backgroundColor: C.primaryDark, boxShadow: "none" },
                    "&.Mui-disabled": {
                      backgroundColor: "#f5f7fa",
                      color: "#cbd5e1",
                      border: `1px solid ${C.border}`,
                    },
                  }}
                >
                  {smsLoading ? "Searching..." : "Search"}
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Message Box */}
          <Box
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: RADIUS,
              border: `1px solid ${C.border}`,
              borderLeft: `3px solid ${C.teal}`,
              backgroundColor: "#fff",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
              <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#334155" }}>Message</Typography>
              <Typography sx={{ fontSize: "11px", color: message.length > 160 ? C.amber : C.muted }}>
                {message.length} characters
                {message.length > 160 ? ` · ${Math.ceil(message.length / 160)} SMS parts` : ""}
              </Typography>
            </Stack>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder="Write Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              sx={{ mb: 1.25, ...fieldSx }}
            />

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Button
                variant="contained"
                onClick={handleSendMessage}
                disabled={!canSend}
                startIcon={<SendIcon sx={{ fontSize: 15 }} />}
                sx={{
                  height: 34,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "12.5px",
                  borderRadius: RADIUS,
                  px: 2.25,
                  boxShadow: "none",
                  backgroundColor: C.teal,
                  transition: "all .2s",
                  "&:hover": { backgroundColor: "#0f766e", boxShadow: "none" },
                  "&.Mui-disabled": {
                    backgroundColor: "#f5f7fa",
                    color: "#cbd5e1",
                    border: `1px solid ${C.border}`,
                  },
                }}
              >
                {saving ? "Sending..." : selectedIds.length ? `Send to ${selectedIds.length}` : "Send Message"}
              </Button>
              {!canSend && !saving && (
                <Typography sx={{ fontSize: "11px", color: "#94a3b8" }}>
                  {selectedIds.length === 0 ? "Select at least one student" : "Write a message to send"}
                </Typography>
              )}
            </Stack>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              border: `1px solid ${C.border}`,
              borderRadius: RADIUS,
              overflowX: "auto",
              maxHeight: "58vh",
            }}
          >
            <Table stickyHeader size="small" sx={{ minWidth: 1020 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      backgroundColor: C.primarySoft,
                      fontWeight: 700,
                      fontSize: "11.5px",
                      color: "#3730a3",
                      py: 1.1,
                      borderBottom: `2px solid ${C.primary}`,
                      borderRight: "1px solid #e0e7ff",
                      whiteSpace: "nowrap",
                      "&:last-of-type": { borderRight: "none" },
                    },
                  }}
                >
                  <TableCell sx={{ width: 48 }}>
                    <Checkbox
                      size="small"
                      checked={allChecked}
                      indeterminate={someChecked}
                      onChange={toggleSelectAll}
                      disabled={sortedStudents.length === 0}
                      sx={checkboxSx}
                    />
                  </TableCell>
                  <TableCell sx={{ width: 56 }}>S.no</TableCell>
                  {sortCell("username", "Username")}
                  {sortCell("className", "Class")}
                  {sortCell("section", "Section")}
                  {sortCell("rollNo", "Roll No")}
                  {sortCell("name", "Name")}
                  <TableCell>Father Name</TableCell>
                  <TableCell>Contact No.</TableCell>
                  {sortCell("admissionNo", "Admission No.")}
                  {sortCell("stoppageName", "Stoppage Name")}
                </TableRow>
              </TableHead>

              <TableBody>
                {smsLoading ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={28} sx={{ color: C.primary }} />
                    </TableCell>
                  </TableRow>
                ) : sortedStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center" sx={{ py: 8, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={0.75}>
                        <InboxIcon sx={{ fontSize: 42, color: "#c7d2fe" }} />
                        <Typography sx={{ color: C.muted, fontSize: "12.5px", fontWeight: 500 }}>
                          {hasSearched ? "No students found" : "No Data"}
                        </Typography>
                        <Typography sx={{ color: "#94a3b8", fontSize: "11px" }}>
                          {hasSearched
                            ? "Try a different stoppage or status"
                            : "Select a route and click Search"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedStudents.map((student, index) => {
                    const checked = selectedIds.includes(student._id);
                    return (
                      <TableRow
                        key={student._id || index}
                        hover
                        selected={checked}
                        sx={{
                          transition: "background-color .15s",
                          "&:nth-of-type(even)": { backgroundColor: "#fafbff" },
                          "&:hover": { backgroundColor: `${C.primarySoft} !important` },
                          "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: `${C.greenSoft} !important` },
                          "& td": {
                            fontSize: "12px",
                            color: C.text,
                            py: 0.9,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell>
                          <Checkbox
                            size="small"
                            checked={checked}
                            onChange={() => toggleSelectOne(student._id)}
                            sx={{ ...checkboxSx, "&.Mui-checked": { color: C.green } }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: `${C.muted} !important` }}>{index + 1}</TableCell>
                        <TableCell>{student.username}</TableCell>
                        <TableCell>
                          {student.className ? (
                            <Chip size="small" label={student.className} sx={chipSx(C.skySoft, C.sky)} />
                          ) : (
                            ""
                          )}
                        </TableCell>
                        <TableCell>
                          {student.section ? (
                            <Chip size="small" label={student.section} sx={chipSx(C.violetSoft, C.violet)} />
                          ) : (
                            ""
                          )}
                        </TableCell>
                        <TableCell>{student.rollNo}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar
                              sx={{
                                width: 22,
                                height: 22,
                                fontSize: "11px",
                                fontWeight: 600,
                                bgcolor: avatarColor(student.name),
                                borderRadius: "4px",
                              }}
                            >
                              {(student.name || "?").charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography
                              component="button"
                              type="button"
                              onClick={() => navigate(`/school/students/admission/view/${student._id}`)}
                              sx={{
                                border: 0,
                                p: 0,
                                background: "transparent",
                                textAlign: "left",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: C.primary,
                                cursor: "pointer",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {student.name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{student.fatherName}</TableCell>
                        <TableCell>{student.contactNo}</TableCell>
                        <TableCell>{student.admissionNo}</TableCell>
                        <TableCell>
                          {student.stoppageName ? (
                            <Chip size="small" label={student.stoppageName} sx={chipSx(C.tealSoft, C.teal)} />
                          ) : (
                            ""
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearTransportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearTransportNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearTransportNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearTransportNotice())}
          variant="filled"
          sx={{ borderRadius: RADIUS, fontSize: "12.5px" }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}