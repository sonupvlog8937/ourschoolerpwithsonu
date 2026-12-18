import { useCallback, useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Stack,
  Typography,
  Chip,
  InputAdornment,
  Pagination,
  CircularProgress,
  IconButton,
  Tooltip,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Grow,
} from "@mui/material";
import Grid2 from "@mui/material/Grid2";
import { alpha, styled, keyframes } from "@mui/material/styles";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  AccountBalance as AccountBalanceIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  Receipt as ReceiptIcon,
  Print as PrintIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import {
  fetchFeeStudents,
  setFeeFilters,
  setSelectedStudent,
  clearFeeMessages,
  selectFeeCollectionFilters,
  getStudentFeesForCollection,
} from "../../../state/feeCollectionSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import PrintReceipt from "./PrintReceipt";

// ─── Design Tokens (multi-colour) ─────────────────────────────────────────────
const C = {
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
  gray: "#6B7280",
};
const ROW_COLORS = [C.violet, C.sky, C.emerald, C.amber, C.pink, C.teal, C.indigo, C.orange];
const RADIUS = 6;

// ─── Animations ───────────────────────────────────────────────────────────────
const fadeIn = keyframes`from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}`;
const flow = keyframes`0%{background-position:0% 50%}100%{background-position:200% 50%}`;
const pop = keyframes`0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}`;
const floaty = keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}`;

// ─── Styled Components ────────────────────────────────────────────────────────
const PageContainer = styled(Box)({
  padding: "clamp(14px, 2.5vw, 28px)",
  minHeight: "100vh",
  fontFamily: "'DM Sans', sans-serif",
  background: `
    radial-gradient(circle at 6% 8%, ${alpha(C.violet, 0.12)} 0, transparent 40%),
    radial-gradient(circle at 94% 14%, ${alpha(C.sky, 0.12)} 0, transparent 38%),
    radial-gradient(circle at 85% 95%, ${alpha(C.pink, 0.1)} 0, transparent 40%),
    radial-gradient(circle at 8% 92%, ${alpha(C.emerald, 0.1)} 0, transparent 38%),
    #FBFAFF`,
});

const GlassCard = styled(Paper)({
  background: "rgba(255,255,255,0.92)",
  backdropFilter: "blur(10px)",
  border: `1px solid ${alpha(C.violet, 0.14)}`,
  borderRadius: RADIUS,
  boxShadow: `0 1px 2px ${alpha(C.ink, 0.05)}, 0 8px 24px ${alpha(C.ink, 0.05)}`,
  animation: `${fadeIn} 0.4s cubic-bezier(.2,.8,.2,1)`,
  transition: "box-shadow .25s ease",
});

const SearchField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "0.78rem",
    background: C.white,
    transition: "box-shadow .2s ease",
    "& fieldset": { borderColor: alpha(C.violet, 0.22), transition: "border-color .2s" },
    "&:hover fieldset": { borderColor: alpha(C.violet, 0.5) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(C.violet, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: C.violet, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: "0.78rem" },
});

const GhostBtn = styled(IconButton, { shouldForwardProp: (p) => p !== "tone" })(({ tone = C.violet }) => ({
  borderRadius: RADIUS,
  border: `1px solid ${alpha(tone, 0.25)}`,
  color: tone,
  background: alpha(tone, 0.04),
  padding: 7,
  transition: "all .2s ease",
  "&:hover": { background: alpha(tone, 0.12), borderColor: alpha(tone, 0.5), transform: "translateY(-2px)" },
}));

const GradientBtn = styled(Button)({
  borderRadius: RADIUS,
  textTransform: "none",
  fontWeight: 600,
  fontSize: "0.74rem",
  color: C.white,
  backgroundSize: "200% 100%",
  backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.indigo}, ${C.sky}, ${C.violet})`,
  boxShadow: `0 3px 10px ${alpha(C.violet, 0.35)}`,
  transition: "transform .2s ease, box-shadow .2s ease",
  "&:hover": {
    animation: `${flow} 2.2s linear infinite`,
    transform: "translateY(-1px)",
    boxShadow: `0 6px 16px ${alpha(C.violet, 0.45)}`,
  },
  "&:disabled": { opacity: 0.5, color: C.white },
});

const statusTone = (s) => (s === "Paid" ? C.emerald : s === "Partial" ? C.amber : C.rose);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const colorFor = (s = "") => ROW_COLORS[(s.charCodeAt(0) || 0) % ROW_COLORS.length];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

const thSx = {
  fontWeight: 700,
  fontSize: "0.62rem",
  color: "#374151",
  py: 1.2,
  letterSpacing: 0.5,
  textTransform: "uppercase",
  borderBottom: `1px solid ${alpha(C.violet, 0.12)}`,
};
const tdSx = { fontSize: "0.78rem", py: 1.1, color: "#374151" };

// ─── Main Component ───────────────────────────────────────────────────────────
export default function StudentSearchPage() {
  useDocumentTitle("Collect Fee - Search Student");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    students,
    studentsPagination,
    studentsLoading,
    error,
    studentFeesForCollection,
    feeAssignments,
  } = useSelector((s) => s.feeCollection);
  const filters = useSelector(selectFeeCollectionFilters);

  const [searchInput, setSearchInput] = useState(filters.search);
  const debounceRef = useRef(null);

  const [viewReceiptDialog, setViewReceiptDialog] = useState(false);
  const [selectedStudentForReceipt, setSelectedStudentForReceipt] = useState(null);
  const [printDialog, setPrintDialog] = useState(false);

  // ─── Fetch Students ───────────────────────────────────────────────────────
  const fetchData = useCallback(() => {
    dispatch(fetchFeeStudents(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      dispatch(setFeeFilters({ search: value }));
    }, 400);
  };

  const handleFilterChange = (key, value) => {
    dispatch(setFeeFilters({ [key]: value }));
  };

  const handleStudentSelect = (student) => {
    dispatch(setSelectedStudent(student));
    navigate(`/school/fee-collection/collect/${student._id}`);
  };

  const handleViewReceipt = async (student) => {
    setSelectedStudentForReceipt(student);
    setViewReceiptDialog(true);
    try {
      await dispatch(getStudentFeesForCollection(student._id));
    } catch (err) {
      console.error("Error fetching fees:", err);
    }
  };

  const handlePrintReceipt = () => setPrintDialog(true);
  const handlePrint = () => window.print();

  const closeReceipt = () => {
    setViewReceiptDialog(false);
    setSelectedStudentForReceipt(null);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    dispatch(setFeeFilters({ search: "", classId: "", section: "", page: 1 }));
  };

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => dispatch(clearFeeMessages()), 3500);
      return () => clearTimeout(t);
    }
  }, [error, dispatch]);

  const sumOf = (key) => feeAssignments.reduce((sum, f) => sum + f[key], 0);

  return (
    <PageContainer>
      {/* ── Animated colour strip ── */}
      <Box
        sx={{
          height: 3,
          borderRadius: 1,
          mb: 2,
          backgroundSize: "200% 100%",
          backgroundImage: `linear-gradient(90deg, ${C.violet}, ${C.sky}, ${C.emerald}, ${C.amber}, ${C.pink}, ${C.violet})`,
          animation: `${flow} 6s linear infinite`,
        }}
      />

      {/* ── Header ── */}
      <Stack direction="row" alignItems="center" spacing={1.4} mb={2.4}>
        <Box
          sx={{
            p: 0.9,
            borderRadius: RADIUS,
            background: `linear-gradient(135deg, ${C.violet} 0%, ${C.pink} 100%)`,
            boxShadow: `0 4px 14px ${alpha(C.violet, 0.4)}`,
            animation: `${pop} .5s cubic-bezier(.2,.8,.2,1)`,
          }}
        >
          <AccountBalanceIcon sx={{ fontSize: 20, color: C.white, display: "block" }} />
        </Box>
        <Box>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: "1.1rem",
              letterSpacing: "-0.3px",
              backgroundImage: `linear-gradient(90deg, ${C.violetDark}, ${C.pink})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Collect Fee {studentsPagination.total > 0 && `(${studentsPagination.total} Students)`}
          </Typography>
          <Typography sx={{ fontSize: "0.72rem", color: C.gray, fontWeight: 500 }}>
            Search and select a student to collect fees
          </Typography>
        </Box>
      </Stack>

      {/* ── Search & Filters ── */}
      <GlassCard elevation={0} sx={{ p: 2.2, mb: 2.2, borderTop: `3px solid ${C.violet}` }}>
        {error && (
          <Box sx={{ mb: 1.6, p: 1.4, bgcolor: alpha(C.rose, 0.08), borderRadius: "5px", border: `1px solid ${alpha(C.rose, 0.3)}`, animation: `${fadeIn} .3s ease` }}>
            <Typography sx={{ fontSize: "0.76rem", color: C.rose, fontWeight: 600 }}>Error: {error}</Typography>
          </Box>
        )}
        <Grid2 container spacing={1.5} alignItems="center">
          <Grid2 size={{ xs: 12, md: 6 }}>
            <SearchField
              fullWidth
              size="small"
              placeholder="Search by name, admission no, roll no, father name, mobile..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      {studentsLoading ? (
                        <CircularProgress size={16} sx={{ color: C.violet }} />
                      ) : (
                        <SearchIcon sx={{ fontSize: 18, color: C.violet }} />
                      )}
                    </InputAdornment>
                  ),
                  endAdornment: searchInput ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => handleSearchChange("")} sx={{ color: "text.disabled" }}>
                        <ClearIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />
          </Grid2>

          <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
            <SearchField fullWidth size="small" select label="Class" value={filters.classId}
              onChange={(e) => handleFilterChange("classId", e.target.value)}>
              <MenuItem value="" sx={{ fontSize: "0.76rem" }}>All Classes</MenuItem>
              {/* Add class options from API */}
            </SearchField>
          </Grid2>

          <Grid2 size={{ xs: 12, sm: 6, md: 2 }}>
            <SearchField fullWidth size="small" select label="Section" value={filters.section}
              onChange={(e) => handleFilterChange("section", e.target.value)}>
              <MenuItem value="" sx={{ fontSize: "0.76rem" }}>All Sections</MenuItem>
              {["A", "B", "C"].map((s) => (
                <MenuItem key={s} value={s} sx={{ fontSize: "0.76rem" }}>{s}</MenuItem>
              ))}
            </SearchField>
          </Grid2>

          <Grid2 size={{ xs: 12, md: 2 }}>
            <Stack direction="row" spacing={1}>
              <Tooltip title="Refresh">
                <GhostBtn tone={C.sky} onClick={fetchData}>
                  <RefreshIcon sx={{ fontSize: 18 }} />
                </GhostBtn>
              </Tooltip>
              {(filters.search || filters.classId || filters.section) && (
                <Tooltip title="Clear Filters">
                  <GhostBtn tone={C.rose} onClick={handleClearFilters} sx={{ animation: `${pop} .3s ease` }}>
                    <ClearIcon sx={{ fontSize: 18 }} />
                  </GhostBtn>
                </Tooltip>
              )}
            </Stack>
          </Grid2>
        </Grid2>
      </GlassCard>

      {/* ── Student List ── */}
      {studentsLoading && students.length === 0 ? (
        <GlassCard elevation={0} sx={{ p: 2 }}>
          <Stack spacing={1}>
            {[...Array(5)].map((_, i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={52}
                animation="wave"
                sx={{ borderRadius: "5px", bgcolor: alpha(ROW_COLORS[i % ROW_COLORS.length], 0.08) }}
              />
            ))}
          </Stack>
        </GlassCard>
      ) : students.length === 0 ? (
        <GlassCard elevation={0} sx={{ p: 6, textAlign: "center" }}>
          <Box sx={{ width: 56, height: 56, borderRadius: "50%", bgcolor: alpha(C.violet, 0.1), display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1.6, animation: `${floaty} 3s ease-in-out infinite` }}>
            <PersonIcon sx={{ fontSize: 28, color: C.violet }} />
          </Box>
          <Typography sx={{ fontSize: "0.9rem", fontWeight: 600, color: "#374151", mb: 0.4 }}>No students found</Typography>
          <Typography sx={{ fontSize: "0.74rem", color: C.gray }}>Try adjusting your search or filters</Typography>
        </GlassCard>
      ) : (
        <>
          <GlassCard elevation={0} sx={{ p: 0, overflow: "hidden", borderTop: `3px solid ${C.sky}` }}>
            <Box sx={{ px: 2, py: 1.3, borderBottom: `1px solid ${alpha(C.violet, 0.1)}` }}>
              <Typography sx={{ fontWeight: 700, fontSize: "0.74rem", color: C.sky, letterSpacing: 0.6 }}>
                STUDENT LIST
              </Typography>
            </Box>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(C.violet, 0.07)}, ${alpha(C.sky, 0.07)}, ${alpha(C.emerald, 0.07)})` }}>
                    {["Class", "Section", "Admission No", "Student Name", "Father Name", "Date Of Birth", "Mobile No."].map((h) => (
                      <TableCell key={h} sx={thSx}>{h}</TableCell>
                    ))}
                    <TableCell sx={thSx} align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student, i) => {
                    const fullName = student.firstName
                      ? `${student.firstName} ${student.lastName || ""}`.trim()
                      : student.studentName || "Unknown";
                    const tone = ROW_COLORS[i % ROW_COLORS.length];
                    const avatarTone = colorFor(student.firstName || fullName);

                    return (
                      <TableRow
                        key={student._id}
                        hover
                        sx={{
                          borderLeft: "3px solid transparent",
                          transition: "all .2s ease",
                          animation: `${fadeIn} 0.35s cubic-bezier(.2,.8,.2,1) ${i * 0.03}s both`,
                          "&:hover": { bgcolor: alpha(tone, 0.05), borderLeftColor: tone, transform: "translateX(2px)" },
                        }}
                      >
                        <TableCell sx={tdSx}>
                          <Chip label={student.class?.class_text || "N/A"} size="small"
                            sx={{ height: 20, fontSize: "0.68rem", fontWeight: 600, bgcolor: alpha(C.indigo, 0.1), color: C.indigo, borderRadius: "4px" }} />
                        </TableCell>
                        <TableCell sx={tdSx}>
                          <Chip label={student.section || "N/A"} size="small"
                            sx={{ height: 20, fontSize: "0.68rem", fontWeight: 600, bgcolor: alpha(C.teal, 0.1), color: C.teal, borderRadius: "4px" }} />
                        </TableCell>
                        <TableCell sx={{ ...tdSx, fontFamily: "monospace", fontSize: "0.76rem" }}>
                          {student.admissionNo || student.admissionNumber || "N/A"}
                        </TableCell>
                        <TableCell sx={tdSx}>
                          <Stack direction="row" alignItems="center" spacing={0.8}>
                            <Avatar sx={{ width: 24, height: 24, fontSize: "0.62rem", fontWeight: 700, bgcolor: alpha(avatarTone, 0.15), color: avatarTone }}>
                              {fullName.charAt(0).toUpperCase()}
                            </Avatar>
                            <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: C.ink }}>{fullName}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell sx={tdSx}>{student.fatherName || "N/A"}</TableCell>
                        <TableCell sx={tdSx}>{formatDate(student.dateOfBirth)}</TableCell>
                        <TableCell sx={tdSx}>{student.mobileNumber || "N/A"}</TableCell>
                        <TableCell align="center" sx={{ py: 1.1 }}>
                          <Stack direction="row" spacing={0.8} justifyContent="center" alignItems="center">
                            <Tooltip title="View Receipt">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewReceipt(student);
                                }}
                                sx={{
                                  color: C.emerald,
                                  bgcolor: alpha(C.emerald, 0.1),
                                  borderRadius: "5px",
                                  p: 0.7,
                                  transition: "all .2s cubic-bezier(.2,.8,.2,1)",
                                  "&:hover": { bgcolor: C.emerald, color: C.white, transform: "translateY(-2px) scale(1.08)", boxShadow: `0 4px 10px ${alpha(C.emerald, 0.4)}` },
                                }}
                              >
                                <ReceiptIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <GradientBtn size="small" onClick={() => handleStudentSelect(student)} sx={{ px: 1.6, py: 0.4 }}>
                              Collect Fees
                            </GradientBtn>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ px: 2, py: 1.3, borderTop: `1px solid ${alpha(C.violet, 0.1)}` }}>
              <Typography sx={{ fontSize: "0.68rem", color: C.gray }}>
                Records: 1 to {students.length} of {studentsPagination.total}
              </Typography>
            </Box>
          </GlassCard>

          {/* ── Pagination ── */}
          {studentsPagination.pages > 1 && (
            <GlassCard elevation={0} sx={{ p: 1.4, mt: 1.6 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontSize: "0.68rem", color: C.gray }}>
                  Showing {students.length} of {studentsPagination.total} students
                </Typography>
                <Pagination
                  count={studentsPagination.pages}
                  page={studentsPagination.page}
                  onChange={(_, page) => handleFilterChange("page", page)}
                  size="small"
                  sx={{
                    "& .MuiPaginationItem-root": { borderRadius: "5px", fontWeight: 600, fontSize: "0.7rem", transition: "all .2s" },
                    "& .MuiPaginationItem-root:hover": { bgcolor: alpha(C.violet, 0.1), transform: "translateY(-1px)" },
                    "& .Mui-selected": { backgroundImage: `linear-gradient(135deg, ${C.violet}, ${C.pink}) !important`, color: "white !important" },
                  }}
                />
              </Stack>
            </GlassCard>
          )}
        </>
      )}

      {/* ── View Receipt Dialog ── */}
      <Dialog
        open={viewReceiptDialog}
        onClose={closeReceipt}
        maxWidth="lg"
        fullWidth
        slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}
      >
        <DialogTitle sx={{ background: `linear-gradient(120deg, ${C.emerald} 0%, ${C.teal} 55%, ${C.sky} 100%)`, color: C.white, py: 1.6 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.3} alignItems="center">
              <Box sx={{ p: 0.7, borderRadius: "50%", bgcolor: alpha(C.white, 0.2) }}>
                <ReceiptIcon sx={{ fontSize: 18, display: "block" }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>Student Fee Receipt</Typography>
                {selectedStudentForReceipt && (
                  <Typography sx={{ fontSize: "0.68rem", opacity: 0.92 }}>
                    {selectedStudentForReceipt.firstName} {selectedStudentForReceipt.lastName} ({selectedStudentForReceipt.admissionNo || selectedStudentForReceipt.admissionNumber})
                  </Typography>
                )}
              </Box>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                variant="contained"
                size="small"
                startIcon={<PrintIcon />}
                onClick={handlePrintReceipt}
                disabled={!feeAssignments || feeAssignments.length === 0}
                sx={{
                  textTransform: "none",
                  fontSize: "0.74rem",
                  borderRadius: "5px",
                  bgcolor: alpha(C.white, 0.2),
                  color: C.white,
                  boxShadow: "none",
                  "&:hover": { bgcolor: alpha(C.white, 0.32), boxShadow: "none" },
                  "&.Mui-disabled": { color: alpha(C.white, 0.5) },
                }}
              >
                Print
              </Button>
              <IconButton size="small" onClick={closeReceipt}
                sx={{ color: C.white, border: `1px solid ${alpha(C.white, 0.35)}`, borderRadius: "5px", "&:hover": { bgcolor: alpha(C.white, 0.18) } }}>
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Stack>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ pt: 2.4, minHeight: 300 }}>
          {studentsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 8 }}>
              <Stack alignItems="center" spacing={1.6}>
                <CircularProgress sx={{ color: C.emerald }} size={42} />
                <Typography sx={{ fontSize: "0.76rem", color: C.gray }}>Loading fee details...</Typography>
              </Stack>
            </Box>
          ) : !feeAssignments || feeAssignments.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 6 }}>
              <ReceiptIcon sx={{ fontSize: 52, color: "#D1D5DB", mb: 1.6, animation: `${floaty} 3s ease-in-out infinite` }} />
              <Typography sx={{ fontSize: "0.9rem", fontWeight: 600, color: C.gray }}>No Fees Found</Typography>
              <Typography sx={{ fontSize: "0.74rem", color: "text.disabled" }}>This student has no fee records yet</Typography>
            </Box>
          ) : (
            <Box sx={{ mt: 1 }}>
              <Grid2 container spacing={1.4} sx={{ mb: 2.4 }}>
                {[
                  ["Total Amount", sumOf("amount"), C.violet],
                  ["Paid Amount", sumOf("paidAmount"), C.emerald],
                  ["Discount", sumOf("discountAmount"), C.amber],
                  ["Balance", sumOf("balance"), C.rose],
                ].map(([label, val, color], i) => (
                  <Grid2 key={label} size={{ xs: 6, sm: 3 }}>
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: alpha(color, 0.07),
                        borderRadius: `${RADIUS}px`,
                        border: `1px solid ${alpha(color, 0.22)}`,
                        borderTop: `3px solid ${color}`,
                        animation: `${fadeIn} .45s ease ${i * 0.07}s both`,
                        transition: "transform .2s",
                        "&:hover": { transform: "translateY(-2px)" },
                      }}
                    >
                      <Typography sx={{ fontSize: "0.62rem", color: C.gray, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</Typography>
                      <Typography sx={{ fontWeight: 800, color, fontSize: "0.98rem" }}>{formatCurrency(val)}</Typography>
                    </Box>
                  </Grid2>
                ))}
              </Grid2>

              <TableContainer component={Paper} elevation={0} sx={{ border: `1px solid ${alpha(C.violet, 0.12)}`, borderRadius: `${RADIUS}px` }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ background: `linear-gradient(90deg, ${alpha(C.emerald, 0.09)}, ${alpha(C.sky, 0.09)})` }}>
                      {["Fees Group", "Fees Code", "Due Date", "Status", "Amount", "Paid", "Discount", "Fine", "Balance"].map((h, i) => (
                        <TableCell key={h} align={i > 3 ? "right" : "left"}
                          sx={{ fontWeight: 700, fontSize: "0.6rem", color: "#374151", letterSpacing: 0.4, textTransform: "uppercase" }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {feeAssignments.map((fee, index) => (
                      <TableRow key={index} hover sx={{ animation: `${fadeIn} .3s ease ${index * 0.03}s both` }}>
                        <TableCell sx={{ fontSize: "0.72rem" }}>{fee.feeMaster?.feesGroup || "N/A"}</TableCell>
                        <TableCell sx={{ fontSize: "0.72rem" }}>{fee.feeMaster?.feesCode || "N/A"}</TableCell>
                        <TableCell sx={{ fontSize: "0.72rem" }}>{formatDate(fee.dueDate)}</TableCell>
                        <TableCell>
                          <Chip label={fee.status} size="small"
                            sx={{ height: 18, fontSize: "0.62rem", fontWeight: 700, borderRadius: "4px", bgcolor: alpha(statusTone(fee.status), 0.12), color: statusTone(fee.status) }} />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: "0.72rem", fontWeight: 600 }}>{formatCurrency(fee.amount)}</TableCell>
                        <TableCell align="right" sx={{ fontSize: "0.72rem", color: C.emerald, fontWeight: 600 }}>{formatCurrency(fee.paidAmount)}</TableCell>
                        <TableCell align="right" sx={{ fontSize: "0.72rem", color: C.amber }}>{formatCurrency(fee.discountAmount)}</TableCell>
                        <TableCell align="right" sx={{ fontSize: "0.72rem", color: C.orange }}>{formatCurrency(fee.fineAmount)}</TableCell>
                        <TableCell align="right" sx={{ fontSize: "0.72rem", color: C.rose, fontWeight: 700 }}>{formatCurrency(fee.balance)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 2, py: 1.4, borderTop: `1px solid ${alpha(C.violet, 0.1)}` }}>
          <Button onClick={closeReceipt} sx={{ textTransform: "none", fontSize: "0.76rem" }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ── Print Receipt Dialog ── */}
      <Dialog
        open={printDialog}
        onClose={() => setPrintDialog(false)}
        maxWidth="lg"
        fullWidth
        slots={{ transition: Grow }}
        slotProps={{ paper: { sx: { borderRadius: `${RADIUS + 2}px`, overflow: "hidden" } } }}
      >
        <DialogTitle sx={{ background: `linear-gradient(120deg, ${C.violet} 0%, ${C.indigo} 55%, ${C.sky} 100%)`, color: C.white, py: 1.6 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>Fee Receipt</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                variant="contained"
                size="small"
                startIcon={<PrintIcon />}
                onClick={handlePrint}
                sx={{ textTransform: "none", fontSize: "0.74rem", borderRadius: "5px", bgcolor: alpha(C.white, 0.2), boxShadow: "none", "&:hover": { bgcolor: alpha(C.white, 0.32), boxShadow: "none" } }}
              >
                Print
              </Button>
              <IconButton size="small" onClick={() => setPrintDialog(false)}
                sx={{ color: C.white, border: `1px solid ${alpha(C.white, 0.35)}`, borderRadius: "5px", "&:hover": { bgcolor: alpha(C.white, 0.18) } }}>
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Stack>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: 0 }}>
          {studentFeesForCollection && feeAssignments && (
            <PrintReceipt
              student={studentFeesForCollection}
              feeAssignments={feeAssignments}
              schoolInfo={{ name: "School Name", address: "School Address", logo: null }}
            />
          )}
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}