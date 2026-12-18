import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControl,
  IconButton,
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
  Typography,
} from "@mui/material";
import {
  CalendarTodayOutlined,
  Close,
  DownloadOutlined,
  InboxOutlined,
  Search,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  clearStudentLeaveReportError,
  exportStudentLeaveReportCsv,
  fetchStudentLeaveReport,
  fetchStudentLeaveReportOptions,
} from "../../../state/studentLeaveReportSlice";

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

const KPI_CARDS = [
  { key: "totalLeaves", label: "Total Leaves", color: "#1677ff" },
  { key: "approved", label: "Approved", color: "#52c41a" },
  { key: "rejected", label: "Rejected", color: "#ff4d4f" },
  { key: "pending", label: "Pending", color: "#fa8c16" },
  { key: "approvedDays", label: "Approved Days", color: "#722ed1" },
  { key: "students", label: "Students", color: "#13c2c2" },
];

const STATUS_TAG_STYLES = {
  approved: {
    bgcolor: "#f6ffed",
    color: "#389e0d",
    border: "1px solid #b7eb8f",
  },
  rejected: {
    bgcolor: "#fff2f0",
    color: "#cf1322",
    border: "1px solid #ffccc7",
  },
  pending: {
    bgcolor: "#fffbe6",
    color: "#d48806",
    border: "1px solid #ffe58f",
  },
};

const selectSx = {
  minWidth: 130,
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

function EmptyRows({ colSpan }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} align="center" sx={{ py: 4, borderBottom: 0 }}>
        <Stack alignItems="center" spacing={0.5} sx={{ color: "#cbd5e1" }}>
          <InboxOutlined sx={{ fontSize: 34 }} />
          <Typography fontSize={12} color="#94a3b8">
            No Data
          </Typography>
        </Stack>
      </TableCell>
    </TableRow>
  );
}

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

export default function StudentLeaveReport() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    options,
    summary,
    records,
    byClass,
    byLeaveType,
    pagination,
    loading,
    exporting,
    error,
  } = useSelector((state) => state.studentLeaveReport);

  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    classId: "",
    section: "",
    status: "",
    startDate: "",
    endDate: "",
  });
  const [page, setPage] = useState(1);
  const [classSortDir, setClassSortDir] = useState("desc");
  const limit = 10;

  useEffect(() => {
    dispatch(fetchStudentLeaveReportOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchStudentLeaveReport({ ...appliedFilters, page, limit }));
  }, [dispatch, appliedFilters, page]);

  const handleApply = () => {
    setPage(1);
    setAppliedFilters({ classId, section, status, startDate, endDate });
  };

  const handleClearDates = () => {
    setStartDate("");
    setEndDate("");
  };

  const sortedByClass = useMemo(() => {
    const list = [...(byClass || [])];
    list.sort((a, b) =>
      classSortDir === "asc" ? a.leaves - b.leaves : b.leaves - a.leaves
    );
    return list;
  }, [byClass, classSortDir]);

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
          {/* Header & Filter Bar */}
          <Stack
            direction={{ xs: "column", xl: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", xl: "center" }}
            spacing={1.5}
            mb={2.5}
          >
            <Typography fontSize={15} fontWeight={600} color={PRIMARY_ORANGE}>
              Student Leave Report
            </Typography>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              {/* Class */}
              <FormControl size="small" sx={selectSx}>
                <Select
                  displayEmpty
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  renderValue={(selected) => {
                    if (!selected) return <span style={{ color: "#94a3b8" }}>Class</span>;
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

              {/* Section */}
              <FormControl size="small" sx={selectSx}>
                <Select
                  displayEmpty
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Section</span>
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

              {/* Status */}
              <FormControl size="small" sx={selectSx}>
                <Select
                  displayEmpty
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  renderValue={(selected) =>
                    selected ? selected : <span style={{ color: "#94a3b8" }}>Status</span>
                  }
                >
                  <MenuItem value="" sx={{ fontSize: 12 }}>
                    All Status
                  </MenuItem>
                  {(options.statuses || []).map((st) => (
                    <MenuItem
                      key={st}
                      value={st}
                      sx={{
                        fontSize: 12,
                        "&.Mui-selected": { bgcolor: "#fff7ed", fontWeight: 600 },
                        "&.Mui-selected:hover": { bgcolor: "#ffedd5" },
                      }}
                    >
                      {st}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Date Range */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  height: 36,
                  px: 1.25,
                  border: "1px solid #d9d9d9",
                  borderRadius: "2px",
                  bgcolor: "#fff",
                  minWidth: 230,
                  "&:hover": { borderColor: PRIMARY_ORANGE },
                }}
              >
                <input
                  type={startDate ? "date" : "text"}
                  placeholder="Start date"
                  value={startDate}
                  onFocus={(e) => {
                    e.target.type = "date";
                  }}
                  onBlur={(e) => {
                    if (!e.target.value) e.target.type = "text";
                  }}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: 12,
                    color: startDate ? "#1e293b" : "#94a3b8",
                    background: "transparent",
                  }}
                />
                <Typography sx={{ mx: 0.75, color: "#94a3b8", fontSize: 12 }}>
                  ~
                </Typography>
                <input
                  type={endDate ? "date" : "text"}
                  placeholder="End date"
                  value={endDate}
                  onFocus={(e) => {
                    e.target.type = "date";
                  }}
                  onBlur={(e) => {
                    if (!e.target.value) e.target.type = "text";
                  }}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: 12,
                    color: endDate ? "#1e293b" : "#94a3b8",
                    background: "transparent",
                  }}
                />
                {(startDate || endDate) ? (
                  <IconButton size="small" onClick={handleClearDates} sx={{ p: 0.25, ml: 0.5 }}>
                    <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
                  </IconButton>
                ) : (
                  <CalendarTodayOutlined sx={{ fontSize: 14, color: "#94a3b8", ml: 0.5 }} />
                )}
              </Box>

              {/* Apply Button */}
              <Button
                variant="contained"
                disableElevation
                startIcon={<Search sx={{ fontSize: 15 }} />}
                onClick={handleApply}
                disabled={loading}
                sx={{
                  height: 36,
                  px: 2,
                  bgcolor: PRIMARY_ORANGE,
                  "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 12,
                  borderRadius: "2px",
                }}
              >
                Apply
              </Button>

              {/* Export Button */}
              <Button
                variant="outlined"
                disableElevation
                disabled={exporting || records.length === 0}
                startIcon={
                  exporting ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <DownloadOutlined sx={{ fontSize: 15 }} />
                  )
                }
                onClick={() => dispatch(exportStudentLeaveReportCsv(appliedFilters))}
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
                Export
              </Button>
            </Stack>
          </Stack>

          {/* KPI Summary Cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                lg: "repeat(6, 1fr)",
              },
              gap: 1.75,
              mb: 3,
            }}
          >
            {KPI_CARDS.map((card) => (
              <Box
                key={card.key}
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "2px",
                  py: 2,
                  px: 1.5,
                  textAlign: "center",
                  bgcolor: "#fff",
                }}
              >
                {loading ? (
                  <CircularProgress size={20} sx={{ color: card.color, my: 0.75 }} />
                ) : (
                  <Typography
                    fontSize={24}
                    fontWeight={700}
                    sx={{ color: card.color, lineHeight: 1.25 }}
                  >
                    {summary?.[card.key] ?? 0}
                  </Typography>
                )}
                <Typography fontSize={12} color="#64748b" mt={0.5}>
                  {card.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Leave Details Table */}
          <Box mb={3}>
            <Typography fontSize={14} fontWeight={600} color="#1e293b" mb={1.25}>
              Leave Details
            </Typography>
            <TableContainer
              sx={{
                border: "1px solid #e5e7eb",
                borderRadius: "2px",
              }}
            >
              <Table size="small" sx={{ minWidth: 960 }}>
                <TableHead sx={HEAD_SX}>
                  <TableRow sx={{ bgcolor: "#fafafa" }}>
                    {[
                      "Student",
                      "Username",
                      "Class",
                      "Section",
                      "Leave Type",
                      "From",
                      "To",
                      "Days",
                      "Status",
                      "Applied",
                      "Approved By",
                    ].map((head) => (
                      <TableCell
                        key={head}
                        sx={{ fontWeight: 600, fontSize: 12, color: "#334155", py: 1.35 }}
                      >
                        {head}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody sx={BODY_SX}>
                  {loading && records.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} align="center" sx={{ py: 5 }}>
                        <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : records.length === 0 ? (
                    <EmptyRows colSpan={11} />
                  ) : (
                    records.map((row) => {
                      const stKey = String(row.status || "pending").toLowerCase();
                      const tagStyle = STATUS_TAG_STYLES[stKey] || STATUS_TAG_STYLES.pending;
                      return (
                        <TableRow key={row._id} hover>
                          <TableCell sx={{ fontSize: 12, color: "#1677ff", fontWeight: 500 }}>
                            {row.studentId ? (
                              <Box
                                component="span"
                                onClick={() => navigate(`/school/students/admission/view/${row.studentId}`)}
                                sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                              >
                                {row.studentName}
                              </Box>
                            ) : (
                              row.studentName
                            )}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: "#475569" }}>
                            {row.username || "-"}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.className || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.section || "-"}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.leaveType || ""}</TableCell>
                          <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>
                            {row.fromDate}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>
                            {row.toDate}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.days}</TableCell>
                          <TableCell>
                            <Box
                              component="span"
                              sx={{
                                display: "inline-block",
                                px: 0.9,
                                py: 0.15,
                                borderRadius: "2px",
                                fontSize: 11,
                                fontWeight: 600,
                                textTransform: "uppercase",
                                ...tagStyle,
                              }}
                            >
                              {row.status}
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>
                            {row.appliedDate}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.approvedBy || ""}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.75 }}>
              <Pagination
                count={pagination.totalPages || 1}
                page={page}
                onChange={(_, value) => setPage(value)}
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
            </Box>
          </Box>

          {/* Bottom Grid: By Class & By Leave Type */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2.5,
            }}
          >
            {/* By Class */}
            <Box>
              <Typography fontSize={14} fontWeight={600} color="#1e293b" mb={1.25}>
                By Class
              </Typography>
              <TableContainer
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "2px",
                }}
              >
                <Table size="small">
                  <TableHead sx={HEAD_SX}>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        Class
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        <TableSortLabel
                          active
                          direction={classSortDir}
                          onClick={() =>
                            setClassSortDir((d) => (d === "desc" ? "asc" : "desc"))
                          }
                        >
                          Leaves
                        </TableSortLabel>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        Approved Days
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody sx={BODY_SX}>
                    {sortedByClass.length === 0 ? (
                      <EmptyRows colSpan={3} />
                    ) : (
                      sortedByClass.map((row) => (
                        <TableRow key={row.className} hover>
                          <TableCell sx={{ fontSize: 12 }}>{row.className}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.leaves}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.approvedDays}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* By Leave Type */}
            <Box>
              <Typography fontSize={14} fontWeight={600} color="#1e293b" mb={1.25}>
                By Leave Type
              </Typography>
              <TableContainer
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "2px",
                }}
              >
                <Table size="small">
                  <TableHead sx={HEAD_SX}>
                    <TableRow sx={{ bgcolor: "#fafafa" }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        Leave Type
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        Leaves
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: 12, color: "#334155" }}>
                        Days
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody sx={BODY_SX}>
                    {byLeaveType.length === 0 ? (
                      <EmptyRows colSpan={3} />
                    ) : (
                      byLeaveType.map((row) => (
                        <TableRow key={row.leaveType} hover>
                          <TableCell sx={{ fontSize: 12 }}>{row.leaveType}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.leaves}</TableCell>
                          <TableCell sx={{ fontSize: 12 }}>{row.days}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearStudentLeaveReportError())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearStudentLeaveReportError())}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}