import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  InputAdornment,
  LinearProgress,
  MenuItem,
  Pagination,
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
import { DownloadOutlined, Search } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearStudentLeaveConsumptionError,
  exportStudentLeaveConsumptionCsv,
  fetchStudentLeaveConsumption,
  fetchStudentLeaveConsumptionOptions,
} from "../../../state/studentLeaveConsumptionSlice";

/* ---- UI theme helpers (colorful, compact, low-radius) ---- */
const HEAD_SX = {
  "& .MuiTableCell-root": {
    backgroundColor: "#4f46e5 !important",
    color: "#ffffff !important",
    borderBottomColor: "#1e3a8a",
  },
  "& .MuiTableCell-root .MuiTypography-root": { color: "#ffffff !important" },
  "& .MuiTableSortLabel-root, & .MuiTableSortLabel-root:hover, & .MuiTableSortLabel-root.Mui-active": {
    color: "#ffffff !important",
  },
  "& .MuiTableSortLabel-icon": { color: "#fdba74 !important" },
  "& .MuiCheckbox-root": { color: "#bfdbfe !important" },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCheckbox-root.MuiCheckbox-indeterminate": {
    color: "#fdba74 !important",
  },
};
const BODY_SX = {
  "& .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableRow-root:hover": { backgroundColor: "#eef4ff" },
  "& .MuiTableRow-root.Mui-selected": { backgroundColor: "#fff1e6" },
};


const PRIMARY_ORANGE = "#f26522";
const PRIMARY_ORANGE_HOVER = "#d95318";

const controlSx = {
  "& .MuiOutlinedInput-root": {
    height: 36,
    fontSize: 12,
    bgcolor: "#fff",
    borderRadius: "2px",
    "& fieldset": { borderColor: "#d9d9d9" },
    "&:hover fieldset": { borderColor: PRIMARY_ORANGE },
    "&.Mui-focused fieldset": { borderColor: PRIMARY_ORANGE, borderWidth: "1.5px" },
  },
};

const UI_ACCENT = "#f26522";
const UPGRADE_SX = {
  animation: "rptFadeUp .35s ease backwards",
  "@keyframes rptFadeUp": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "translateY(0)" } },
  scrollBehavior: "smooth",
  "& .MuiButton-root": { borderRadius: "2px", fontSize: 11.5, fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-root:active": { transform: "scale(.97)" },
  "& .MuiButton-contained": {
    backgroundImage: `linear-gradient(135deg, ${UI_ACCENT}, #db2777)`,
    boxShadow: "0 2px 6px rgba(0,0,0,.15)",
    "&:hover": { transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(0,0,0,.22)", filter: "brightness(1.06)" },
    "&.Mui-disabled": { backgroundImage: "none", boxShadow: "none", transform: "none", filter: "none" },
  },
  "& .MuiButton-outlined:hover": { transform: "translateY(-1px)", boxShadow: "0 3px 8px rgba(0,0,0,.1)" },
  "& .MuiPaper-root, & .MuiCard-root": { borderRadius: "2px", transition: "box-shadow .25s ease" },
  "& .MuiOutlinedInput-root": {
    borderRadius: "2px", fontSize: 11.5, transition: "box-shadow .2s ease, background-color .2s ease",
    "&:hover": { backgroundColor: "#faf5ff" },
    "&.Mui-focused": { backgroundColor: "#fff", boxShadow: `0 0 0 3px ${UI_ACCENT}26` },
  },
  "& .MuiInputBase-input, & .MuiMenuItem-root, & .MuiFormLabel-root": { fontSize: 11.5 },
  "& .MuiChip-root": { borderRadius: "2px", fontWeight: 600 },
  "& .MuiCheckbox-root": { transition: "transform .15s ease", "&:hover": { transform: "scale(1.12)" } },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease, box-shadow .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root:first-of-type": { boxShadow: `inset 3px 0 0 ${UI_ACCENT}` },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+1)": { backgroundColor: "#4f46e5 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+2)": { backgroundColor: "#7c3aed !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+3)": { backgroundColor: "#db2777 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+4)": { backgroundColor: "#ea580c !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+5)": { backgroundColor: "#0d9488 !important" },
  "& .MuiTableHead-root .MuiTableCell-root:nth-of-type(6n+6)": { backgroundColor: "#2563eb !important" },
  "& .MuiTableHead-root .MuiTableCell-root": { color: "#ffffff !important", fontWeight: 600, letterSpacing: ".2px", borderBottomColor: "transparent !important", position: "sticky", top: 0, zIndex: 2 },
  "& .MuiTableHead-root .MuiTableCell-root .MuiTypography-root, & .MuiTableHead-root .MuiTableSortLabel-root, & .MuiTableHead-root .MuiTableSortLabel-root:hover, & .MuiTableHead-root .MuiTableSortLabel-root.Mui-active": { color: "#ffffff !important" },
  "& .MuiTableHead-root .MuiTableSortLabel-icon": { color: "#fde68a !important" },
  "& .MuiTableHead-root .MuiCheckbox-root": { color: "#e0e7ff !important" },
  "& .MuiTableHead-root .MuiCheckbox-root.Mui-checked, & .MuiTableHead-root .MuiCheckbox-root.MuiCheckbox-indeterminate": { color: "#fde68a !important" },
  "& .MuiTableContainer-root": { maxHeight: "72vh", scrollbarWidth: "thin", scrollbarColor: `${UI_ACCENT} #f1f5f9` },
  "& .MuiTableContainer-root::-webkit-scrollbar": { height: 8, width: 8 },
  "& .MuiTableContainer-root::-webkit-scrollbar-track": { background: "#f1f5f9" },
  "& .MuiTableContainer-root::-webkit-scrollbar-thumb": { background: `linear-gradient(180deg, ${UI_ACCENT}, #db2777)`, borderRadius: "2px" },
};

export default function StudentLeaveConsumption() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    options,
    summary,
    records,
    pagination,
    hasSearched,
    loading,
    exporting,
    error,
  } = useSelector((state) => state.studentLeaveConsumption);

  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [searchText, setSearchText] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const [applied, setApplied] = useState({
    classId: "",
    section: "",
    search: "",
  });

  useEffect(() => {
    dispatch(fetchStudentLeaveConsumptionOptions());
  }, [dispatch]);

  const runFetch = (params) => {
    dispatch(
      fetchStudentLeaveConsumption({
        classId: params.classId,
        section: params.section,
        search: params.search,
        sortBy: params.sortBy,
        sortDir: params.sortDir,
        page: params.page,
        limit: params.limit,
      })
    );
  };

  const handleSearch = () => {
    const nextApplied = { classId, section, search: searchText };
    setApplied(nextApplied);
    setPage(1);
    runFetch({ ...nextApplied, sortBy, sortDir, page: 1, limit });
  };

  const handleSort = (column) => {
    const nextDir = sortBy === column && sortDir === "asc" ? "desc" : "asc";
    setSortBy(column);
    setSortDir(nextDir);
    if (hasSearched) {
      runFetch({ ...applied, sortBy: column, sortDir: nextDir, page, limit });
    }
  };

  const handlePageChange = (_, nextPage) => {
    setPage(nextPage);
    runFetch({ ...applied, sortBy, sortDir, page: nextPage, limit });
  };

  const handleLimitChange = (e) => {
    const nextLimit = Number(e.target.value) || 25;
    setLimit(nextLimit);
    setPage(1);
    if (hasSearched) {
      runFetch({ ...applied, sortBy, sortDir, page: 1, limit: nextLimit });
    }
  };

  return (
    <Box
      sx={{ ...UPGRADE_SX,
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      <Card
        elevation={0}
        sx={{
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: "linear-gradient(90deg, #2563eb, #7c3aed, #e11d48, #f26522)",
          },
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          {/* Title */}
          <Typography
            fontSize={14}
            fontWeight={600}
            sx={{ background: "linear-gradient(90deg,#6d28d9,#db2777,#f26522)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: "inline-block", letterSpacing: "0.02em", mb: 2 }}
          >
            STUDENT LEAVE CONSUMPTION REPORT
          </Typography>

          {/* Filter Bar */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={1.5}
            mb={hasSearched ? 2.5 : 2}
          >
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              {/* Select Class */}
              <FormControl size="small" sx={{ minWidth: 165, ...controlSx }}>
                <Select
                  displayEmpty
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  renderValue={(selected) => {
                    if (!selected) return <span style={{ color: "#94a3b8" }}>Select Class</span>;
                    const found = (options.classes || []).find((c) => c._id === selected);
                    return found ? found.label : selected;
                  }}
                >
                  <MenuItem value="" sx={{ fontSize: 12 }}>
                    All Classes
                  </MenuItem>
                  {(options.classes || []).map((cls) => (
                    <MenuItem key={cls._id} value={cls._id} sx={{ fontSize: 12 }}>
                      {cls.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Select Section */}
              <FormControl size="small" sx={{ minWidth: 155, ...controlSx }}>
                <Select
                  displayEmpty
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Select Section</span>
                  }
                >
                  <MenuItem value="" sx={{ fontSize: 12 }}>
                    All Sections
                  </MenuItem>
                  {(options.sections || []).map((sec) => (
                    <MenuItem key={sec} value={sec} sx={{ fontSize: 12 }}>
                      {sec}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Search Button */}
              <Button
                variant="contained"
                disableElevation
                onClick={handleSearch}
                disabled={loading}
                sx={{
                  height: 36,
                  px: 2.25,
                  bgcolor: PRIMARY_ORANGE,
                  "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 12,
                  borderRadius: "2px",
                }}
              >
                {loading ? <CircularProgress size={16} color="inherit" /> : "Search"}
              </Button>

              {/* Find a student */}
              <TextField
                size="small"
                placeholder="Find a student"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                sx={{ minWidth: 200, ...controlSx }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Search sx={{ fontSize: 17, color: "#94a3b8" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            {/* Export CSV */}
            <Button
              variant="outlined"
              disableElevation
              disabled={exporting || !hasSearched || records.length === 0}
              startIcon={
                exporting ? (
                  <CircularProgress size={14} color="inherit" />
                ) : (
                  <DownloadOutlined sx={{ fontSize: 15 }} />
                )
              }
              onClick={() =>
                dispatch(
                  exportStudentLeaveConsumptionCsv({
                    ...applied,
                    sortBy,
                    sortDir,
                  })
                )
              }
              sx={{
                height: 36,
                px: 1.75,
                textTransform: "none",
                fontSize: 12,
                borderColor: "#d9d9d9",
                color: "#334155",
                borderRadius: "2px",
                "&:hover": {
                  borderColor: PRIMARY_ORANGE,
                  color: PRIMARY_ORANGE,
                  bgcolor: "#fff7ed",
                },
              }}
            >
              Export CSV
            </Button>
          </Stack>

          {/* Summary Row (shown after search) */}
          {hasSearched && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
                gap: 2,
                mb: 2.5,
                pt: 0.5,
              }}
            >
              <Box>
                <Typography fontSize={11.5} color="#64748b">
                  Students
                </Typography>
                <Typography fontSize={22} fontWeight={600} color="#1e293b">
                  {summary.students ?? 0}
                </Typography>
              </Box>
              <Box>
                <Typography fontSize={11.5} color="#64748b">
                  Leave Consumed
                </Typography>
                <Typography fontSize={22} fontWeight={600} color="#cf1322">
                  {summary.leaveConsumed ?? 0}
                </Typography>
              </Box>
              <Box>
                <Typography fontSize={11.5} color="#64748b">
                  Leave Remaining
                </Typography>
                <Typography fontSize={22} fontWeight={600} color="#389e0d">
                  {summary.leaveRemaining ?? 0}
                </Typography>
              </Box>
              <Box>
                <Typography fontSize={11.5} color="#64748b">
                  Allowance / Student
                </Typography>
                <Typography fontSize={22} fontWeight={600} color="#1e293b">
                  {summary.allowancePerStudent ?? 0}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: "2px",
            }}
          >
            <Table size="small" sx={{ minWidth: 820 }}>
              <TableHead sx={HEAD_SX}>
                <TableRow sx={{ bgcolor: "#fafafa" }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}>
                    Adm No
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}>
                    Roll No
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}>
                    Name
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}>
                    Class
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}>
                    Section
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}
                  >
                    <TableSortLabel
                      active={sortBy === "consumed"}
                      direction={sortBy === "consumed" ? sortDir : "asc"}
                      onClick={() => handleSort("consumed")}
                    >
                      Consumed
                    </TableSortLabel>
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}
                  >
                    <TableSortLabel
                      active={sortBy === "remaining"}
                      direction={sortBy === "remaining" ? sortDir : "asc"}
                      onClick={() => handleSort("remaining")}
                    >
                      Remaining
                    </TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35, minWidth: 160 }}>
                    Of Total
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody sx={BODY_SX}>
                {!hasSearched ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3, color: "#94a3b8", fontSize: 12 }}>
                      Choose a class and press Search.
                    </TableCell>
                  </TableRow>
                ) : loading && records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3.5, color: "#94a3b8", fontSize: 12 }}>
                      No students found.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((row) => {
                    const pct =
                      row.allowance > 0
                        ? Math.min(100, Math.round((row.consumed / row.allowance) * 100))
                        : 0;
                    return (
                      <TableRow key={row._id} hover>
                        <TableCell sx={{ fontSize: 12, color: "#334155" }}>
                          {row.admNo}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#475569" }}>
                          {row.rollNo || "-"}
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, color: "#1677ff", fontWeight: 500 }}>
                          <Box
                            component="span"
                            onClick={() => navigate(`/school/students/admission/view/${row.studentId || row._id}`)}
                            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                          >
                            {row.name}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{row.className || "-"}</TableCell>
                        <TableCell sx={{ fontSize: 12 }}>{row.section || "-"}</TableCell>
                        <TableCell
                          align="right"
                          sx={{ fontSize: 12, fontWeight: 600, color: "#cf1322" }}
                        >
                          {row.consumed}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: row.remaining > 0 ? "#389e0d" : "#cf1322",
                          }}
                        >
                          {row.remaining}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Box sx={{ flex: 1 }}>
                              <LinearProgress
                                variant="determinate"
                                value={pct}
                                sx={{
                                  height: 6,
                                  borderRadius: "2px",
                                  bgcolor: "#f1f5f9",
                                  "& .MuiLinearProgress-bar": {
                                    bgcolor: pct >= 90 ? "#cf1322" : PRIMARY_ORANGE,
                                    borderRadius: "2px",
                                  },
                                }}
                              />
                            </Box>
                            <Typography fontSize={11.5} color="#64748b" sx={{ minWidth: 28 }}>
                              {row.consumed}/{row.allowance}
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Footer Pagination */}
          {hasSearched && (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="flex-end"
              alignItems="center"
              spacing={1.5}
              mt={2}
            >
              <Typography fontSize={12} color="#475569">
                {pagination.total} students
              </Typography>
              <Pagination
                count={pagination.totalPages || 1}
                page={page}
                onChange={handlePageChange}
                shape="rounded"
                size="small"
                sx={{
                  "& .MuiPaginationItem-root": {
                    borderRadius: "2px",
                    fontSize: 12,
                  },
                  "& .MuiPaginationItem-root.Mui-selected": {
                    bgcolor: PRIMARY_ORANGE,
                    color: "#fff",
                    fontWeight: 600,
                    "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  },
                }}
              />
              <FormControl size="small" sx={{ minWidth: 72, ...controlSx }}>
                <Select value={limit} onChange={handleLimitChange}>
                  {[10, 25, 50, 100].map((sz) => (
                    <MenuItem key={sz} value={sz} sx={{ fontSize: 12 }}>
                      {sz}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearStudentLeaveConsumptionError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearStudentLeaveConsumptionError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}