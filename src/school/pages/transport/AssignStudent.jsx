import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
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
  DirectionsBus as BusIcon,
  InboxOutlined as InboxIcon,
  RestartAlt as ResetIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  assignStudentStoppage,
  clearTransportNotice,
  fetchAssignStudentOptions,
  searchAssignStudents,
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
  text: "#1e293b",
  muted: "#64748b",
  border: "#e2e8f0",
  bg: "#f4f6fb",
};
const RADIUS = "4px";
const AVATAR_COLORS = [C.primary, C.teal, C.sky, C.violet, C.amber, C.rose, C.green];

const avatarColor = (name = "") => {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12px",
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
  "& .MuiInputBase-input::placeholder": { fontSize: "12px", opacity: 0.7 },
};

const cardSx = {
  borderRadius: "6px",
  border: `1px solid ${C.border}`,
  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
  backgroundColor: "#fff",
  overflow: "hidden",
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

const placeholder = (text) => (
  <Typography sx={{ color: "#94a3b8", fontSize: "12px" }}>{text}</Typography>
);

export default function AssignStudent() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    recordsByResource = {},
    assignOptions = { classes: [], sections: [] },
    assignStudents = [],
    assignLoading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.transport || {});

  const routes = recordsByResource.routes || [];
  const allStoppages = recordsByResource.stoppage || [];
  const classes = assignOptions.classes || [];
  const sections = assignOptions.sections || [];

  const emptyFilters = {
    username: "",
    classId: "",
    section: "",
    rollNo: "",
    admissionNo: "",
    search: "",
  };

  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    dispatch(fetchAssignStudentOptions());
  }, [dispatch]);

  const routeStoppages = useMemo(() => {
    if (!selectedRouteId) return allStoppages;
    return allStoppages.filter((s) => String(s.data?.routeId) === String(selectedRouteId));
  }, [allStoppages, selectedRouteId]);

  const runSearch = (f) => {
    const params = {};
    if (f.username.trim()) params.username = f.username.trim();
    if (f.classId) params.classId = f.classId;
    if (f.section) params.section = f.section;
    if (f.rollNo.trim()) params.rollNo = f.rollNo.trim();
    if (f.admissionNo.trim()) params.admissionNo = f.admissionNo.trim();
    if (f.search.trim()) params.search = f.search.trim();
    setHasSearched(true);
    dispatch(searchAssignStudents(params));
  };

  const handleSearch = () => runSearch(filters);

  const handleReset = () => {
    setFilters(emptyFilters);
    setSelectedRouteId("");
    setSortBy(null);
    setSortDir("asc");
    setHasSearched(false);
  };

  const onEnter = (e) => {
    if (e.key === "Enter") handleSearch();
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
    if (!hasSearched) return [];
    if (!sortBy) return assignStudents;
    return [...assignStudents].sort((a, b) => {
      const valA = String(a[sortBy] || "").toLowerCase();
      const valB = String(b[sortBy] || "").toLowerCase();
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [hasSearched, assignStudents, sortBy, sortDir]);

  const handleStoppageChange = (student, nextStoppageId) => {
    const selectedStoppage = allStoppages.find((s) => s._id === nextStoppageId);
    const selectedRoute = routes.find((r) => r._id === (selectedRouteId || selectedStoppage?.data?.routeId));

    dispatch(
      assignStudentStoppage({
        studentId: student._id,
        routeId: selectedRoute?._id || selectedStoppage?.data?.routeId || "",
        routeName: selectedRoute?.data?.routeName || selectedStoppage?.data?.routeName || "",
        stoppageId: nextStoppageId || "",
        stoppageName: selectedStoppage?.data?.stoppageName || "",
        farePerStudent: selectedStoppage?.data?.farePerStudent ?? 0,
      })
    );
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

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: C.bg, minHeight: "calc(100vh - 64px)" }}>
      <Card elevation={0} sx={cardSx}>
        {/* Colourful top strip */}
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
              <Avatar sx={{ width: 28, height: 28, bgcolor: C.primarySoft, color: C.primary, borderRadius: RADIUS }}>
                <BusIcon sx={{ fontSize: 17 }} />
              </Avatar>
              <Box>
                <Typography sx={{ color: C.text, fontWeight: 700, fontSize: "13.5px", lineHeight: 1.2 }}>
                  Assign Student
                </Typography>
                <Typography sx={{ color: C.muted, fontSize: "11px" }}>
                  Filter students and assign a route stoppage
                </Typography>
              </Box>
            </Stack>
            <Chip
              size="small"
              label={`${sortedStudents.length} student${sortedStudents.length === 1 ? "" : "s"}`}
              sx={{
                borderRadius: RADIUS,
                fontSize: "11px",
                fontWeight: 600,
                height: 22,
                bgcolor: C.violetSoft,
                color: C.violet,
              }}
            />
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
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Route</FieldLabel>
                <FormControl
                  fullWidth
                  size="small"
                  sx={{
                    ...fieldSx,
                    "& .MuiOutlinedInput-root fieldset": { borderColor: "#a5b4fc" },
                  }}
                >
                  <Select
                    displayEmpty
                    value={selectedRouteId}
                    onChange={(e) => setSelectedRouteId(e.target.value)}
                    renderValue={(val) => {
                      if (!val) return placeholder("All Routes");
                      const r = routes.find((rt) => rt._id === val);
                      return r?.data?.routeName || r?.data?.name || val;
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: "12px" }}>All Routes</MenuItem>
                    {routes.map((rt) => (
                      <MenuItem key={rt._id} value={rt._id} sx={{ fontSize: "12px" }}>
                        {rt.data?.routeName || rt.data?.name || "Unnamed Route"}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Username</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Username"
                  value={filters.username}
                  onChange={(e) => setFilters((prev) => ({ ...prev, username: e.target.value }))}
                  onKeyDown={onEnter}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Class</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={filters.classId}
                    onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
                    renderValue={(val) => {
                      if (!val) return placeholder("All Classes");
                      return classes.find((c) => c._id === val)?.class_text || val;
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: "12px" }}>All Classes</MenuItem>
                    {classes.map((cls) => (
                      <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: "12px" }}>
                        {cls.class_text}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Section</FieldLabel>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    displayEmpty
                    value={filters.section}
                    onChange={(e) => setFilters((prev) => ({ ...prev, section: e.target.value }))}
                    renderValue={(val) => (val ? val : placeholder("All Sections"))}
                  >
                    <MenuItem value="" sx={{ fontSize: "12px" }}>All Sections</MenuItem>
                    {sections.map((sec) => (
                      <MenuItem key={sec._id} value={sec.name} sx={{ fontSize: "12px" }}>
                        {sec.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Roll No.</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Roll No."
                  value={filters.rollNo}
                  onChange={(e) => setFilters((prev) => ({ ...prev, rollNo: e.target.value }))}
                  onKeyDown={onEnter}
                  sx={fieldSx}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <FieldLabel>Admission No.</FieldLabel>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Admission No."
                  value={filters.admissionNo}
                  onChange={(e) => setFilters((prev) => ({ ...prev, admissionNo: e.target.value }))}
                  onKeyDown={onEnter}
                  sx={fieldSx}
                />
              </Grid>
            </Grid>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
              <TextField
                size="small"
                placeholder="Quick search (name, father, contact...)"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                onKeyDown={onEnter}
                sx={{ width: { xs: "100%", sm: 280 }, ...fieldSx }}
              />
              <Button
                variant="contained"
                onClick={handleSearch}
                disabled={assignLoading}
                startIcon={<SearchIcon sx={{ fontSize: 16 }} />}
                sx={{
                  height: 32,
                  backgroundColor: C.primary,
                  "&:hover": { backgroundColor: C.primaryDark },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "12px",
                  borderRadius: RADIUS,
                  px: 2,
                  boxShadow: "none",
                  transition: "all .2s",
                }}
              >
                Search
              </Button>
              <Button
                variant="outlined"
                onClick={handleReset}
                disabled={assignLoading}
                startIcon={<ResetIcon sx={{ fontSize: 16 }} />}
                sx={{
                  height: 32,
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "12px",
                  borderRadius: RADIUS,
                  px: 1.75,
                  borderColor: "#fdba74",
                  color: C.amber,
                  "&:hover": { borderColor: C.amber, backgroundColor: C.amberSoft },
                }}
              >
                Reset
              </Button>
            </Stack>
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              border: `1px solid ${C.border}`,
              borderRadius: RADIUS,
              overflowX: "auto",
              maxHeight: "62vh",
            }}
          >
            <Table stickyHeader size="small" sx={{ minWidth: 1120 }}>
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
                  <TableCell sx={{ width: 56 }}>S.no</TableCell>
                  {sortCell("username", "Username")}
                  {sortCell("className", "Class")}
                  {sortCell("section", "Section")}
                  {sortCell("rollNo", "Roll No")}
                  {sortCell("name", "Name")}
                  <TableCell>Current Stoppage</TableCell>
                  <TableCell sx={{ width: 200 }}>Change Stoppage</TableCell>
                  <TableCell>Father Name</TableCell>
                  <TableCell>Contact No.</TableCell>
                  <TableCell>Admission No.</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {assignLoading ? (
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
                            ? "Try changing or resetting the filters"
                            : "Use the filters above and click Search"}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedStudents.map((student, index) => (
                    <TableRow
                      key={student._id || index}
                      hover
                      sx={{
                        transition: "background-color .15s",
                        "&:nth-of-type(even)": { backgroundColor: "#fafbff" },
                        "&:hover": { backgroundColor: `${C.primarySoft} !important` },
                        "& td": {
                          fontSize: "12px",
                          color: C.text,
                          py: 0.9,
                          borderBottom: "1px solid #f1f5f9",
                        },
                      }}
                    >
                      <TableCell sx={{ color: `${C.muted} !important` }}>{index + 1}</TableCell>
                      <TableCell>{student.username}</TableCell>
                      <TableCell>
                        {student.className ? (
                          <Chip
                            size="small"
                            label={student.className}
                            sx={{
                              borderRadius: "3px",
                              height: 20,
                              fontSize: "11px",
                              fontWeight: 600,
                              bgcolor: C.skySoft,
                              color: C.sky,
                            }}
                          />
                        ) : (
                          ""
                        )}
                      </TableCell>
                      <TableCell>
                        {student.section ? (
                          <Chip
                            size="small"
                            label={student.section}
                            sx={{
                              borderRadius: "3px",
                              height: 20,
                              fontSize: "11px",
                              fontWeight: 600,
                              bgcolor: C.violetSoft,
                              color: C.violet,
                            }}
                          />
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
                      <TableCell>
                        {student.currentStoppage ? (
                          <Chip
                            size="small"
                            label={student.currentStoppage}
                            sx={{
                              borderRadius: "3px",
                              height: 20,
                              fontSize: "11px",
                              fontWeight: 600,
                              bgcolor: C.tealSoft,
                              color: C.teal,
                            }}
                          />
                        ) : (
                          <Typography sx={{ fontSize: "11.5px", color: "#cbd5e1" }}>Not assigned</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <FormControl
                          fullWidth
                          size="small"
                          sx={{
                            ...fieldSx,
                            "& .MuiOutlinedInput-root fieldset": {
                              borderColor: student.stoppageId ? "#86efac" : C.border,
                            },
                          }}
                        >
                          <Select
                            displayEmpty
                            value={student.stoppageId || ""}
                            onChange={(e) => handleStoppageChange(student, e.target.value)}
                            renderValue={(val) => {
                              if (!val) return <span style={{ color: "#94a3b8" }}>Select stoppage</span>;
                              const stp = allStoppages.find((s) => s._id === val);
                              if (!stp) return student.currentStoppage || "---";
                              return `${stp.data?.stoppageName || ""} (₹${stp.data?.farePerStudent ?? 0})`;
                            }}
                          >
                            <MenuItem value="" sx={{ fontSize: "12px" }}>---</MenuItem>
                            {routeStoppages.map((stp) => (
                              <MenuItem key={stp._id} value={stp._id} sx={{ fontSize: "12px" }}>
                                {`${stp.data?.stoppageName || "Stoppage"} (₹${stp.data?.farePerStudent ?? 0})`}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>{student.fatherName}</TableCell>
                      <TableCell>{student.contactNo}</TableCell>
                      <TableCell>{student.admissionNo}</TableCell>
                    </TableRow>
                  ))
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