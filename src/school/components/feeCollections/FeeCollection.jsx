import { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Avatar,
  Card,
  CardContent,
  Divider,
  Grow,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Refresh as RefreshIcon,
  AccountBalance as AccountBalanceIcon,
  Payments as PaymentsIcon,
  Close as CloseIcon,
  Receipt as ReceiptIcon,
  FilterList as FilterListIcon,
  Download as DownloadIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  TrendingUp as TrendingUpIcon,
  Layers as LayersIcon,
  PeopleAlt as PeopleAltIcon,
} from "@mui/icons-material";
import { alpha, styled, keyframes } from "@mui/material/styles";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import {
  fetchFeeStudents,
  setFeeFilters,
  clearFeeMessages,
  selectFeeCollectionFilters,
  getAllClasses,
  getStudentFeeDetails,
  getStudentFeesForCollection,
} from "../../../state/feeCollectionSlice";

// ─── Design Tokens (multi-colour palette) ─────────────────────────────────────
const T = {
  violet: "#7C3AED",
  violetDark: "#5B21B6",
  indigo: "#4F46E5",
  sky: "#0284C7",
  teal: "#0D9488",
  emerald: "#059669",
  amber: "#D97706",
  orange: "#EA580C",
  rose: "#E11D48",
  pink: "#DB2777",
  white: "#FFFFFF",
  ink: "#1E1B4B",
  gray700: "#374151",
  gray500: "#6B7280",
  gray300: "#D1D5DB",
  gray100: "#F3F4F6",
};

const ROW_COLORS = [T.violet, T.sky, T.emerald, T.amber, T.pink, T.teal, T.indigo, T.orange];
const colorFor = (s = "") => ROW_COLORS[(s.charCodeAt(0) || 0) % ROW_COLORS.length];

const RADIUS = 6; // small, consistent corner radius

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeUp = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;
const slideRight = keyframes`from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:translateX(0)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:200% 50%}`;
const pop = keyframes`0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}`;
const floaty = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}`;

// ─── Styled Components ────────────────────────────────────────────────────────
const Root = styled(Box)({
  padding: "clamp(12px,2.5vw,26px)",
  minHeight: "100vh",
  fontFamily: "'DM Sans', sans-serif",
  background: `
    radial-gradient(circle at 8% 10%, ${alpha(T.violet, 0.12)} 0, transparent 40%),
    radial-gradient(circle at 92% 18%, ${alpha(T.sky, 0.12)} 0, transparent 38%),
    radial-gradient(circle at 80% 92%, ${alpha(T.pink, 0.1)} 0, transparent 40%),
    radial-gradient(circle at 10% 88%, ${alpha(T.emerald, 0.1)} 0, transparent 38%),
    #FBFAFF`,
});

const Surface = styled(Paper)({
  background: T.white,
  border: `1px solid ${alpha(T.violet, 0.12)}`,
  borderRadius: RADIUS,
  boxShadow: `0 1px 2px ${alpha(T.ink, 0.05)}, 0 6px 20px ${alpha(T.ink, 0.05)}`,
  animation: `${fadeUp} 0.4s cubic-bezier(.2,.8,.2,1)`,
  transition: "box-shadow .25s ease, transform .25s ease",
});

const StatCard = styled(Card, { shouldForwardProp: (p) => p !== "gradient" })(({ gradient }) => ({
  background: gradient,
  color: T.white,
  borderRadius: RADIUS,
  border: "none",
  position: "relative",
  overflow: "hidden",
  boxShadow: `0 4px 16px ${alpha(T.ink, 0.15)}`,
  transition: "transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s ease",
  "&::after": {
    content: '""',
    position: "absolute",
    right: -22,
    top: -22,
    width: 80,
    height: 80,
    borderRadius: "50%",
    background: alpha(T.white, 0.14),
  },
  "&:hover": {
    transform: "translateY(-3px)",
    boxShadow: `0 10px 26px ${alpha(T.ink, 0.25)}`,
  },
}));

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: `${RADIUS}px`,
    fontSize: "0.76rem",
    background: T.white,
    transition: "box-shadow .2s ease",
    "& fieldset": { borderColor: alpha(T.violet, 0.22), transition: "border-color .2s" },
    "&:hover fieldset": { borderColor: alpha(T.violet, 0.5) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(T.violet, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: T.violet, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: "0.76rem" },
};
const FilterInput = styled(TextField)(inputSx);
const FilterSelect = styled(FormControl)(inputSx);

const PrimaryBtn = styled(Button)({
  borderRadius: RADIUS,
  textTransform: "none",
  fontWeight: 600,
  fontSize: "0.76rem",
  color: T.white,
  backgroundSize: "200% 100%",
  backgroundImage: `linear-gradient(90deg, ${T.violet}, ${T.indigo}, ${T.sky}, ${T.violet})`,
  boxShadow: `0 3px 10px ${alpha(T.violet, 0.35)}`,
  transition: "transform .2s ease, box-shadow .2s ease",
  "&:hover": {
    animation: `${flow} 2.2s linear infinite`,
    transform: "translateY(-1px)",
    boxShadow: `0 6px 16px ${alpha(T.violet, 0.45)}`,
  },
  "&:disabled": { opacity: 0.5, color: T.white },
});

const GhostBtn = styled(IconButton, { shouldForwardProp: (p) => p !== "tone" })(({ tone = T.violet }) => ({
  borderRadius: RADIUS,
  border: `1px solid ${alpha(tone, 0.25)}`,
  color: tone,
  padding: 6,
  background: alpha(tone, 0.04),
  transition: "all .2s ease",
  "&:hover": {
    background: alpha(tone, 0.12),
    borderColor: alpha(tone, 0.5),
    transform: "translateY(-2px) rotate(-3deg)",
  },
}));

const ActionBtn = styled(IconButton, { shouldForwardProp: (p) => p !== "tone" })(({ tone }) => ({
  background: alpha(tone, 0.1),
  color: tone,
  borderRadius: 5,
  padding: 6,
  transition: "all .2s cubic-bezier(.2,.8,.2,1)",
  "&:hover": {
    background: tone,
    color: T.white,
    transform: "translateY(-2px) scale(1.08)",
    boxShadow: `0 4px 10px ${alpha(tone, 0.4)}`,
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) => {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const statusTone = (s) => (s === "Paid" ? T.emerald : s === "Partial" ? T.amber : T.rose);

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({ label, value, icon: Icon, gradient, delay = 0 }) {
  return (
    <StatCard gradient={gradient} sx={{ animation: `${slideRight} 0.5s cubic-bezier(.2,.8,.2,1) ${delay}s both` }}>
      <CardContent sx={{ p: "12px 14px !important", position: "relative", zIndex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography sx={{ fontSize: "0.62rem", opacity: 0.9, fontWeight: 600, letterSpacing: 0.6, textTransform: "uppercase", mb: 0.4 }}>
              {label}
            </Typography>
            <Typography sx={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.1 }}>{value}</Typography>
          </Box>
          <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(T.white, 0.22), animation: `${floaty} 3s ease-in-out infinite` }}>
            <Icon sx={{ fontSize: 18, display: "block" }} />
          </Box>
        </Stack>
      </CardContent>
    </StatCard>
  );
}

const dialogHeader = (gradient) => ({
  background: gradient,
  color: T.white,
  py: 1.6,
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function FeeCollection() {
  useDocumentTitle("Collect Fees");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { students, studentsPagination, studentsLoading, classes, error, successMsg, feeAssignments } =
    useSelector((s) => s.feeCollection);
  const filters = useSelector(selectFeeCollectionFilters);

  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [receiptsDialog, setReceiptsDialog] = useState(false);
  const [studentDetailsDialog, setStudentDetailsDialog] = useState(false);
  const [selectedStudentForFee, setSelectedStudentForFee] = useState(null);
  const [selectedStudentForDetails, setSelectedStudentForDetails] = useState(null);
  const [showFilters, setShowFilters] = useState(true);
  const debounceRef = useRef(null);

  useEffect(() => { dispatch(getAllClasses()); }, [dispatch]);

  const fetchData = useCallback(() => { dispatch(fetchFeeStudents(filters)); }, [dispatch, filters]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { dispatch(setFeeFilters({ search: value, page: 1 })); }, 400);
  };

  const handleFilterChange = (key, value) => {
    if (key === "page") dispatch(setFeeFilters({ [key]: value }));
    else dispatch(setFeeFilters({ [key]: value, page: 1 }));
  };

  const handleCollectFeesClick = (student) => navigate(`/school/fees/student/${student._id}`);

  const handleViewDetails = async (student) => {
    setSelectedStudentForDetails(student);
    setStudentDetailsDialog(true);
    await dispatch(getStudentFeeDetails(student._id));
  };

  const handleViewReceipts = async (student) => {
    setSelectedStudentForFee(student);
    setReceiptsDialog(true);
    await dispatch(getStudentFeesForCollection(student._id));
  };

  const handleExport = () => {
    const headers = ["Class", "Section", "Admission No", "Student Name", "Father Name", "DOB", "Mobile"];
    const rows = students.map((s) => [
      s.class?.class_text || "N/A",
      s.section || "N/A",
      s.admissionNo || "N/A",
      `${s.firstName} ${s.lastName || ""}`.trim(),
      s.fatherName || "N/A",
      fmtDate(s.dateOfBirth),
      s.mobileNumber || "N/A",
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
      download: `fee-students-${Date.now()}.csv`,
    });
    a.click();
  };

  useEffect(() => {
    if (error || successMsg) {
      const t = setTimeout(() => dispatch(clearFeeMessages()), 3500);
      return () => clearTimeout(t);
    }
  }, [error, successMsg, dispatch]);

  const sections = [...new Set(students.map((s) => s.section).filter(Boolean))];
  const activeFilters = [filters.classId, filters.section, filters.search].filter(Boolean).length;

  const closeDetails = () => { setStudentDetailsDialog(false); setSelectedStudentForDetails(null); };
  const closeReceipts = () => { setReceiptsDialog(false); setSelectedStudentForFee(null); };

  return (
    <Root>
      {/* ── Animated colour strip ── */}
      <Box
        sx={{
          height: 3,
          borderRadius: 1,
          mb: 2,
          backgroundSize: "200% 100%",
          backgroundImage: `linear-gradient(90deg, ${T.violet}, ${T.sky}, ${T.emerald}, ${T.amber}, ${T.pink}, ${T.violet})`,
          animation: `${flow} 6s linear infinite`,
        }}
      />

      {/* ── Header ── */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2.2}>
        <Stack direction="row" alignItems="center" spacing={1.4}>
          <Box
            sx={{
              p: 0.9,
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${T.violet}, ${T.pink})`,
              boxShadow: `0 4px 14px ${alpha(T.violet, 0.4)}`,
              animation: `${pop} .5s cubic-bezier(.2,.8,.2,1)`,
            }}
          >
            <AccountBalanceIcon sx={{ fontSize: 19, color: T.white, display: "block" }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: "1rem",
                letterSpacing: "-0.2px",
                backgroundImage: `linear-gradient(90deg, ${T.violetDark}, ${T.pink})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Fee Collection
            </Typography>
            <Typography sx={{ fontSize: "0.68rem", color: T.gray500 }}>Search and collect student fees</Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={0.7}>
          <Tooltip title={showFilters ? "Hide Filters" : "Show Filters"}>
            <GhostBtn tone={T.indigo} onClick={() => setShowFilters(!showFilters)}>
              <FilterListIcon sx={{ fontSize: 17 }} />
            </GhostBtn>
          </Tooltip>
          <Tooltip title="Export CSV">
            <span>
              <GhostBtn tone={T.emerald} onClick={handleExport} disabled={students.length === 0}>
                <DownloadIcon sx={{ fontSize: 17 }} />
              </GhostBtn>
            </span>
          </Tooltip>
          <Tooltip title="Refresh">
            <GhostBtn tone={T.sky} onClick={fetchData}>
              <RefreshIcon sx={{ fontSize: 17, transition: "transform .5s", ".MuiIconButton-root:hover &": { transform: "rotate(180deg)" } }} />
            </GhostBtn>
          </Tooltip>
        </Stack>
      </Stack>

      {/* ── KPI Cards ── */}
      <Grid2 container spacing={1.4} mb={2.2}>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <KPICard label="Total Students" value={studentsPagination.total || 0} icon={PeopleAltIcon} delay={0}
            gradient={`linear-gradient(135deg, ${T.violet} 0%, ${T.indigo} 100%)`} />
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <KPICard label="Page" value={`${studentsPagination.page || 1} / ${studentsPagination.pages || 1}`} icon={LayersIcon} delay={0.07}
            gradient={`linear-gradient(135deg, ${T.emerald} 0%, ${T.teal} 100%)`} />
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <KPICard label="Showing" value={students.length} icon={TrendingUpIcon} delay={0.14}
            gradient={`linear-gradient(135deg, ${T.sky} 0%, ${T.indigo} 100%)`} />
        </Grid2>
        <Grid2 size={{ xs: 6, sm: 3 }}>
          <KPICard label="Active Filters" value={activeFilters} icon={FilterListIcon} delay={0.21}
            gradient={`linear-gradient(135deg, ${T.amber} 0%, ${T.rose} 100%)`} />
        </Grid2>
      </Grid2>

      {/* ── Alerts ── */}
      {error && <Alert severity="error" sx={{ mb: 1.4, borderRadius: `${RADIUS}px`, fontSize: "0.74rem", animation: `${fadeUp} .3s ease` }} onClose={() => dispatch(clearFeeMessages())}>{error}</Alert>}
      {successMsg && <Alert severity="success" sx={{ mb: 1.4, borderRadius: `${RADIUS}px`, fontSize: "0.74rem", animation: `${fadeUp} .3s ease` }} onClose={() => dispatch(clearFeeMessages())}>{successMsg}</Alert>}

      {/* ── Filters Panel ── */}
      {showFilters && (
        <Surface elevation={0} sx={{ p: 1.8, mb: 1.8, borderTop: `3px solid ${T.violet}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.3}>
            <Typography sx={{ fontWeight: 700, fontSize: "0.72rem", color: T.violetDark, letterSpacing: 0.6 }}>
              FILTER CRITERIA
            </Typography>
            <Chip
              label={`${studentsPagination.total || 0} results`}
              size="small"
              sx={{ bgcolor: alpha(T.pink, 0.1), color: T.pink, fontWeight: 700, fontSize: "0.64rem", height: 20 }}
            />
          </Stack>

          <Grid2 container spacing={1.3} alignItems="flex-end">
            <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
              <FilterSelect fullWidth size="small">
                <InputLabel>Class</InputLabel>
                <Select value={filters.classId || ""} label="Class" onChange={(e) => handleFilterChange("classId", e.target.value)}>
                  <MenuItem value="" sx={{ fontSize: "0.76rem" }}>All Classes</MenuItem>
                  {classes.map((c) => <MenuItem key={c._id} value={c._id} sx={{ fontSize: "0.76rem" }}>{c.class_text}</MenuItem>)}
                </Select>
              </FilterSelect>
            </Grid2>

            <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
              <FilterSelect fullWidth size="small">
                <InputLabel>Section</InputLabel>
                <Select value={filters.section || ""} label="Section" onChange={(e) => handleFilterChange("section", e.target.value)}>
                  <MenuItem value="" sx={{ fontSize: "0.76rem" }}>All</MenuItem>
                  {sections.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: "0.76rem" }}>{s}</MenuItem>)}
                </Select>
              </FilterSelect>
            </Grid2>

            <Grid2 size={{ xs: 12, md: 5 }}>
              <FilterInput
                fullWidth size="small"
                placeholder="Search by name, roll no, admission no…"
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        {studentsLoading ? <CircularProgress size={14} sx={{ color: T.violet }} /> : <SearchIcon sx={{ fontSize: 16, color: T.violet }} />}
                      </InputAdornment>
                    ),
                    endAdornment: searchInput ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => handleSearchChange("")}><ClearIcon sx={{ fontSize: 14 }} /></IconButton>
                      </InputAdornment>
                    ) : null,
                  },
                }}
              />
            </Grid2>

            <Grid2 size={{ xs: 12, md: 2 }}>
              <PrimaryBtn fullWidth onClick={fetchData} startIcon={<SearchIcon sx={{ fontSize: 15 }} />}>
                Search
              </PrimaryBtn>
            </Grid2>
          </Grid2>
        </Surface>
      )}

      {/* ── Student Table ── */}
      <Surface elevation={0} sx={{ overflow: "hidden", borderTop: `3px solid ${T.sky}` }}>
        <Box sx={{ px: 2, py: 1.1, borderBottom: `1px solid ${alpha(T.violet, 0.08)}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.72rem", color: T.sky, letterSpacing: 0.6 }}>STUDENT LIST</Typography>
          {students.length > 0 && (
            <Typography sx={{ fontSize: "0.64rem", color: T.gray500 }}>
              {((studentsPagination.page - 1) * studentsPagination.limit) + 1}–{Math.min(studentsPagination.page * studentsPagination.limit, studentsPagination.total)} of {studentsPagination.total}
            </Typography>
          )}
        </Box>

        {studentsLoading && students.length === 0 ? (
          <Box sx={{ p: 6, display: "flex", justifyContent: "center" }}>
            <CircularProgress size={30} sx={{ color: T.violet }} />
          </Box>
        ) : students.length === 0 ? (
          <Box sx={{ p: 6, textAlign: "center" }}>
            <Box sx={{ width: 50, height: 50, borderRadius: "50%", bgcolor: alpha(T.violet, 0.1), display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1.4, animation: `${floaty} 3s ease-in-out infinite` }}>
              <PersonIcon sx={{ fontSize: 24, color: T.violet }} />
            </Box>
            <Typography sx={{ fontWeight: 600, fontSize: "0.82rem", color: T.gray700, mb: 0.4 }}>No students found</Typography>
            <Typography sx={{ fontSize: "0.7rem", color: T.gray500 }}>Try different filter criteria</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size="medium">
              <TableHead>
                <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(T.violet, 0.07)}, ${alpha(T.sky, 0.07)}, ${alpha(T.emerald, 0.07)})` }}>
                  {["Class", "Section", "Admission No", "Student Name", "Father Name", "Date of Birth", "Mobile", "Actions"].map((h, i) => (
                    <TableCell key={h} align={i === 7 ? "center" : "left"}
                      sx={{ fontWeight: 700, fontSize: "0.62rem", color: T.gray700, py: 1.1, letterSpacing: 0.5, textTransform: "uppercase", borderBottom: `1px solid ${alpha(T.violet, 0.12)}` }}>
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((student, i) => {
                  const name = student.firstName ? `${student.firstName} ${student.lastName || ""}`.trim() : student.studentName || "—";
                  const tone = ROW_COLORS[i % ROW_COLORS.length];
                  const avatarTone = colorFor(student.firstName);
                  return (
                    <TableRow key={student._id} hover
                      sx={{
                        borderLeft: "3px solid transparent",
                        transition: "all .2s ease",
                        animation: `${fadeUp} .35s cubic-bezier(.2,.8,.2,1) ${i * 0.03}s both`,
                        "&:hover": { bgcolor: alpha(tone, 0.05), borderLeftColor: tone, transform: "translateX(2px)" },
                      }}>
                      <TableCell sx={{ fontSize: "0.78rem", py: 1, color: T.gray700 }}>
                        <Chip label={student.class?.class_text || "—"} size="small"
                          sx={{ height: 20, fontSize: "0.68rem", fontWeight: 600, bgcolor: alpha(T.indigo, 0.1), color: T.indigo, borderRadius: "4px" }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.78rem", py: 1, color: T.gray700 }}>
                        <Chip label={student.section || "—"} size="small"
                          sx={{ height: 20, fontSize: "0.68rem", fontWeight: 600, bgcolor: alpha(T.teal, 0.1), color: T.teal, borderRadius: "4px" }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.76rem", py: 1, color: T.gray700, fontFamily: "monospace" }}>{student.admissionNo || student.admissionNumber || "—"}</TableCell>
                      <TableCell sx={{ py: 1 }}>
                        <Stack direction="row" alignItems="center" spacing={0.8}>
                          <Avatar sx={{ width: 24, height: 24, fontSize: "0.62rem", bgcolor: alpha(avatarTone, 0.15), color: avatarTone, fontWeight: 700 }}>
                            {(student.firstName || "?").charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: T.ink }}>{name}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.78rem", py: 1, color: T.gray700 }}>{student.fatherName || "—"}</TableCell>
                      <TableCell sx={{ fontSize: "0.76rem", py: 1, color: T.gray700 }}>{fmtDate(student.dateOfBirth)}</TableCell>
                      <TableCell sx={{ fontSize: "0.76rem", py: 1, color: T.gray700 }}>{student.mobileNumber || "—"}</TableCell>
                      <TableCell align="center" sx={{ py: 1 }}>
                        <Stack direction="row" spacing={0.6} justifyContent="center">
                          <Tooltip title="Collect Fees">
                            <ActionBtn tone={T.violet} size="small" onClick={() => handleCollectFeesClick(student)}>
                              <PaymentsIcon sx={{ fontSize: 15 }} />
                            </ActionBtn>
                          </Tooltip>
                          <Tooltip title="Student Details">
                            <ActionBtn tone={T.sky} size="small" onClick={() => handleViewDetails(student)}>
                              <PersonIcon sx={{ fontSize: 15 }} />
                            </ActionBtn>
                          </Tooltip>
                          <Tooltip title="View Receipts">
                            <ActionBtn tone={T.emerald} size="small" onClick={() => handleViewReceipts(student)}>
                              <ReceiptIcon sx={{ fontSize: 15 }} />
                            </ActionBtn>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Surface>

      {/* ── Pagination ── */}
      {studentsPagination.pages > 1 && (
        <Surface elevation={0} sx={{ p: 1.3, mt: 1.4 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontSize: "0.68rem", color: T.gray500 }}>
              Page {studentsPagination.page} of {studentsPagination.pages}
            </Typography>
            <Pagination
              count={studentsPagination.pages}
              page={studentsPagination.page}
              onChange={(_, p) => handleFilterChange("page", p)}
              size="small"
              sx={{
                "& .MuiPaginationItem-root": { borderRadius: "5px", fontSize: "0.7rem", fontWeight: 600, minWidth: 28, height: 28, transition: "all .2s" },
                "& .MuiPaginationItem-root:hover": { bgcolor: alpha(T.violet, 0.1), transform: "translateY(-1px)" },
                "& .Mui-selected": { backgroundImage: `linear-gradient(135deg, ${T.violet}, ${T.pink}) !important`, color: `${T.white} !important` },
              }}
            />
          </Stack>
        </Surface>
      )}

      {/* ── Student Details Dialog ── */}
      <Dialog open={studentDetailsDialog} onClose={closeDetails} maxWidth="md" fullWidth
        slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}>
        <DialogTitle sx={dialogHeader(`linear-gradient(120deg, ${T.violet} 0%, ${T.indigo} 55%, ${T.sky} 100%)`)}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.3} alignItems="center">
              <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(T.white, 0.2) }}><PersonIcon sx={{ fontSize: 18, display: "block" }} /></Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem" }}>Student Details</Typography>
                <Typography sx={{ fontSize: "0.64rem", opacity: 0.88 }}>Complete profile information</Typography>
              </Box>
            </Stack>
            <GhostBtn size="small" onClick={closeDetails}
              sx={{ color: T.white, border: `1px solid ${alpha(T.white, 0.35)}`, "&:hover": { bgcolor: alpha(T.white, 0.18) } }}>
              <CloseIcon sx={{ fontSize: 15 }} />
            </GhostBtn>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 2.5, pb: 2.2 }}>
          {selectedStudentForDetails && (
            <Stack spacing={2.2}>
              <Box sx={{ mt: 1, p: 1.8, borderRadius: `${RADIUS}px`, background: `linear-gradient(120deg, ${alpha(T.violet, 0.08)}, ${alpha(T.pink, 0.08)})`, border: `1px solid ${alpha(T.violet, 0.15)}`, animation: `${fadeUp} .4s ease` }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar src={selectedStudentForDetails.photo}
                    sx={{ width: 66, height: 66, bgcolor: T.violet, fontSize: "1.6rem", fontWeight: 700, border: `3px solid ${T.white}`, boxShadow: `0 3px 12px ${alpha(T.violet, 0.35)}` }}>
                    {selectedStudentForDetails.firstName?.charAt(0)}
                  </Avatar>
                  <Box flex={1}>
                    <Typography sx={{ fontWeight: 800, color: T.ink, fontSize: "0.95rem", mb: 0.5 }}>
                      {selectedStudentForDetails.firstName} {selectedStudentForDetails.lastName}
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" sx={{ gap: 0.6 }}>
                      <Chip icon={<SchoolIcon sx={{ fontSize: 12, color: `${T.indigo} !important` }} />}
                        label={`${selectedStudentForDetails.class?.class_text || "N/A"} — ${selectedStudentForDetails.section || "N/A"}`}
                        size="small" sx={{ bgcolor: alpha(T.indigo, 0.1), color: T.indigo, fontWeight: 600, fontSize: "0.64rem", height: 20 }} />
                      <Chip label={`Roll: ${selectedStudentForDetails.rollNumber || "N/A"}`}
                        size="small" sx={{ bgcolor: alpha(T.sky, 0.1), color: T.sky, fontWeight: 600, fontSize: "0.64rem", height: 20 }} />
                    </Stack>
                  </Box>
                </Stack>
              </Box>

              {[
                {
                  title: "Personal Information", tone: T.violet,
                  fields: [
                    ["Full Name", `${selectedStudentForDetails.firstName || ""} ${selectedStudentForDetails.middleName || ""} ${selectedStudentForDetails.lastName || ""}`.trim()],
                    ["Date of Birth", fmtDate(selectedStudentForDetails.dateOfBirth)],
                    ["Gender", selectedStudentForDetails.gender],
                    ["Blood Group", selectedStudentForDetails.bloodGroup],
                    ["Religion", selectedStudentForDetails.religion],
                    ["Caste", selectedStudentForDetails.caste],
                  ],
                },
                {
                  title: "Parent Information", tone: T.emerald,
                  fields: [
                    ["Father's Name", selectedStudentForDetails.fatherName],
                    ["Father's Phone", selectedStudentForDetails.fatherPhone],
                    ["Mother's Name", selectedStudentForDetails.motherName],
                    ["Mother's Phone", selectedStudentForDetails.motherPhone],
                    ["Guardian Name", selectedStudentForDetails.guardianName],
                    ["Mobile Number", selectedStudentForDetails.mobileNumber],
                  ],
                },
                {
                  title: "Academic Information", tone: T.amber,
                  fields: [
                    ["Admission No", selectedStudentForDetails.admissionNo || selectedStudentForDetails.admissionNumber],
                    ["Admission Date", fmtDate(selectedStudentForDetails.admissionDate)],
                    ["Academic Year", selectedStudentForDetails.academicYear],
                    ["Current Address", selectedStudentForDetails.currentAddress, true],
                  ],
                },
              ].map(({ title, fields, tone }, si) => (
                <Box key={title} sx={{ animation: `${fadeUp} .4s ease ${0.08 * (si + 1)}s both` }}>
                  <Typography sx={{ fontWeight: 700, fontSize: "0.68rem", color: tone, letterSpacing: 0.6, textTransform: "uppercase", mb: 1, pl: 1, borderLeft: `3px solid ${tone}` }}>
                    {title}
                  </Typography>
                  <Grid2 container spacing={1}>
                    {fields.map(([label, value, wide]) => (
                      <Grid2 key={label} size={{ xs: 12, sm: wide ? 12 : 6 }}>
                        <Box sx={{ p: 1.1, borderRadius: "5px", bgcolor: alpha(tone, 0.05), border: `1px solid ${alpha(tone, 0.15)}`, transition: "all .2s", "&:hover": { bgcolor: alpha(tone, 0.1), transform: "translateY(-1px)" } }}>
                          <Typography sx={{ fontSize: "0.6rem", color: T.gray500, mb: 0.25, letterSpacing: 0.4, textTransform: "uppercase" }}>{label}</Typography>
                          <Typography sx={{ fontWeight: 600, fontSize: "0.72rem", color: T.ink }}>{value || "—"}</Typography>
                        </Box>
                      </Grid2>
                    ))}
                  </Grid2>
                  <Divider sx={{ mt: 1.8 }} />
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 2.4, py: 1.5, borderTop: `1px solid ${alpha(T.violet, 0.1)}`, bgcolor: alpha(T.violet, 0.03) }}>
          <Button onClick={closeDetails} sx={{ textTransform: "none", fontSize: "0.76rem", color: T.gray700, fontWeight: 600 }}>Close</Button>
          <PrimaryBtn onClick={() => handleCollectFeesClick(selectedStudentForDetails)} startIcon={<PaymentsIcon sx={{ fontSize: 14 }} />}>
            Collect Fees
          </PrimaryBtn>
        </DialogActions>
      </Dialog>

      {/* ── Receipts Dialog ── */}
      <Dialog open={receiptsDialog} onClose={closeReceipts} maxWidth="lg" fullWidth
        slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}>
        <DialogTitle sx={dialogHeader(`linear-gradient(120deg, ${T.emerald} 0%, ${T.teal} 55%, ${T.sky} 100%)`)}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.3} alignItems="center">
              <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(T.white, 0.2) }}><ReceiptIcon sx={{ fontSize: 18, display: "block" }} /></Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "0.88rem" }}>Fee Summary</Typography>
                {selectedStudentForFee && (
                  <Typography sx={{ fontSize: "0.64rem", opacity: 0.9 }}>
                    {selectedStudentForFee.firstName} {selectedStudentForFee.lastName} · {selectedStudentForFee.admissionNo || selectedStudentForFee.admissionNumber}
                  </Typography>
                )}
              </Box>
            </Stack>
            <GhostBtn size="small" onClick={closeReceipts}
              sx={{ color: T.white, border: `1px solid ${alpha(T.white, 0.35)}`, "&:hover": { bgcolor: alpha(T.white, 0.18) } }}>
              <CloseIcon sx={{ fontSize: 15 }} />
            </GhostBtn>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 2.4, minHeight: 250 }}>
          {studentsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}><CircularProgress size={34} sx={{ color: T.emerald }} /></Box>
          ) : !feeAssignments || feeAssignments.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <ReceiptIcon sx={{ fontSize: 46, color: T.gray300, mb: 1.2, animation: `${floaty} 3s ease-in-out infinite` }} />
              <Typography sx={{ fontWeight: 600, fontSize: "0.82rem", color: T.gray500 }}>No fee records found</Typography>
            </Box>
          ) : (
            <Box sx={{ mt: 1 }}>
              <Grid2 container spacing={1.3} sx={{ mb: 2.2 }}>
                {[
                  ["Total", feeAssignments.reduce((s, f) => s + f.amount, 0), T.violet],
                  ["Paid", feeAssignments.reduce((s, f) => s + f.paidAmount, 0), T.emerald],
                  ["Discount", feeAssignments.reduce((s, f) => s + f.discountAmount, 0), T.amber],
                  ["Balance", feeAssignments.reduce((s, f) => s + f.balance, 0), T.rose],
                ].map(([label, val, color], i) => (
                  <Grid2 key={label} size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ p: 1.3, borderRadius: `${RADIUS}px`, bgcolor: alpha(color, 0.07), border: `1px solid ${alpha(color, 0.22)}`, borderTop: `3px solid ${color}`, animation: `${slideRight} .45s ease ${i * 0.07}s both`, transition: "transform .2s", "&:hover": { transform: "translateY(-2px)" } }}>
                      <Typography sx={{ fontSize: "0.62rem", color: T.gray500, mb: 0.2, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: "0.92rem", color }}>{fmt(val)}</Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>

              <TableContainer component={Paper} elevation={0} sx={{ border: `1px solid ${alpha(T.gray300, 0.7)}`, borderRadius: `${RADIUS}px` }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(T.emerald, 0.09)}, ${alpha(T.sky, 0.09)})` }}>
                      {["Fees Group", "Fees Code", "Due Date", "Status", "Amount", "Paid", "Discount", "Fine", "Balance"].map((h, i) => (
                        <TableCell key={h} align={i > 3 ? "right" : "left"}
                          sx={{ fontWeight: 700, fontSize: "0.6rem", color: T.gray700, py: 1, letterSpacing: 0.4, textTransform: "uppercase" }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {feeAssignments.map((fee, i) => (
                      <TableRow key={i} hover sx={{ animation: `${fadeUp} .3s ease ${i * 0.03}s both` }}>
                        <TableCell sx={{ fontSize: "0.7rem", py: 0.9 }}>{fee.feeMaster?.feesGroup || "—"}</TableCell>
                        <TableCell sx={{ fontSize: "0.7rem", py: 0.9 }}>{fee.feeMaster?.feesCode || "—"}</TableCell>
                        <TableCell sx={{ fontSize: "0.7rem", py: 0.9 }}>{fmtDate(fee.dueDate)}</TableCell>
                        <TableCell sx={{ py: 0.9 }}>
                          <Chip label={fee.status} size="small"
                            sx={{ height: 18, fontSize: "0.6rem", fontWeight: 700, borderRadius: "4px", bgcolor: alpha(statusTone(fee.status), 0.12), color: statusTone(fee.status) }} />
                        </TableCell>
                        {[fee.amount, fee.paidAmount, fee.discountAmount, fee.fineAmount, fee.balance].map((v, vi) => (
                          <TableCell key={vi} align="right" sx={{ fontSize: "0.7rem", py: 0.9, fontWeight: vi === 4 || vi === 1 ? 700 : 400,
                            color: vi === 1 ? T.emerald : vi === 2 ? T.amber : vi === 3 ? T.orange : vi === 4 ? T.rose : "inherit" }}>{fmt(v)}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 2, py: 1.4, borderTop: `1px solid ${alpha(T.gray300, 0.5)}` }}>
          <Button onClick={closeReceipts} sx={{ textTransform: "none", fontSize: "0.76rem" }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Root>
  );
}