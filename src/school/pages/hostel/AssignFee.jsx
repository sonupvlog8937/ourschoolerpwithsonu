import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
import { InboxOutlined as InboxIcon } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  assignStudentHostelFee,
  clearHostelNotice,
  fetchAssignFeeOptions,
  searchAssignFeeStudents,
} from "../../../state/hostelSlice";

const ACCENT = "#db2777";
const ACCENT_HOVER = "#be185d";
const STUDENT_TYPES = ["General", "Staff's Kid", "RTE"];
const GENDERS = ["Male", "Female", "Other"];

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: "4px",
    fontSize: "12px",
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: ACCENT,
    },
  },
};

const pageSx = {
  background: "linear-gradient(160deg, #fdf2f8 0%, #f8fafc 45%, #fff7ed 100%)",
  "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiTableCell-root": { fontSize: "12.5px" },
  "& .MuiCard-root": { borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #db2777", boxShadow: "0 4px 14px rgba(15,23,42,0.07)" },
  "& .MuiCardContent-root > p.MuiTypography-root:first-of-type": { color: "#be185d", background: "#fdf2f8", borderLeft: "4px solid #f97316", padding: "7px 10px", borderRadius: "3px", fontWeight: 700 },
  "& .MuiButton-root": { borderRadius: "4px", textTransform: "none", fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-contained": { color: "#fff", background: "linear-gradient(90deg, #db2777, #f97316)", "&:hover": { filter: "brightness(1.08)", transform: "translateY(-1px)" }, "&.Mui-disabled": { opacity: 0.55 } },
  "& .MuiOutlinedInput-root": { borderRadius: "4px", backgroundColor: "#fff", transition: "box-shadow .2s ease", "&:hover fieldset": { borderColor: "#db2777" }, "&.Mui-focused": { boxShadow: "0 0 0 3px #db277722" } },
  "& .MuiTableContainer-root": { borderRadius: "4px" },
  "& .MuiTableHead-root .MuiTableCell-root": { background: "#db2777", color: "#fff", fontWeight: 700, borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiTableHead-root .MuiTableSortLabel-root, & .MuiTableHead-root .MuiTableSortLabel-icon": { color: "#fff !important" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": { backgroundColor: "#fdf2f8" },
  "& .MuiSwitch-switchBase.Mui-checked": { color: "#16a34a" },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16a34a" },
  "& .MuiPaginationItem-root": { borderRadius: "4px" },
  "& .MuiPaginationItem-root.Mui-selected": { backgroundColor: "#db2777", color: "#fff" },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important", transform: "none !important" } },
};

export default function AssignFee() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    recordsByResource = {},
    assignFeeOptions = { classes: [], sections: [] },
    assignFeeStudents = [],
    assignFeeLoading = false,
    error = null,
    success = null,
  } = useSelector((state) => state.hostel || {});

  const roomTypes = recordsByResource["room-type"] || [];
  const classes = assignFeeOptions.classes || [];
  const sections = assignFeeOptions.sections || [];

  const [filters, setFilters] = useState({
    username: "",
    classId: "",
    section: "",
    studentType: "",
    gender: "",
    rollNo: "",
    admissionNo: "",
    search: "",
  });
  const [hasSearched, setHasSearched] = useState(false);
  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  useEffect(() => {
    dispatch(fetchAssignFeeOptions());
  }, [dispatch]);

  const handleSearch = () => {
    setHasSearched(true);
    const params = {};
    if (filters.username.trim()) params.username = filters.username.trim();
    if (filters.classId) params.classId = filters.classId;
    if (filters.section) params.section = filters.section;
    if (filters.studentType) params.studentType = filters.studentType;
    if (filters.gender) params.gender = filters.gender;
    if (filters.rollNo.trim()) params.rollNo = filters.rollNo.trim();
    if (filters.admissionNo.trim()) params.admissionNo = filters.admissionNo.trim();
    if (filters.search.trim()) params.search = filters.search.trim();
    dispatch(searchAssignFeeStudents(params));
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
    if (!sortBy) return assignFeeStudents;
    return [...assignFeeStudents].sort((a, b) => {
      const valA = String(a[sortBy] || "").toLowerCase();
      const valB = String(b[sortBy] || "").toLowerCase();
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [hasSearched, assignFeeStudents, sortBy, sortDir]);

  const handleRoomTypeChange = (student, nextRoomTypeId) => {
    const selected = roomTypes.find((rt) => rt._id === nextRoomTypeId);
    dispatch(
      assignStudentHostelFee({
        studentId: student._id,
        roomTypeId: nextRoomTypeId || "",
        roomTypeName: selected?.data?.roomType || "",
        rent: selected?.data?.rent ?? selected?.data?.cost ?? 0,
      })
    );
  };

  const onEnter = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: "#f3f5f9", minHeight: "calc(100vh - 64px)", ...pageSx }}>
      <Card
        elevation={0}
        sx={{
          borderRadius: "4px",
          border: "1px solid #e5e7eb",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
          backgroundColor: "#ffffff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Header */}
          <Typography
            sx={{
              color: ACCENT,
              fontWeight: 600,
              fontSize: "14px",
              letterSpacing: "0.02em",
              mb: 2.25,
            }}
          >
            ASSIGN HOSTEL FEE
          </Typography>

          {/* Filter Row 1 */}
          <Grid container spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
            <Grid item xs={12} sm={6} md={2}>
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
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={filters.classId}
                  onChange={(e) => setFilters((prev) => ({ ...prev, classId: e.target.value }))}
                  renderValue={(val) => {
                    if (!val) return <Typography sx={{ color: "#9ca3af", fontSize: "12px" }}>Class</Typography>;
                    return classes.find((c) => c._id === val)?.class_text || val;
                  }}
                >
                  <MenuItem value="">All Classes</MenuItem>
                  {classes.map((cls) => (
                    <MenuItem key={cls._id} value={cls._id}>
                      {cls.class_text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={filters.section}
                  onChange={(e) => setFilters((prev) => ({ ...prev, section: e.target.value }))}
                  renderValue={(val) => {
                    if (!val) return <Typography sx={{ color: "#9ca3af", fontSize: "12px" }}>Section</Typography>;
                    return val;
                  }}
                >
                  <MenuItem value="">All Sections</MenuItem>
                  {sections.map((sec) => (
                    <MenuItem key={sec._id} value={sec.name}>
                      {sec.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={filters.studentType}
                  onChange={(e) => setFilters((prev) => ({ ...prev, studentType: e.target.value }))}
                  renderValue={(val) => {
                    if (!val) return <Typography sx={{ color: "#9ca3af", fontSize: "12px" }}>Student Type</Typography>;
                    return val;
                  }}
                >
                  <MenuItem value="">All Types</MenuItem>
                  {STUDENT_TYPES.map((st) => (
                    <MenuItem key={st} value={st}>
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small" sx={fieldSx}>
                <Select
                  displayEmpty
                  value={filters.gender}
                  onChange={(e) => setFilters((prev) => ({ ...prev, gender: e.target.value }))}
                  renderValue={(val) => {
                    if (!val) return <Typography sx={{ color: "#9ca3af", fontSize: "12px" }}>Gender</Typography>;
                    return val;
                  }}
                >
                  <MenuItem value="">All Genders</MenuItem>
                  {GENDERS.map((g) => (
                    <MenuItem key={g} value={g}>
                      {g}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2}>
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
          </Grid>

          {/* Filter Row 2 */}
          <Grid container spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
            <Grid item xs={12} sm={4} md={2}>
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

            <Grid item xs={12} sm={4} md={2}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search"
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                onKeyDown={onEnter}
                sx={fieldSx}
              />
            </Grid>

            <Grid item xs={12} sm={4} md={2}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleSearch}
                disabled={assignFeeLoading}
                sx={{
                  height: 36,
                  backgroundColor: ACCENT,
                  "&:hover": { backgroundColor: ACCENT_HOVER },
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "12px",
                  borderRadius: "4px",
                  boxShadow: "none",
                }}
              >
                {assignFeeLoading ? "Searching..." : "Search"}
              </Button>
            </Grid>
          </Grid>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e8ecf1",
              borderRadius: "4px",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 1020 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "#f8fafc",
                    "& th": {
                      fontWeight: 600,
                      fontSize: "12.5px",
                      color: "#334155",
                      py: 1.5,
                      borderBottom: "1px solid #e8ecf1",
                      borderRight: "1px solid #f1f5f9",
                      whiteSpace: "nowrap",
                      "&:last-of-type": { borderRight: "none" },
                    },
                  }}
                >
                  <TableCell sx={{ width: 56 }}>S.no</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === "username"}
                      direction={sortBy === "username" ? sortDir : "asc"}
                      onClick={() => handleSort("username")}
                    >
                      Username
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === "className"}
                      direction={sortBy === "className" ? sortDir : "asc"}
                      onClick={() => handleSort("className")}
                    >
                      Class
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === "section"}
                      direction={sortBy === "section" ? sortDir : "asc"}
                      onClick={() => handleSort("section")}
                    >
                      Section
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === "rollNo"}
                      direction={sortBy === "rollNo" ? sortDir : "asc"}
                      onClick={() => handleSort("rollNo")}
                    >
                      Roll No
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === "name"}
                      direction={sortBy === "name" ? sortDir : "asc"}
                      onClick={() => handleSort("name")}
                    >
                      Name
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ width: 190 }}>Change Room Type</TableCell>
                  <TableCell>Father Name</TableCell>
                  <TableCell>Contact No.</TableCell>
                  <TableCell>Admission No.</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {assignFeeLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 8 }}>
                      <CircularProgress size={30} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : sortedStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 8, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                        <InboxIcon sx={{ fontSize: 44, color: "#d1d5db" }} />
                        <Typography variant="body2" sx={{ color: "#9ca3af", fontSize: "12px" }}>
                          No Data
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
                        "& td": {
                          fontSize: "12px",
                          color: "#334155",
                          py: 1.25,
                          borderBottom: "1px solid #f1f5f9",
                        },
                      }}
                    >
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{student.username}</TableCell>
                      <TableCell>{student.className}</TableCell>
                      <TableCell>{student.section}</TableCell>
                      <TableCell>{student.rollNo}</TableCell>
                      <TableCell>
                        <Typography
                          component="button"
                          type="button"
                          onClick={() => navigate(`/school/students/admission/view/${student._id}`)}
                          sx={{
                            border: 0,
                            p: 0,
                            background: "transparent",
                            textAlign: "left",
                            color: "#2563eb",
                            fontSize: "12px",
                            fontWeight: 500,
                            cursor: "pointer",
                            "&:hover": { textDecoration: "underline" },
                          }}
                        >
                          {student.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <FormControl fullWidth size="small" sx={fieldSx}>
                          <Select
                            displayEmpty
                            value={student.roomTypeId || ""}
                            onChange={(e) => handleRoomTypeChange(student, e.target.value)}
                            renderValue={(val) => {
                              if (!val) return "---";
                              const rt = roomTypes.find((r) => r._id === val);
                              if (!rt) return student.roomTypeLabel || "---";
                              return `${rt.data?.roomType || ""} (${rt.data?.rent ?? rt.data?.cost ?? 0})`;
                            }}
                          >
                            <MenuItem value="">---</MenuItem>
                            {roomTypes.map((rt) => (
                              <MenuItem key={rt._id} value={rt._id}>
                                {`${rt.data?.roomType || "Room Type"} (${rt.data?.rent ?? rt.data?.cost ?? 0})`}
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
        onClose={() => dispatch(clearHostelNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearHostelNotice())}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearHostelNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearHostelNotice())}
          variant="filled"
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}