import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  Paper,
  Popover,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import LoginIcon from "@mui/icons-material/Login";
import LogoutIcon from "@mui/icons-material/Logout";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import BadgeIcon from "@mui/icons-material/Badge";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import InboxIcon from "@mui/icons-material/Inbox";
import {
  fetchGatePasses,
  createGatePass,
  gatePassAction,
  deleteGatePass,
  clearMessages,
  selectGatePassState,
} from "../../../state/activityGatePassSlice";

import { ThemeProvider } from "@mui/material/styles";
import { activityTheme } from "./activityUi";
const PERIOD_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "thisWeek", label: "This Week" },
  { key: "thisMonth", label: "This Month" },
];

const PERSON_TYPE_STYLE = {
  Staff: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd" },
  Student: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Other: { bg: "#f3e8ff", color: "#7e22ce", border: "#d8b4fe" },
};

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const fmtTime = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  return dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const combineTodayTime = (timeStr) => {
  if (!timeStr) return undefined;
  const [hh, mm] = String(timeStr).split(":").map(Number);
  const dt = new Date();
  dt.setHours(hh || 0, mm || 0, 0, 0);
  return dt.toISOString();
};

const timeOfDayLabel = () => {
  const now = new Date();
  const h = now.getHours();
  const slot = h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
  const day = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  return `${slot} • ${day}`;
};

function GatePass() {
  const dispatch = useDispatch();
  const { gatePasses = [], stats, loading, submitLoading, error, successMsg } =
    useSelector(selectGatePassState);

  const personTypes = Array.isArray(stats?.personTypes) ? stats.personTypes : [];
  const staffList = Array.isArray(stats?.staffList) ? stats.staffList : [];
  const studentList = Array.isArray(stats?.studentList) ? stats.studentList : [];
  const schoolName = stats?.schoolName || "";

  // List filters
  const [period, setPeriod] = useState("today");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [personTypeFilter, setPersonTypeFilter] = useState("all");
  const [returnFilter, setReturnFilter] = useState("all"); // "all" | "Still Out" | "Returned"
  const [search, setSearch] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState("issue"); // "issue" | "return"
  const [issuePersonType, setIssuePersonType] = useState("Staff");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [otherName, setOtherName] = useState("");
  const [otherPhone, setOtherPhone] = useState("");
  const [reason, setReason] = useState("");
  const [destination, setDestination] = useState("");
  const [expectedReturn, setExpectedReturn] = useState("");

  // Mark Return tab state
  const [returnPersonType, setReturnPersonType] = useState("Staff");
  const [returnSelectedStaff, setReturnSelectedStaff] = useState(null);
  const [returnSelectedStudent, setReturnSelectedStudent] = useState(null);

  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  const load = useCallback(() => {
    dispatch(
      fetchGatePasses({
        period: from || to ? "all" : period,
        from,
        to,
        personType: personTypeFilter,
        status: returnFilter,
        search,
        limit: 1000,
      })
    );
  }, [dispatch, period, from, to, personTypeFilter, returnFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (successMsg) {
      setToast({ open: true, severity: "success", text: successMsg });
      dispatch(clearMessages());
      load();
    }
  }, [successMsg, dispatch, load]);

  useEffect(() => {
    if (error) {
      setToast({ open: true, severity: "error", text: error });
      dispatch(clearMessages());
    }
  }, [error, dispatch]);

  const resetModal = () => {
    setSelectedStaff(null);
    setSelectedStudent(null);
    setOtherName("");
    setOtherPhone("");
    setReason("");
    setDestination("");
    setExpectedReturn("");
    setReturnSelectedStaff(null);
    setReturnSelectedStudent(null);
  };

  const openNewGatePass = () => {
    resetModal();
    setModalTab("issue");
    setIssuePersonType(personTypes[0] || "Staff");
    setModalOpen(true);
  };

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    let personId = "";
    let personName = "";
    let phone = "";
    let studentName = "";
    let className = "";
    let section = "";
    let rollNo = "";

    if (issuePersonType === "Staff") {
      if (!selectedStaff) {
        setToast({ open: true, severity: "warning", text: "Please select a staff member" });
        return;
      }
      personId = selectedStaff._id;
      personName = selectedStaff.name;
      phone = selectedStaff.phone || "";
    } else if (issuePersonType === "Student") {
      if (!selectedStudent) {
        setToast({ open: true, severity: "warning", text: "Please select a student" });
        return;
      }
      personId = selectedStudent._id;
      personName = selectedStudent.name;
      studentName = selectedStudent.name;
      className = selectedStudent.className || "";
      section = selectedStudent.section || "";
      rollNo = selectedStudent.rollNo || "";
      phone = selectedStudent.phone || "";
    } else {
      if (!otherName.trim()) {
        setToast({ open: true, severity: "warning", text: "Please enter Name" });
        return;
      }
      personName = otherName.trim();
      phone = otherPhone.trim();
    }

    if (!reason.trim()) {
      setToast({ open: true, severity: "warning", text: "Reason / Work is required" });
      return;
    }

    const res = await dispatch(
      createGatePass({
        personType: issuePersonType,
        personId,
        personName,
        phone,
        studentName,
        className,
        section,
        rollNo,
        reason: reason.trim(),
        destination: destination.trim(),
        expectedReturn: expectedReturn ? combineTodayTime(expectedReturn) : null,
        status: "Issued",
      })
    );

    if (!res.error) {
      setModalOpen(false);
      resetModal();
    }
  };

  const openPassForReturn = useMemo(() => {
    const target = returnPersonType === "Staff" ? returnSelectedStaff : returnSelectedStudent;
    if (!target) return null;
    return gatePasses.find(
      (g) =>
        g.status !== "Returned" &&
        g.status !== "Cancelled" &&
        g.personType === returnPersonType &&
        (g.personId === target._id || g.personName.toLowerCase() === target.name.toLowerCase())
    );
  }, [gatePasses, returnPersonType, returnSelectedStaff, returnSelectedStudent]);

  const handleMarkReturn = async (passId) => {
    if (!passId) return;
    const res = await dispatch(
      gatePassAction({
        id: passId,
        action: "return",
        data: { returnTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
      })
    );
    if (!res.error) {
      setModalOpen(false);
      resetModal();
    }
  };

  const isReturnTab = modalTab === "return";

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 3 },
        minHeight: "100%",
        background: "linear-gradient(135deg, #f8fafc 0%, #eff6ff 50%, #ecfeff 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: "4px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
          background: "#ffffff",
        }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 1.75,
            background: "linear-gradient(90deg, #f97316 0%, #ec4899 55%, #f59e0b 100%)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "#ffffff" }}>
            <LogoutIcon />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: 0.3 }}>
              Gate Pass / Outing Register
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openNewGatePass}
            sx={{
              borderRadius: "4px",
              px: 2,
              textTransform: "none",
              fontWeight: 700,
              background: "#ffffff",
              color: "#ea580c",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
              "&:hover": { background: "#fff7ed", boxShadow: "0 4px 12px rgba(0,0,0,0.18)" },
            }}
          >
            New Gate Pass
          </Button>
        </Box>

        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {/* Filter Pills */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mb: 2.25,
            }}
          >
            {PERIOD_OPTIONS.map((p) => {
              const active = !from && !to && period === p.key;
              return (
                <Chip
                  key={p.key}
                  label={p.label}
                  clickable
                  onClick={() => {
                    setFrom("");
                    setTo("");
                    setPeriod(p.key);
                  }}
                  sx={{
                    fontWeight: 700,
                    borderRadius: "4px",
                    bgcolor: active ? "#f97316" : "#f8fafc",
                    color: active ? "#ffffff" : "#475569",
                    border: `1px solid ${active ? "#f97316" : "#cbd5e1"}`,
                  }}
                />
              );
            })}

            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 1,
                px: 1.25,
                py: 0.35,
                borderRadius: "4px",
                border: "1px solid #cbd5e1",
                bgcolor: "#f8fafc",
              }}
            >
              <TextField
                type="date"
                size="small"
                variant="standard"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{ width: 125 }}
              />
              <Typography sx={{ color: "#94a3b8", fontWeight: 700 }}>~</Typography>
              <TextField
                type="date"
                size="small"
                variant="standard"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{ width: 125 }}
              />
            </Box>

            <Chip
              label="All"
              clickable
              onClick={() => setPersonTypeFilter("all")}
              sx={{
                fontWeight: 700,
                borderRadius: "4px",
                bgcolor: personTypeFilter === "all" ? "#f97316" : "#f8fafc",
                color: personTypeFilter === "all" ? "#ffffff" : "#475569",
                border: `1px solid ${personTypeFilter === "all" ? "#f97316" : "#cbd5e1"}`,
              }}
            />
            {personTypes.map((pt) => {
              const active = personTypeFilter === pt;
              return (
                <Chip
                  key={pt}
                  label={pt}
                  clickable
                  onClick={() => setPersonTypeFilter(pt)}
                  sx={{
                    fontWeight: 700,
                    borderRadius: "4px",
                    bgcolor: active ? "#ec4899" : "#f8fafc",
                    color: active ? "#ffffff" : "#475569",
                    border: `1px solid ${active ? "#ec4899" : "#cbd5e1"}`,
                  }}
                />
              );
            })}

            {[
              { key: "all", label: "Any" },
              { key: "Still Out", label: "Still Out" },
              { key: "Returned", label: "Returned" },
            ].map((st) => {
              const active = returnFilter === st.key;
              return (
                <Chip
                  key={st.key}
                  label={st.label}
                  clickable
                  onClick={() => setReturnFilter(st.key)}
                  sx={{
                    fontWeight: 700,
                    borderRadius: "4px",
                    bgcolor: active ? "#0d9488" : "#f8fafc",
                    color: active ? "#ffffff" : "#475569",
                    border: `1px solid ${active ? "#0d9488" : "#cbd5e1"}`,
                  }}
                />
              );
            })}
          </Box>

          {/* Table */}
          <TableContainer
            sx={{
              borderRadius: "4px",
              border: "1px solid #e2e8f0",
              overflowX: "auto",
            }}
          >
            <Table size="small" sx={{ minWidth: 860 }}>
              <TableHead>
                <TableRow
                  sx={{
                    background: "linear-gradient(90deg, #ea580c, #db2777, #f59e0b)",
                    "& th": {
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      py: 1.35,
                      borderBottom: "none",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>#</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75 }}>
                      <span>Person</span>
                      <IconButton
                        size="small"
                        onClick={(e) => setSearchAnchor(e.currentTarget)}
                        sx={{ color: search ? "#fde047" : "#ffffff", p: 0.25 }}
                      >
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>Destination</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Out / Return</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {gatePasses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 7, color: "#94a3b8" }}>
                      <InboxIcon sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                      <Typography variant="body2" fontWeight={600} color="#94a3b8">
                        {loading ? "Loading gate passes..." : "No Data"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  gatePasses.map((row, idx) => {
                    const ptStyle = PERSON_TYPE_STYLE[row.personType] || PERSON_TYPE_STYLE.Other;
                    const isReturned = row.status === "Returned";
                    return (
                      <TableRow
                        key={row._id || idx}
                        hover
                        sx={{
                          bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                          "&:hover": { bgcolor: "#fff7ed" },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 700, color: "#64748b" }}>{idx + 1}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a" }}>
                            {row.personName}
                          </Typography>
                          {(row.className || row.phone) && (
                            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600 }}>
                              {[row.className && `${row.className}${row.section ? ` - ${row.section}` : ""}`, row.phone]
                                .filter(Boolean)
                                .join(" • ")}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.personType}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: ptStyle.bg,
                              color: ptStyle.color,
                              border: `1px solid ${ptStyle.border}`,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 220, color: "#334155" }}>{row.reason}</TableCell>
                        <TableCell sx={{ color: "#475569", fontWeight: 600 }}>{row.destination || "-"}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{fmtDate(row.outDate)}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          <Typography variant="caption" sx={{ display: "block", color: "#2563eb", fontWeight: 700 }}>
                            Out: {fmtTime(row.outDate)}
                          </Typography>
                          <Typography variant="caption" sx={{ display: "block", color: isReturned ? "#15803d" : "#94a3b8", fontWeight: 600 }}>
                            Return: {isReturned ? row.returnTime || fmtTime(row.returnDate) : row.expectedReturn ? `Exp ${fmtTime(row.expectedReturn)}` : "-"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={isReturned ? "Returned" : "Still Out"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              bgcolor: isReturned ? "#dcfce7" : "#fef3c7",
                              color: isReturned ? "#15803d" : "#b45309",
                              border: `1px solid ${isReturned ? "#86efac" : "#fcd34d"}`,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                            {!isReturned && (
                              <Tooltip title="Mark Return">
                                <IconButton
                                  size="small"
                                  onClick={() => handleMarkReturn(row._id)}
                                  sx={{ color: "#15803d", bgcolor: "#dcfce7" }}
                                >
                                  <LoginIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => dispatch(deleteGatePass(row._id))}
                                sx={{ color: "#e11d48", bgcolor: "#fff1f2" }}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Paper>

      {/* Gate Pass / Mark Return Modal */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "4px", overflow: "hidden" } }}>
        {/* Dynamic Header */}
        <Box
          sx={{
            px: 2.5,
            py: 2,
            background: isReturnTab
              ? "linear-gradient(135deg, #15803d 0%, #16a34a 100%)"
              : "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
              {isReturnTab ? "Mark Return" : "Gate Pass"}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9, letterSpacing: 0.4 }}>
              {schoolName || "SCHOOL"}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={timeOfDayLabel()}
              size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.18)", color: "#ffffff", fontWeight: 700, fontSize: "0.7rem" }}
            />
            <IconButton size="small" onClick={() => setModalOpen(false)} sx={{ color: "#ffffff" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Box>

        <DialogContent sx={{ p: 2.5 }}>
          {/* Top Switcher: Issue Pass | Mark Return */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 0.75,
              p: 0.5,
              mb: 2.25,
              borderRadius: "4px",
              bgcolor: "#f1f5f9",
            }}
          >
            <Button
              size="small"
              startIcon={<LogoutIcon fontSize="small" />}
              onClick={() => setModalTab("issue")}
              sx={{
                borderRadius: "3px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: modalTab === "issue" ? "#ffffff" : "transparent",
                color: modalTab === "issue" ? "#1d4ed8" : "#64748b",
                boxShadow: modalTab === "issue" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Issue Pass
            </Button>
            <Button
              size="small"
              startIcon={<LoginIcon fontSize="small" />}
              onClick={() => setModalTab("return")}
              sx={{
                borderRadius: "3px",
                textTransform: "none",
                fontWeight: 700,
                bgcolor: modalTab === "return" ? "#ffffff" : "transparent",
                color: modalTab === "return" ? "#15803d" : "#64748b",
                boxShadow: modalTab === "return" ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              Mark Return
            </Button>
          </Box>

          {modalTab === "issue" ? (
            <Box component="form" onSubmit={handleIssueSubmit}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.75 }}>
                PERSON TYPE
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${personTypes.length || 3}, 1fr)`,
                  gap: 0.75,
                  p: 0.5,
                  mb: 2,
                  borderRadius: "4px",
                  bgcolor: "#f1f5f9",
                }}
              >
                {personTypes.map((pt) => {
                  const active = issuePersonType === pt;
                  const icon =
                    pt === "Staff" ? <BadgeIcon fontSize="small" /> : pt === "Student" ? <MenuBookIcon fontSize="small" /> : <PersonOutlineIcon fontSize="small" />;
                  return (
                    <Button
                      key={pt}
                      size="small"
                      startIcon={icon}
                      onClick={() => setIssuePersonType(pt)}
                      sx={{
                        borderRadius: "3px",
                        textTransform: "none",
                        fontWeight: 700,
                        bgcolor: active ? "#ffffff" : "transparent",
                        color: active ? "#1d4ed8" : "#64748b",
                        boxShadow: active ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                      }}
                    >
                      {pt}
                    </Button>
                  );
                })}
              </Box>

              {issuePersonType === "Staff" && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                    STAFF MEMBER ({staffList.length})
                  </Typography>
                  <Autocomplete
                    size="small"
                    options={staffList}
                    value={selectedStaff}
                    onChange={(_, v) => setSelectedStaff(v)}
                    getOptionLabel={(o) => o?.name || ""}
                    renderInput={(params) => (
                      <TextField {...params} placeholder="Search staff member's name..." />
                    )}
                  />
                </Box>
              )}

              {issuePersonType === "Student" && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                    SEARCH STUDENT
                  </Typography>
                  <Autocomplete
                    size="small"
                    options={studentList}
                    value={selectedStudent}
                    onChange={(_, v) => setSelectedStudent(v)}
                    getOptionLabel={(o) =>
                      o ? `${o.name}${o.admissionNo ? ` (${o.admissionNo})` : ""}${o.className ? ` — ${o.className}` : ""}` : ""
                    }
                    renderInput={(params) => (
                      <TextField {...params} placeholder="Type a name to search student..." />
                    )}
                  />
                </Box>
              )}

              {issuePersonType === "Other" && (
                <>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                      NAME <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
                    </Typography>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Full name"
                      value={otherName}
                      onChange={(e) => setOtherName(e.target.value)}
                    />
                  </Box>
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                      PHONE NUMBER
                    </Typography>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Contact number"
                      value={otherPhone}
                      onChange={(e) => setOtherPhone(e.target.value)}
                    />
                  </Box>
                </>
              )}

              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                  REASON / WORK <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
                </Typography>
                <TextField
                  multiline
                  rows={2}
                  size="small"
                  fullWidth
                  placeholder="e.g. Bank work, medical, official errand"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Box>

              <Box sx={{ mb: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                  DESTINATION
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Where to"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </Box>

              <Box sx={{ p: 1.5, borderRadius: "4px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0", mb: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                  EXPECTED RETURN
                </Typography>
                <TextField
                  type="time"
                  size="small"
                  fullWidth
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                />
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                startIcon={<LogoutIcon />}
                disabled={submitLoading}
                sx={{
                  py: 1.15,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #f97316, #db2777)",
                }}
              >
                {submitLoading ? "Issuing..." : "Issue Gate Pass"}
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.75 }}>
                PERSON TYPE
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 0.75,
                  p: 0.5,
                  mb: 2,
                  borderRadius: "4px",
                  bgcolor: "#f1f5f9",
                }}
              >
                {["Staff", "Student"].map((pt) => {
                  const active = returnPersonType === pt;
                  return (
                    <Button
                      key={pt}
                      size="small"
                      startIcon={pt === "Staff" ? <BadgeIcon fontSize="small" /> : <MenuBookIcon fontSize="small" />}
                      onClick={() => setReturnPersonType(pt)}
                      sx={{
                        borderRadius: "3px",
                        textTransform: "none",
                        fontWeight: 700,
                        bgcolor: active ? "#ffffff" : "transparent",
                        color: active ? "#15803d" : "#64748b",
                        boxShadow: active ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                      }}
                    >
                      {pt}
                    </Button>
                  );
                })}
              </Box>

              {returnPersonType === "Staff" ? (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                    STAFF MEMBER ({staffList.length})
                  </Typography>
                  <Autocomplete
                    size="small"
                    options={staffList}
                    value={returnSelectedStaff}
                    onChange={(_, v) => setReturnSelectedStaff(v)}
                    getOptionLabel={(o) => o?.name || ""}
                    renderInput={(params) => (
                      <TextField {...params} placeholder="Search staff member's name..." />
                    )}
                  />
                </Box>
              ) : (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#64748b", display: "block", mb: 0.5 }}>
                    SEARCH STUDENT
                  </Typography>
                  <Autocomplete
                    size="small"
                    options={studentList}
                    value={returnSelectedStudent}
                    onChange={(_, v) => setReturnSelectedStudent(v)}
                    getOptionLabel={(o) =>
                      o ? `${o.name}${o.admissionNo ? ` (${o.admissionNo})` : ""}${o.className ? ` — ${o.className}` : ""}` : ""
                    }
                    renderInput={(params) => (
                      <TextField {...params} placeholder="Type a name to search student..." />
                    )}
                  />
                </Box>
              )}

              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  mb: 2,
                  borderRadius: "4px",
                  border: "1px dashed #cbd5e1",
                  textAlign: "center",
                  bgcolor: "#f8fafc",
                }}
              >
                {openPassForReturn ? (
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#0f172a" }}>
                      {openPassForReturn.personName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 0.5 }}>
                      Reason: {openPassForReturn.reason} • Out at {fmtTime(openPassForReturn.outDate)}
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: 600 }}>
                    {(returnPersonType === "Staff" ? returnSelectedStaff : returnSelectedStudent)
                      ? "No open gate pass found for this person"
                      : "Select a person to find their open gate pass"}
                  </Typography>
                )}
              </Paper>

              <Button
                fullWidth
                variant="contained"
                startIcon={<LoginIcon />}
                disabled={!openPassForReturn || submitLoading}
                onClick={() => handleMarkReturn(openPassForReturn?._id)}
                sx={{
                  py: 1.15,
                  borderRadius: "4px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: openPassForReturn ? "linear-gradient(135deg, #15803d, #16a34a)" : undefined,
                }}
              >
                Mark Return Now
              </Button>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Person Search Popover */}
      <Popover
        open={Boolean(searchAnchor)}
        anchorEl={searchAnchor}
        onClose={() => setSearchAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ p: 1.5, width: 240 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder="Search person..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Popover>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity} variant="filled" onClose={() => setToast((prev) => ({ ...prev, open: false }))}>
          {toast.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// Wrap page in the shared School Activity theme: small fonts, tight corners, colourful + smooth.
export default function GatePassPage(props) {
  return (
    <ThemeProvider theme={activityTheme}>
      <GatePass {...props} />
    </ThemeProvider>
  );
}
