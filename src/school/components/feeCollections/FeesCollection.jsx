import { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, Chip, CircularProgress, FormControl, InputLabel, MenuItem, Pagination, Paper,
  Select, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField,
  Typography, InputAdornment, IconButton, Tooltip,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
  AccountBalance as AccountBalanceIcon,
  Payments as PaymentsIcon,
  Inbox as InboxIcon,
  Tune as TuneIcon,
  PeopleAlt as PeopleAltIcon,
} from "@mui/icons-material";
import { alpha, styled, keyframes } from "@mui/material/styles";
import axios from "axios";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import {
  fetchFeeStudents,
  setFeeFilters,
  setSelectedStudent,
  clearFeeMessages,
  selectFeeCollectionFilters,
} from "../../../state/feeCollectionSlice";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const BRAND = {
  primary: "#7C3AED", primaryDark: "#6D28D9", white: "#FFFFFF", purple50: "#FAF5FF",
  pink: "#DB2777", cyan: "#0891B2", amber: "#F59E0B", green: "#16A34A", orange: "#EA580C",
};
const PALETTE = ["#7C3AED", "#0891B2", "#EA580C", "#DB2777", "#16A34A", "#2563EB", "#D97706", "#0D9488"];
const colorFor = (str = "") => PALETTE[[...String(str)].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
const initials = (name = "") => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

const RADIUS = "6px";
const RADIUS_SM = "4px";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const smooth = `all .22s ${EASE}`;
const grad = (a, b) => `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); }`;
const barGrow = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const spinOnce = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const REDUCED = { "@media (prefers-reduced-motion: reduce)": { animation: "none !important", transition: "none !important" } };

// ─── Styled Components ────────────────────────────────────────────────────────
const PageContainer = styled(Box)({
  padding: "clamp(12px, 2.2vw, 24px)",
  minHeight: "100vh",
  fontSize: 12.5,
  background: `radial-gradient(800px 380px at 0% 0%, ${alpha(BRAND.primary, 0.14)} 0%, transparent 60%), radial-gradient(700px 380px at 100% 0%, ${alpha(BRAND.amber, 0.14)} 0%, transparent 60%), radial-gradient(760px 420px at 50% 105%, ${alpha(BRAND.pink, 0.1)} 0%, transparent 60%), #F8FAFC`,
});

const GlassCard = styled(Paper)({
  position: "relative",
  background: "rgba(255,255,255,0.94)",
  backdropFilter: "blur(10px)",
  border: `1px solid ${alpha(BRAND.primary, 0.16)}`,
  borderRadius: RADIUS,
  boxShadow: `0 8px 24px ${alpha(BRAND.primary, 0.07)}`,
  transition: smooth,
  animation: `${fadeUp} .45s ${EASE} backwards`,
  ...REDUCED,
});

const fieldRoot = {
  borderRadius: RADIUS, background: BRAND.white, fontSize: 12.5, transition: smooth,
  "& fieldset": { borderColor: "#DBE2EC", transition: smooth },
  "&:hover fieldset": { borderColor: alpha(BRAND.primary, 0.5) },
  "&.Mui-focused fieldset": { borderColor: BRAND.primary, borderWidth: 1 },
  "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(BRAND.primary, 0.14)}` },
};
const fieldExtras = {
  "& .MuiInputBase-input": { fontSize: 12.5 },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color: BRAND.primary },
};
const SearchField = styled(TextField)({ "& .MuiOutlinedInput-root": fieldRoot, ...fieldExtras });
const SelectField = styled(FormControl)({ "& .MuiOutlinedInput-root": fieldRoot, ...fieldExtras, "& .MuiSelect-select": { fontSize: 12.5 } });

const menuProps = { PaperProps: { sx: { borderRadius: RADIUS, border: "1px solid #E2E8F0", boxShadow: "0 8px 24px rgba(15,23,42,.12)" } } };
const menuItemSx = { fontSize: 12.5, minHeight: 32, transition: smooth, "&.Mui-selected": { bgcolor: alpha(BRAND.primary, 0.1), fontWeight: 600 } };

const headCell = { fontWeight: 800, fontSize: 11, py: 1, px: 1.25, whiteSpace: "nowrap", color: "#5B21B6", borderBottom: `2px solid ${alpha(BRAND.primary, 0.3)}` };
const bodyCell = { fontSize: 12, py: 0.9, px: 1.25, color: "#334155", borderBottom: "1px solid #EEF2F7" };

const iconBtn = (c) => ({
  borderRadius: RADIUS, border: `1px solid ${alpha(c, 0.3)}`, bgcolor: alpha(c, 0.08), color: c, transition: smooth,
  "&:hover": { bgcolor: alpha(c, 0.18), transform: "translateY(-1px)" },
});
const solidBtn = (a, b) => ({
  textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: RADIUS, boxShadow: "none", color: "#fff",
  backgroundImage: grad(a, b), backgroundSize: "140% 100%", backgroundPosition: "0% 0%", transition: smooth,
  "&:hover": { backgroundPosition: "100% 0%", boxShadow: `0 6px 16px ${alpha(a, 0.35)}`, transform: "translateY(-1px)" },
  "&:active": { transform: "translateY(0)" }, ...REDUCED,
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function FeesCollection() {
  useDocumentTitle("Collect Fees");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { students, studentsPagination, studentsLoading, error } = useSelector((s) => s.feeCollection);
  const filters = useSelector(selectFeeCollectionFilters);

  const [classes, setClasses] = useState([]);
  const [searchInput, setSearchInput] = useState(filters.search);
  const [spin, setSpin] = useState(false);
  const debounceRef = useRef(null);

  // ─── Fetch Classes ────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await axios.get("/api/class/all");
        setClasses(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch classes:", err);
      }
    };
    fetchClasses();
  }, []);

  // ─── Fetch Students ───────────────────────────────────────────────────────
  const fetchData = useCallback(() => {
    console.log("Fetching students with filters:", filters);
    dispatch(fetchFeeStudents(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    setSpin(true);
    setTimeout(() => setSpin(false), 650);
    fetchData();
  };

  // ─── Handle Search ────────────────────────────────────────────────────────
  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      dispatch(setFeeFilters({ search: value, page: 1 }));
    }, 400);
  };

  // ─── Handle Filter Change ─────────────────────────────────────────────────
  const handleFilterChange = (key, value) => {
    dispatch(setFeeFilters({ [key]: value, page: 1 }));
  };

  // ─── Handle Student Select ────────────────────────────────────────────────
  const handleStudentSelect = (student) => {
    dispatch(setSelectedStudent(student));
    navigate(`/school/fee-collection/collect/${student._id}`);
  };

  // ─── Clear Messages ───────────────────────────────────────────────────────
  useEffect(() => {
    if (error) {
      const t = setTimeout(() => dispatch(clearFeeMessages()), 3500);
      return () => clearTimeout(t);
    }
  }, [error, dispatch]);

  // Get unique sections from students
  const sections = [...new Set(students.map((s) => s.section).filter(Boolean))];

  const firstLoad = studentsLoading && students.length === 0;
  const COLS = 8;

  return (
    <PageContainer>
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <Stack direction="row" alignItems="center" spacing={1.25} mb={2} sx={{ animation: `${fadeUp} .45s ${EASE} backwards`, ...REDUCED }}>
        <Box sx={{ width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: RADIUS, backgroundImage: grad(BRAND.primary, BRAND.pink), boxShadow: `0 6px 16px ${alpha(BRAND.primary, 0.32)}` }}>
          <AccountBalanceIcon sx={{ fontSize: 20, color: "#fff" }} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, color: "#4C1D95", fontSize: 17, lineHeight: 1.2 }}>
            Collect Fees {studentsPagination.total > 0 && `(${studentsPagination.total} Students)`}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>Search and select a student to collect fees</Typography>
          <Box sx={{ mt: 0.6, height: 3, width: 90, borderRadius: 2, transformOrigin: "left", backgroundImage: `linear-gradient(90deg, ${BRAND.primary}, ${BRAND.amber}, ${BRAND.pink}, ${BRAND.cyan})`, animation: `${barGrow} .8s ${EASE} .15s backwards`, ...REDUCED }} />
        </Box>
      </Stack>

      {/* ── Error Display ────────────────────────────────────────────────── */}
      {error && (
        <Alert severity="error" variant="filled" sx={{ mb: 1.5, fontSize: 12, fontWeight: 600, borderRadius: RADIUS, py: 0.2, animation: `${fadeUp} .3s ${EASE}`, ...REDUCED }} onClose={() => dispatch(clearFeeMessages())}>
          {error}
        </Alert>
      )}

      {/* ── Select Criteria Card ─────────────────────────────────────────── */}
      <GlassCard elevation={0} sx={{ p: 2, mb: 2, animationDelay: "80ms" }}>
        <Stack direction="row" alignItems="center" spacing={0.9} sx={{ mb: 1.5 }}>
          <Box sx={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: RADIUS_SM, bgcolor: alpha(BRAND.cyan, 0.12), color: BRAND.cyan }}>
            <TuneIcon sx={{ fontSize: 15 }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#155E75" }}>Select Criteria</Typography>
        </Stack>

        <Grid2 container spacing={1.5} alignItems="flex-end">
          {/* Class Filter */}
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <SelectField fullWidth size="small">
              <InputLabel>Class *</InputLabel>
              <Select value={filters.classId || ""} label="Class *" MenuProps={menuProps}
                onChange={(e) => handleFilterChange("classId", e.target.value)}>
                <MenuItem value="" sx={menuItemSx}>Select</MenuItem>
                {classes.map((cls) => (
                  <MenuItem key={cls._id} value={cls._id} sx={menuItemSx}>{cls.className || cls.class_text}</MenuItem>
                ))}
              </Select>
            </SelectField>
          </Grid2>

          {/* Section Filter */}
          <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
            <SelectField fullWidth size="small">
              <InputLabel>Section</InputLabel>
              <Select value={filters.section || ""} label="Section" MenuProps={menuProps}
                onChange={(e) => handleFilterChange("section", e.target.value)}>
                <MenuItem value="" sx={menuItemSx}>Select</MenuItem>
                {sections.map((section) => (
                  <MenuItem key={section} value={section} sx={menuItemSx}>{section}</MenuItem>
                ))}
              </Select>
            </SelectField>
          </Grid2>

          {/* Search Field */}
          <Grid2 size={{ xs: 12, md: 4 }}>
            <SearchField
              fullWidth
              size="small"
              placeholder="Search By Student Name, Roll Number, Enroll Number, National Id, Local Id Etc."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      {studentsLoading ? <CircularProgress size={16} sx={{ color: BRAND.primary }} /> : <SearchIcon sx={{ fontSize: 18, color: BRAND.primary }} />}
                    </InputAdornment>
                  ),
                  endAdornment: searchInput ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => handleSearchChange("")} sx={{ color: "text.disabled", transition: smooth, "&:hover": { color: BRAND.pink, transform: "rotate(90deg)" } }}>
                        <ClearIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />
          </Grid2>

          {/* Action Buttons */}
          <Grid2 size={{ xs: 12, md: 2 }}>
            <Stack direction="row" spacing={1}>
              <Button fullWidth variant="contained" onClick={fetchData} startIcon={<SearchIcon sx={{ fontSize: 17 }} />}
                sx={{ ...solidBtn(BRAND.primary, BRAND.pink), height: 40 }}>
                Search
              </Button>
              <Tooltip title="Refresh" arrow>
                <IconButton onClick={handleRefresh} sx={{ ...iconBtn(BRAND.cyan), width: 40, height: 40 }}>
                  <RefreshIcon sx={{ fontSize: 18, animation: spin ? `${spinOnce} .65s ${EASE}` : "none", ...REDUCED }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Grid2>
        </Grid2>
      </GlassCard>

      {/* ── Student List Card ────────────────────────────────────────────── */}
      <GlassCard elevation={0} sx={{ p: 0, overflow: "hidden", animationDelay: "160ms" }}>
        <Box sx={{ height: 3, backgroundImage: `linear-gradient(90deg, ${BRAND.primary}, ${BRAND.amber}, ${BRAND.pink}, ${BRAND.cyan})` }} />
        <Box sx={{ px: 2, py: 1.2, backgroundImage: `linear-gradient(90deg, ${alpha(BRAND.primary, 0.08)}, ${alpha(BRAND.cyan, 0.05)})`, borderBottom: `1px solid ${alpha(BRAND.primary, 0.1)}` }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{ width: 24, height: 24, display: "grid", placeItems: "center", borderRadius: RADIUS_SM, bgcolor: alpha(BRAND.primary, 0.12), color: BRAND.primary }}>
              <PeopleAltIcon sx={{ fontSize: 15 }} />
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: 13, color: "#4C1D95" }}>Student List</Typography>
          </Stack>
        </Box>

        {firstLoad ? (
          <TableContainer>
            <Table size="small">
              <TableBody>
                {Array.from({ length: 6 }).map((_, r) => (
                  <TableRow key={r}>
                    {Array.from({ length: COLS }).map((__, c) => (
                      <TableCell key={c} sx={bodyCell}><Skeleton animation="wave" height={16} sx={{ borderRadius: RADIUS_SM, opacity: 1 - r * 0.12 }} /></TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : students.length === 0 ? (
          <Box sx={{ py: 6, textAlign: "center", animation: `${fadeUp} .4s ${EASE} backwards`, ...REDUCED }}>
            <Box sx={{ width: 48, height: 48, mx: "auto", mb: 1.2, display: "grid", placeItems: "center", borderRadius: RADIUS, bgcolor: alpha(BRAND.primary, 0.1), color: BRAND.primary }}>
              <InboxIcon sx={{ fontSize: 26 }} />
            </Box>
            <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#475569" }}>No students found</Typography>
            <Typography sx={{ fontSize: 11.5, color: "#94A3B8", mt: 0.4 }}>Select a class or search with different criteria.</Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table size="small" sx={{ minWidth: 860 }}>
                <TableHead>
                  <TableRow sx={{ backgroundImage: `linear-gradient(90deg, ${alpha(BRAND.primary, 0.1)}, ${alpha(BRAND.primary, 0.03)})` }}>
                    {["Class", "Section", "Admission No", "Student Name", "Father Name", "Date Of Birth", "Mobile No."].map((h) => (
                      <TableCell key={h} sx={headCell}>{h}</TableCell>
                    ))}
                    <TableCell sx={headCell} align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student, i) => {
                    const fullName = student.firstName
                      ? `${student.firstName} ${student.lastName || ""}`.trim()
                      : student.studentName || "Unknown";
                    const className = student.class?.className || "N/A";
                    const cColor = colorFor(className);
                    const sColor = colorFor(student.section);

                    return (
                      <TableRow key={student._id} hover sx={{
                        animation: `${fadeUp} .38s ${EASE} ${Math.min(i, 14) * 28}ms backwards`, ...REDUCED, transition: smooth,
                        "&:nth-of-type(even)": { bgcolor: "#FAFBFD" },
                        "&:hover": { backgroundColor: `${alpha(BRAND.primary, 0.06)} !important` },
                        "& td:first-of-type": { boxShadow: "inset 3px 0 0 transparent", transition: smooth },
                        "&:hover td:first-of-type": { boxShadow: `inset 3px 0 0 ${BRAND.primary}` },
                        "&:last-child td": { borderBottom: 0 },
                      }}>
                        <TableCell sx={bodyCell}>
                          <Chip size="small" label={className} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: RADIUS_SM, bgcolor: alpha(cColor, 0.1), color: cColor }} />
                        </TableCell>
                        <TableCell sx={bodyCell}>
                          {student.section
                            ? <Chip size="small" label={student.section} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: RADIUS_SM, bgcolor: alpha(sColor, 0.1), color: sColor }} />
                            : "N/A"}
                        </TableCell>
                        <TableCell sx={{ ...bodyCell, fontWeight: 600 }}>{student.admissionNo || student.admissionNumber || "N/A"}</TableCell>
                        <TableCell sx={bodyCell}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: 10.5, fontWeight: 800, bgcolor: alpha(cColor, 0.14), color: cColor, borderRadius: RADIUS_SM }}>{initials(fullName)}</Avatar>
                            <Box component="span" sx={{ fontWeight: 700, color: "#4C1D95" }}>{fullName}</Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={bodyCell}>{student.fatherName || "N/A"}</TableCell>
                        <TableCell sx={bodyCell}>
                          {student.dateOfBirth
                            ? new Date(student.dateOfBirth).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" })
                            : "N/A"}
                        </TableCell>
                        <TableCell sx={bodyCell}>{student.mobileNumber || "N/A"}</TableCell>
                        <TableCell align="center" sx={bodyCell}>
                          <Button size="small" variant="contained" startIcon={<PaymentsIcon sx={{ fontSize: 15 }} />}
                            onClick={() => handleStudentSelect(student)}
                            sx={{ ...solidBtn(BRAND.green, BRAND.cyan), fontSize: 11.5, px: 1.5, py: 0.5 }}>
                            Collect Fees
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Footer with Record Count */}
            <Box sx={{ px: 2, py: 1.1, borderTop: `1px solid ${alpha(BRAND.primary, 0.1)}`, bgcolor: alpha(BRAND.purple50, 0.5) }}>
              <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
                Records: {((studentsPagination.page - 1) * studentsPagination.limit) + 1} to {Math.min(studentsPagination.page * studentsPagination.limit, studentsPagination.total)} of {studentsPagination.total}
              </Typography>
            </Box>
          </>
        )}
      </GlassCard>

      {/* ── Pagination ───────────────────────────────────────────────────── */}
      {studentsPagination.pages > 1 && (
        <GlassCard elevation={0} sx={{ p: 1.25, mt: 1.5, animationDelay: "240ms" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontSize: 11.5, color: "#64748B" }}>
              Showing page {studentsPagination.page} of {studentsPagination.pages}
            </Typography>
            <Pagination
              count={studentsPagination.pages}
              page={studentsPagination.page}
              onChange={(_, page) => handleFilterChange("page", page)}
              size="small"
              sx={{
                "& .MuiPaginationItem-root": { borderRadius: RADIUS_SM, fontWeight: 700, fontSize: 11.5, transition: smooth, "&:hover": { bgcolor: alpha(BRAND.primary, 0.1) } },
                "& .Mui-selected": { backgroundImage: `${grad(BRAND.primary, BRAND.pink)} !important`, color: "white !important", boxShadow: `0 4px 10px ${alpha(BRAND.primary, 0.3)}` },
              }}
            />
          </Stack>
        </GlassCard>
      )}
    </PageContainer>
  );
}