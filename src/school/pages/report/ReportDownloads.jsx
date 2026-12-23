import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  Link as MuiLink,
  ListItemText,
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
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Check,
  Close,
  DownloadOutlined,
  Refresh,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearReportDownloadNotice,
  downloadReportCsv,
  fetchReportDownloadOptions,
  fetchReportDownloads,
  generateReportDownload,
} from "../../../state/reportDownloadSlice";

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

const STATUS_BADGE_STYLES = {
  Ready: {
    bgcolor: "#f6ffed",
    color: "#389e0d",
    border: "1px solid #b7eb8f",
  },
  Processing: {
    bgcolor: "#e6f4ff",
    color: "#0958d9",
    border: "1px solid #91caff",
  },
  Waiting: {
    bgcolor: "#fffbe6",
    color: "#d48806",
    border: "1px solid #ffe58f",
  },
  Failed: {
    bgcolor: "#fff2f0",
    color: "#cf1322",
    border: "1px solid #ffccc7",
  },
};

const fieldControlSx = {
  "& .MuiOutlinedInput-root": {
    height: 38,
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

export default function ReportDownloads() {
  const dispatch = useDispatch();
  const {
    options,
    records,
    pagination,
    loading,
    generating,
    downloadingId,
    error,
    success,
  } = useSelector((state) => state.reportDownload);

  const [reportType, setReportType] = useState("");
  const [session, setSession] = useState("Current");
  const [studentStatus, setStudentStatus] = useState(["currentlystudying"]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const startDateInputRef = useRef(null);
  const endDateInputRef = useRef(null);
  const limit = 10;

  useEffect(() => {
    dispatch(fetchReportDownloadOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!options?.currentSession) return;
    setSession((prev) => {
      if (prev && prev !== "Current") return prev;
      const hasCurrentOption = (options.sessions || []).some(
        (s) => s.value === options.currentSession
      );
      return hasCurrentOption ? options.currentSession : "Current";
    });
  }, [options?.currentSession, options?.sessions]);

  useEffect(() => {
    dispatch(fetchReportDownloads({ page, limit }));
  }, [dispatch, page]);

  const hasActiveJobs = useMemo(
    () => records.some((r) => r.status === "Processing" || r.status === "Waiting"),
    [records]
  );

  useEffect(() => {
    if (!hasActiveJobs) return undefined;
    const timer = setInterval(() => {
      dispatch(fetchReportDownloads({ page, limit }));
    }, 3000);
    return () => clearInterval(timer);
  }, [dispatch, hasActiveJobs, page]);

  const handleGenerate = async () => {
    if (!reportType) return;
    const res = await dispatch(
      generateReportDownload({
        reportType,
        session,
        studentStatus: studentStatus.length ? studentStatus : ["currentlystudying"],
        startDate,
        endDate,
      })
    );
    if (!res.error) {
      setPage(1);
      dispatch(fetchReportDownloads({ page: 1, limit }));
    }
  };

  const handleRefresh = () => {
    dispatch(fetchReportDownloads({ page, limit }));
  };

  const handleRemoveStatus = (valToRemove) => {
    setStudentStatus((prev) => prev.filter((item) => item !== valToRemove));
  };

  const openDatePicker = (inputRef) => {
    const input = inputRef?.current;
    if (!input) return;
    input.focus();
    try {
      if (typeof input.showPicker === "function") {
        input.showPicker();
      }
    } catch {
      // Fallback to native focus/click behavior if showPicker is blocked
    }
  };

  const formatRequestedDate = (iso) => {
    if (!iso) return "-";
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "-";
    return dt.toLocaleString("en-US");
  };

  return (
    <Box
      sx={{ ...UPGRADE_SX,
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg,#f5f3ff 0%,#f0f9ff 50%,#fff7ed 100%)",
        minHeight: "calc(100vh - 64px)",
      }}
    >

      {/* Card 1: Request a Report */}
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
          mb: 2.5,
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <Box sx={{ px: 2.5, py: 1.75 }}>
          <Typography fontSize={15.5} fontWeight={600} color="#1e293b">
            Request a Report
          </Typography>
        </Box>
        <Divider sx={{ borderColor: "#f1f5f9" }} />
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", lg: "flex-end" }}
            flexWrap="wrap"
          >
            {/* Report Select */}
            <Box sx={{ minWidth: { xs: "100%", sm: 190 }, flex: { lg: "1 1 180px" } }}>
              <Typography fontSize={12} color="#334155" mb={0.75}>
                Report
              </Typography>
              <FormControl fullWidth size="small" sx={fieldControlSx}>
                <Select
                  displayEmpty
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  renderValue={(selected) => {
                    if (!selected) {
                      return <span style={{ color: "#94a3b8" }}>Select report</span>;
                    }
                    const found = options.reports.find((r) => r.value === selected);
                    return found ? found.label : selected;
                  }}
                >
                  {options.reports.map((opt) => (
                    <MenuItem
                      key={opt.value}
                      value={opt.value}
                      sx={{
                        fontSize: 12,
                        "&.Mui-selected": {
                          bgcolor: "#fff7ed",
                          color: "#1e293b",
                          fontWeight: 600,
                        },
                        "&.Mui-selected:hover": { bgcolor: "#ffedd5" },
                      }}
                    >
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Session Select */}
            <Box sx={{ minWidth: { xs: "100%", sm: 135 }, flex: { lg: "0 1 140px" } }}>
              <Typography fontSize={12} color="#334155" mb={0.75}>
                Session
              </Typography>
              <FormControl fullWidth size="small" sx={fieldControlSx}>
                <Select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  renderValue={(selected) => {
                    if (selected === "Current") {
                      return options.currentSession
                        ? `Current (${options.currentSession})`
                        : "Current";
                    }
                    const found = options.sessions.find((s) => s.value === selected);
                    return found ? found.label : selected;
                  }}
                >
                  {options.sessions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: 12 }}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Student Status Multi-Select */}
            <Box sx={{ minWidth: { xs: "100%", sm: 210 }, flex: { lg: "1 1 200px" } }}>
              <Typography fontSize={12} color="#334155" mb={0.75}>
                Student Status
              </Typography>
              <FormControl fullWidth size="small" sx={fieldControlSx}>
                <Select
                  multiple
                  displayEmpty
                  value={studentStatus}
                  onChange={(e) =>
                    setStudentStatus(
                      typeof e.target.value === "string"
                        ? e.target.value.split(",")
                        : e.target.value
                    )
                  }
                  sx={{
                    minHeight: 38,
                    height: "auto !important",
                    "& .MuiSelect-select": {
                      py: "5px !important",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.5,
                      alignItems: "center",
                    },
                  }}
                  renderValue={(selected) => {
                    if (!selected.length) {
                      return <span style={{ color: "#94a3b8" }}>Select status</span>;
                    }
                    return (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((val) => (
                          <Chip
                            key={val}
                            label={val}
                            size="small"
                            onMouseDown={(e) => e.stopPropagation()}
                            onDelete={() => handleRemoveStatus(val)}
                            deleteIcon={<Close sx={{ fontSize: "12px !important" }} />}
                            sx={{
                              height: 24,
                              fontSize: 12,
                              borderRadius: "2px",
                              bgcolor: "#f1f5f9",
                              color: "#334155",
                              border: "1px solid #e2e8f0",
                              "& .MuiChip-deleteIcon": {
                                color: "#64748b",
                                "&:hover": { color: "#0f172a" },
                              },
                            }}
                          />
                        ))}
                      </Box>
                    );
                  }}
                >
                  {(options.studentStatuses || ["currentlystudying", "dropout", "passout"]).map(
                    (st) => {
                      const isSelected = studentStatus.includes(st);
                      return (
                        <MenuItem
                          key={st}
                          value={st}
                          sx={{
                            fontSize: 12,
                            bgcolor: isSelected ? "#fff7ed" : "transparent",
                            "&:hover": { bgcolor: isSelected ? "#ffedd5" : "#f8fafc" },
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <ListItemText
                            primary={st}
                            primaryTypographyProps={{
                              fontSize: 12,
                              fontWeight: isSelected ? 600 : 400,
                            }}
                          />
                          {isSelected ? (
                            <Check sx={{ fontSize: 15, color: PRIMARY_ORANGE, ml: 1 }} />
                          ) : (
                            <Checkbox checked={false} sx={{ display: "none" }} />
                          )}
                        </MenuItem>
                      );
                    }
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Start Date */}
            <Box sx={{ minWidth: { xs: "100%", sm: 145 }, flex: { lg: "0 1 150px" } }}>
              <Typography fontSize={12} color="#334155" mb={0.75}>
                Start Date
              </Typography>
              <Box
                onClick={() => openDatePicker(startDateInputRef)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  height: 38,
                  px: 1.25,
                  border: "1px solid #d9d9d9",
                  borderRadius: "2px",
                  bgcolor: "#fff",
                  cursor: "pointer",
                  "&:hover": { borderColor: PRIMARY_ORANGE },
                  "&:focus-within": {
                    borderColor: PRIMARY_ORANGE,
                    boxShadow: `0 0 0 0.5px ${PRIMARY_ORANGE}`,
                  },
                }}
              >
                <input
                  ref={startDateInputRef}
                  type="date"
                  aria-label="Start Date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: 12,
                    color: startDate ? "#1e293b" : "#64748b",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                />
                {startDate && (
                  <IconButton
                    size="small"
                    aria-label="Clear start date"
                    onClick={(e) => {
                      e.stopPropagation();
                      setStartDate("");
                    }}
                    sx={{ p: 0.25, ml: 0.5 }}
                  >
                    <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
                  </IconButton>
                )}
              </Box>
            </Box>

            {/* End Date */}
            <Box sx={{ minWidth: { xs: "100%", sm: 145 }, flex: { lg: "0 1 150px" } }}>
              <Typography fontSize={12} color="#334155" mb={0.75}>
                End Date
              </Typography>
              <Box
                onClick={() => openDatePicker(endDateInputRef)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  height: 38,
                  px: 1.25,
                  border: "1px solid #d9d9d9",
                  borderRadius: "2px",
                  bgcolor: "#fff",
                  cursor: "pointer",
                  "&:hover": { borderColor: PRIMARY_ORANGE },
                  "&:focus-within": {
                    borderColor: PRIMARY_ORANGE,
                    boxShadow: `0 0 0 0.5px ${PRIMARY_ORANGE}`,
                  },
                }}
              >
                <input
                  ref={endDateInputRef}
                  type="date"
                  aria-label="End Date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    border: "none",
                    outline: "none",
                    width: "100%",
                    fontSize: 12,
                    color: endDate ? "#1e293b" : "#64748b",
                    background: "transparent",
                    cursor: "pointer",
                  }}
                />
                {endDate && (
                  <IconButton
                    size="small"
                    aria-label="Clear end date"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEndDate("");
                    }}
                    sx={{ p: 0.25, ml: 0.5 }}
                  >
                    <Close sx={{ fontSize: 13, color: "#94a3b8" }} />
                  </IconButton>
                )}
              </Box>
            </Box>

            {/* Generate Report Button */}
            <Box>
              <Button
                variant="contained"
                disableElevation
                disabled={!reportType || generating}
                onClick={handleGenerate}
                sx={{
                  height: 38,
                  px: 2.5,
                  bgcolor: PRIMARY_ORANGE,
                  "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                  "&.Mui-disabled": { bgcolor: "#fdba74", color: "#fff" },
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 12,
                  borderRadius: "2px",
                  whiteSpace: "nowrap",
                }}
              >
                {generating ? (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CircularProgress size={16} color="inherit" />
                    <span>Generating...</span>
                  </Stack>
                ) : (
                  "Generate Report"
                )}
              </Button>
            </Box>
          </Stack>

          <Typography fontSize={12} color="#64748b" mt={1.5}>
            Reports run in the background. Only one report at a time per school (plus one waiting).
            It will show as &ldquo;Ready&rdquo; below when done.
          </Typography>
        </CardContent>
      </Card>

      {/* Card 2: My Reports */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "2px",
          border: "1px solid #e5e7eb",
          bgcolor: "#fff",
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 1.75,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography fontSize={15.5} fontWeight={600} color="#1e293b">
            My Reports
          </Typography>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Refresh sx={{ fontSize: 15 }} />}
            onClick={handleRefresh}
            disabled={loading}
            sx={{
              textTransform: "none",
              color: "#334155",
              borderColor: "#d9d9d9",
              borderRadius: "2px",
              fontSize: 12,
              px: 1.5,
              "&:hover": { borderColor: PRIMARY_ORANGE, color: PRIMARY_ORANGE, bgcolor: "#fff7ed" },
            }}
          >
            Refresh
          </Button>
        </Box>
        <Divider sx={{ borderColor: "#f1f5f9" }} />

        <CardContent sx={{ p: 2.5 }}>
          <TableContainer>
            <Table size="small">
              <TableHead sx={HEAD_SX}>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Report
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Requested
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Requested By
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Status
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Rows
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#334155", py: 1.5 }}>
                    Download
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody sx={BODY_SX}>
                {loading && records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} sx={{ color: PRIMARY_ORANGE }} />
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5, color: "#64748b" }}>
                      No reports generated yet. Select a report above and click Generate Report.
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => {
                    const badgeStyle = STATUS_BADGE_STYLES[record.status] || STATUS_BADGE_STYLES.Waiting;
                    const isDownloading = downloadingId === record._id;
                    return (
                      <TableRow
                        key={record._id}
                        hover
                        sx={{ "&:last-child td": { borderBottom: 0 } }}
                      >
                        <TableCell sx={{ py: 1.75, fontSize: 12, color: "#1e293b" }}>
                          {record.reportLabel}
                        </TableCell>
                        <TableCell sx={{ py: 1.75, fontSize: 12, color: "#475569" }}>
                          {formatRequestedDate(record.createdAt)}
                        </TableCell>
                        <TableCell sx={{ py: 1.75, fontSize: 12, color: "#334155" }}>
                          {record.requestedByName || "ADMIN"}
                        </TableCell>
                        <TableCell sx={{ py: 1.75 }}>
                          <Tooltip
                            title={
                              record.status === "Failed" && record.errorMessage
                                ? record.errorMessage
                                : ""
                            }
                          >
                            <Box
                              component="span"
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.5,
                                px: 1,
                                py: 0.25,
                                borderRadius: "2px",
                                fontSize: 11.5,
                                fontWeight: 500,
                                ...badgeStyle,
                              }}
                            >
                              {record.status === "Processing" && (
                                <CircularProgress size={10} color="inherit" />
                              )}
                              {record.status}
                            </Box>
                          </Tooltip>
                        </TableCell>
                        <TableCell sx={{ py: 1.75, fontSize: 12, color: "#334155" }}>
                          {record.status === "Ready" ? record.rowsCount : "-"}
                        </TableCell>
                        <TableCell sx={{ py: 1.75 }}>
                          {record.status === "Ready" ? (
                            <Button
                              variant="contained"
                              size="small"
                              disableElevation
                              disabled={isDownloading}
                              startIcon={
                                isDownloading ? (
                                  <CircularProgress size={14} color="inherit" />
                                ) : (
                                  <DownloadOutlined sx={{ fontSize: 15 }} />
                                )
                              }
                              onClick={() =>
                                dispatch(
                                  downloadReportCsv({
                                    id: record._id,
                                    fileName: record.fileName,
                                  })
                                )
                              }
                              sx={{
                                bgcolor: PRIMARY_ORANGE,
                                "&:hover": { bgcolor: PRIMARY_ORANGE_HOVER },
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: 12,
                                borderRadius: "2px",
                                px: 1.5,
                                py: 0.4,
                              }}
                            >
                              CSV
                            </Button>
                          ) : (
                            <Typography fontSize={12} color="#94a3b8">
                              {record.status === "Failed" ? "Unavailable" : "Pending..."}
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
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
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearReportDownloadNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => dispatch(clearReportDownloadNotice())}
          severity={error ? "error" : "success"}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}