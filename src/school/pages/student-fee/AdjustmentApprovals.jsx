import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert, Autocomplete, Avatar, Box, Button, Card, Checkbox, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment,
  MenuItem, Snackbar, Stack, Switch, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  AccessTime, CancelOutlined, CheckCircleOutline, Close, KeyboardArrowDown,
  Refresh, Save, Search, VerifiedUserOutlined,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  approveFeeAdjustmentThunk,
  clearStudentFeeNotice,
  fetchAdjustmentApprovalDashboardThunk,
  fetchStudentFeeOptions,
  rejectFeeAdjustmentThunk,
  saveAdjustmentApprovalSettingsThunk,
} from "../../../state/studentFeeSlice";

const ROLE_COLORS = {
  "School Admin": { bg: "#f3e8ff", color: "#7e22ce", border: "#d8b4fe" },
  "Vice Admin": { bg: "#e0e7ff", color: "#4338ca", border: "#c7d2fe" },
  Accountant: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
  Receptionist: { bg: "#fef3c7", color: "#b45309", border: "#fcd34d" },
  Teacher: { bg: "#e0f2fe", color: "#0369a1", border: "#bae6fd" },
};

const STATUS_TABS = [
  { key: "Pending", label: "Pending", color: "#f59e0b" },
  { key: "Approved", label: "Approved", color: "#10b981" },
  { key: "Rejected", label: "Rejected", color: "#ef4444" },
  { key: "All", label: "All", color: "#6366f1" },
];

const inr = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const fmtDate = (d) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "-";
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${dt.getFullYear()}`;
};

const compactInputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "6px",
    fontSize: "11px",
    bgcolor: "#fff",
    "& fieldset": { borderColor: "#cbd5e1" },
    "&:hover fieldset": { borderColor: "#3b82f6" },
    "&.Mui-focused fieldset": { borderColor: "#2563eb", borderWidth: "1.5px" },
  },
};

export default function AdjustmentApprovals() {
  const dispatch = useDispatch();
  const {
    options,
    adjustmentApprovalData,
    adjustmentApprovalLoading,
    adjustmentApprovalSaving,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const sessionOptions = useMemo(() => options?.sessions || [], [options]);

  const [session, setSession] = useState("");
  const [statusTab, setStatusTab] = useState("Pending");
  const [search, setSearch] = useState("");

  // Settings form state
  const [requireApproval, setRequireApproval] = useState(false);
  const [selectedApprovers, setSelectedApprovers] = useState([]);

  // Approve / Reject review modal
  const [reviewAction, setReviewAction] = useState(null);
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    if (!options) dispatch(fetchStudentFeeOptions());
  }, [dispatch, options]);

  const loadDashboard = useCallback(
    (tab = statusTab, sess = session) => {
      dispatch(fetchAdjustmentApprovalDashboardThunk({ status: tab, session: sess }));
    },
    [dispatch, statusTab, session]
  );

  useEffect(() => {
    loadDashboard(statusTab, session);
  }, [statusTab, session, loadDashboard]);

  // Sync settings form when server data arrives
  useEffect(() => {
    if (adjustmentApprovalData?.settings) {
      setRequireApproval(Boolean(adjustmentApprovalData.settings.requireApproval));
      setSelectedApprovers(adjustmentApprovalData.settings.approvers || []);
    }
  }, [adjustmentApprovalData?.settings]);

  const approverCandidates = useMemo(
    () => adjustmentApprovalData?.approverCandidates || [],
    [adjustmentApprovalData]
  );
  const counts = adjustmentApprovalData?.counts || {
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
    pendingAmount: 0,
  };

  const visibleAdjustments = useMemo(() => {
    const list = adjustmentApprovalData?.adjustments || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((a) =>
      [a.studentName, a.admissionNo, a.grade, a.feeType, a.feeTerm, a.reason, a.requestedBy]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [adjustmentApprovalData, search]);

  const handleSaveSettings = async () => {
    await dispatch(
      saveAdjustmentApprovalSettingsThunk({
        requireApproval,
        approvers: selectedApprovers,
      })
    );
  };

  const handleOpenReview = (record, type) => {
    setReviewAction({ record, type });
    setReviewNote("");
  };

  const handleConfirmReview = async () => {
    if (!reviewAction?.record?._id) return;
    const { record, type } = reviewAction;
    const thunk = type === "approve" ? approveFeeAdjustmentThunk : rejectFeeAdjustmentThunk;
    const res = await dispatch(thunk({ id: record._id, reviewNote }));
    if (!res.error) {
      setReviewAction(null);
      setReviewNote("");
      loadDashboard(statusTab, session);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100%",
        pb: 3,
        background:
          "radial-gradient(circle at 8% 5%, rgba(59,130,246,0.08), transparent 36%), radial-gradient(circle at 92% 8%, rgba(168,85,247,0.08), transparent 35%), radial-gradient(circle at 50% 95%, rgba(16,185,129,0.07), transparent 40%), #f6f8fc",
      }}
    >
      {/* Top Rainbow Accent Bar */}
      <Box
        sx={{
          height: 4,
          borderRadius: "6px 6px 0 0",
          background: "linear-gradient(90deg, #2563eb, #06b6d4, #10b981, #f59e0b, #ec4899)",
          mb: 1.4,
        }}
      />

      {/* Compact Top Summary & Session Bar */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip
            size="small"
            icon={<VerifiedUserOutlined sx={{ fontSize: "14px !important", color: "#fff !important" }} />}
            label="FEE ADJUSTMENT APPROVAL"
            sx={{
              height: 24,
              fontSize: "10.8px",
              fontWeight: 800,
              letterSpacing: "0.03em",
              color: "#fff",
              background: "linear-gradient(135deg, #2563eb, #06b6d4)",
              borderRadius: "6px",
            }}
          />
          <Chip
            size="small"
            label={`Pending: ${counts.pending}`}
            sx={{ height: 22, fontSize: "10.3px", fontWeight: 700, bgcolor: "#fef3c7", color: "#b45309", border: "1px solid #fcd34d" }}
          />
          <Chip
            size="small"
            label={`Pending Amt: ${inr(counts.pendingAmount)}`}
            sx={{ height: 22, fontSize: "10.3px", fontWeight: 700, bgcolor: "#fff1f2", color: "#be123c", border: "1px solid #fecdd3" }}
          />
          <Chip
            size="small"
            label={`Approved: ${counts.approved}`}
            sx={{ height: 22, fontSize: "10.3px", fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d", border: "1px solid #86efac" }}
          />
          <Chip
            size="small"
            label={`Rejected: ${counts.rejected}`}
            sx={{ height: 22, fontSize: "10.3px", fontWeight: 700, bgcolor: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1" }}
          />
        </Stack>

        <TextField
          select
          size="small"
          value={session}
          onChange={(e) => setSession(e.target.value)}
          SelectProps={{
            displayEmpty: true,
            IconComponent: KeyboardArrowDown,
            renderValue: (val) => val || "All Sessions",
          }}
          sx={{
            minWidth: 138,
            ...compactInputSx,
            "& .MuiOutlinedInput-root": {
              ...compactInputSx["& .MuiOutlinedInput-root"],
              height: 30,
              "& .MuiSelect-select": { py: "4px", px: "10px", fontSize: "11px" },
            },
          }}
        >
          <MenuItem value="" sx={{ fontSize: "11px" }}>All Sessions</MenuItem>
          {sessionOptions.map((s) => (
            <MenuItem key={s.value} value={s.value} sx={{ fontSize: "11px" }}>
              {s.label} {s.isCurrent ? "★" : ""}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {/* ═══ CARD 1: FEE ADJUSTMENT APPROVAL SETTINGS ═══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "8px",
          border: "1px solid #dbeafe",
          overflow: "hidden",
          mb: 2,
          boxShadow: "0 4px 18px rgba(37,99,235,0.07)",
        }}
      >
        <Box
          sx={{
            px: 1.8,
            py: 1.05,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #2563eb 0%, #3b82f6 52%, #06b6d4 100%)",
            color: "#fff",
          }}
        >
          <Stack direction="row" spacing={0.9} alignItems="center">
            <VerifiedUserOutlined sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800, letterSpacing: "0.02em" }}>
              Fee Adjustment Approval Settings
            </Typography>
          </Stack>
          <Chip
            size="small"
            label={requireApproval ? "APPROVAL REQUIRED: ON" : "IMMEDIATE APPLY: OFF"}
            sx={{
              height: 20,
              fontSize: "9.8px",
              fontWeight: 800,
              bgcolor: requireApproval ? "#fef3c7" : "rgba(255,255,255,0.22)",
              color: requireApproval ? "#92400e" : "#fff",
            }}
          />
        </Box>

        <Box sx={{ p: 2, bgcolor: "#fff" }}>
          <Stack spacing={1.8}>
            {/* Toggle row */}
            <Stack direction="row" spacing={1.2} alignItems="flex-start">
              <Switch
                size="small"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                sx={{
                  mt: 0.2,
                  "& .MuiSwitch-switchBase.Mui-checked": { color: "#2563eb" },
                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#3b82f6" },
                }}
              />
              <Box>
                <Typography sx={{ fontSize: "11.8px", fontWeight: 800, color: "#0f172a" }}>
                  Require approval before a fee adjustment is applied
                </Typography>
                <Typography sx={{ fontSize: "10.6px", color: "#64748b", mt: 0.2 }}>
                  When ON, every fee adjustment is held as &quot;pending&quot; and only hits the ledger after an approver approves it. When OFF, adjustments apply immediately (current behaviour).
                </Typography>
              </Box>
            </Stack>

            {/* Who can approve selector */}
            <Box sx={{ maxWidth: 460 }}>
              <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#334155", mb: 0.6 }}>
                Who can approve
              </Typography>
              <Autocomplete
                multiple
                size="small"
                disableCloseOnSelect
                disabled={!requireApproval}
                options={approverCandidates}
                value={selectedApprovers}
                onChange={(_, val) => setSelectedApprovers(val)}
                getOptionLabel={(opt) => `${opt.name} (${opt.role})`}
                isOptionEqualToValue={(a, b) => String(a.id) === String(b.id)}
                renderOption={(props, opt, { selected }) => {
                  const rc = ROLE_COLORS[opt.role] || { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" };
                  return (
                    <li {...props} key={opt.id} style={{ fontSize: "11px", padding: "4px 8px" }}>
                      <Checkbox size="small" checked={selected} sx={{ p: 0.3, mr: 0.7 }} />
                      <Avatar sx={{ width: 22, height: 22, fontSize: "10px", fontWeight: 700, mr: 0.8, bgcolor: rc.color }}>
                        {(opt.name || "U")[0]?.toUpperCase()}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#0f172a", lineHeight: 1.2 }}>
                          {opt.name}
                        </Typography>
                        {opt.email && (
                          <Typography sx={{ fontSize: "9.8px", color: "#64748b" }}>{opt.email}</Typography>
                        )}
                      </Box>
                      <Chip
                        size="small"
                        label={opt.role}
                        sx={{ height: 18, fontSize: "9.5px", fontWeight: 700, bgcolor: rc.bg, color: rc.color, border: `1px solid ${rc.border}` }}
                      />
                    </li>
                  );
                }}
                renderTags={(value, getTagProps) =>
                  value.map((opt, idx) => {
                    const rc = ROLE_COLORS[opt.role] || { bg: "#eef2ff", color: "#4338ca", border: "#c7d2fe" };
                    return (
                      <Chip
                        {...getTagProps({ index: idx })}
                        key={opt.id}
                        size="small"
                        label={`${opt.name} · ${opt.role}`}
                        sx={{
                          height: 21,
                          fontSize: "10px",
                          fontWeight: 700,
                          bgcolor: rc.bg,
                          color: rc.color,
                          border: `1px solid ${rc.border}`,
                        }}
                      />
                    );
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={
                      selectedApprovers.length === 0 ? "Search and select approver(s)" : ""
                    }
                    sx={{
                      ...compactInputSx,
                      "& .MuiOutlinedInput-root": {
                        ...compactInputSx["& .MuiOutlinedInput-root"],
                        bgcolor: requireApproval ? "#fff" : "#f1f5f9",
                        py: "3px",
                      },
                    }}
                  />
                )}
              />
            </Box>

            <Box>
              <Button
                size="small"
                variant="contained"
                disabled={adjustmentApprovalSaving}
                startIcon={adjustmentApprovalSaving ? <CircularProgress size={12} color="inherit" /> : <Save sx={{ fontSize: 14 }} />}
                onClick={handleSaveSettings}
                sx={{
                  height: 30,
                  px: 1.8,
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  background: "linear-gradient(135deg, #2563eb, #3b82f6)",
                  boxShadow: "0 3px 10px rgba(37,99,235,0.28)",
                  "&:hover": { background: "linear-gradient(135deg, #1d4ed8, #2563eb)" },
                }}
              >
                Save Settings
              </Button>
            </Box>
          </Stack>
        </Box>
      </Card>

      {/* ═══ CARD 2: PENDING FEE ADJUSTMENTS TABLE ═══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "8px",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          boxShadow: "0 4px 18px rgba(15,23,42,0.06)",
        }}
      >
        <Box
          sx={{
            px: 1.8,
            py: 0.95,
            display: "flex",
            flexWrap: "wrap",
            gap: 1,
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #334155 0%, #3b4a68 55%, #4f46e5 100%)",
            color: "#fff",
          }}
        >
          <Stack direction="row" spacing={0.9} alignItems="center">
            <AccessTime sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: "12.5px", fontWeight: 800, letterSpacing: "0.02em" }}>
              {statusTab === "Pending" ? "Pending Fee Adjustments" : `${statusTab} Fee Adjustments`}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap>
            {/* Status Filter Pills */}
            <Stack direction="row" spacing={0.4} sx={{ bgcolor: "rgba(255,255,255,0.12)", p: 0.3, borderRadius: "5px" }}>
              {STATUS_TABS.map((t) => {
                const active = statusTab === t.key;
                const badgeCount =
                  t.key === "Pending"
                    ? counts.pending
                    : t.key === "Approved"
                      ? counts.approved
                      : t.key === "Rejected"
                        ? counts.rejected
                        : counts.total;
                return (
                  <Button
                    key={t.key}
                    size="small"
                    onClick={() => setStatusTab(t.key)}
                    sx={{
                      minWidth: 0,
                      minHeight: 22,
                      px: 0.9,
                      py: 0.15,
                      fontSize: "10.2px",
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: "4px",
                      bgcolor: active ? "#fff" : "transparent",
                      color: active ? "#1e293b" : "rgba(255,255,255,0.88)",
                      "&:hover": { bgcolor: active ? "#fff" : "rgba(255,255,255,0.16)" },
                    }}
                  >
                    {t.label} ({badgeCount})
                  </Button>
                );
              })}
            </Stack>

            <TextField
              size="small"
              placeholder="Search student / reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: 13, color: "#64748b" }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: 175,
                "& .MuiOutlinedInput-root": {
                  height: 26,
                  borderRadius: "5px",
                  fontSize: "10.5px",
                  bgcolor: "rgba(255,255,255,0.95)",
                  "& input": { py: "3px", fontSize: "10.5px" },
                },
              }}
            />

            <Button
              size="small"
              variant="outlined"
              disabled={adjustmentApprovalLoading}
              startIcon={adjustmentApprovalLoading ? <CircularProgress size={11} color="inherit" /> : <Refresh sx={{ fontSize: 13 }} />}
              onClick={() => loadDashboard(statusTab, session)}
              sx={{
                height: 26,
                px: 1.1,
                fontSize: "10.5px",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "5px",
                color: "#fff",
                borderColor: "rgba(255,255,255,0.4)",
                bgcolor: "rgba(255,255,255,0.12)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.22)", borderColor: "#fff" },
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Box>

        <TableContainer sx={{ bgcolor: "#fff" }}>
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  "& th": {
                    fontSize: "10.8px",
                    fontWeight: 700,
                    bgcolor: "#f8fafc",
                    color: "#334155",
                    py: 0.9,
                    borderBottom: "1px solid #e2e8f0",
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableCell>Student</TableCell>
                <TableCell>Grade</TableCell>
                <TableCell>Fee Type</TableCell>
                <TableCell align="right">Actual Fee</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Requested By</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {adjustmentApprovalLoading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={22} />
                  </TableCell>
                </TableRow>
              ) : visibleAdjustments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4.5 }}>
                    <Typography sx={{ fontSize: "11.2px", color: "#94a3b8", fontWeight: 500 }}>
                      {statusTab === "Pending"
                        ? "No pending fee adjustments"
                        : `No ${statusTab.toLowerCase()} fee adjustments found`}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visibleAdjustments.map((row, idx) => (
                  <TableRow
                    key={row._id}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 1 ? "#fafbff" : "#fff",
                      "& td": { fontSize: "10.8px", py: 0.75, borderBottom: "1px solid #f1f5f9" },
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#1e293b" }}>
                        {row.studentName || "-"}
                      </Typography>
                      <Typography sx={{ fontSize: "9.8px", color: "#64748b" }}>
                        {row.admissionNo ? `Adm: ${row.admissionNo}` : ""}
                        {row.session ? ` · ${row.session}` : ""}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={row.grade || row.className || "-"}
                        sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#f3e8ff", color: "#7e22ce" }}
                      />
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Chip
                          size="small"
                          label={row.feeType || "General"}
                          sx={{ height: 19, fontSize: "10px", fontWeight: 700, bgcolor: "#e0f2fe", color: "#0369a1" }}
                        />
                        {row.feeTerm && row.feeTerm !== "-" && (
                          <Chip
                            size="small"
                            label={row.feeTerm}
                            sx={{ height: 19, fontSize: "9.8px", fontWeight: 700, bgcolor: "#eef2ff", color: "#4338ca" }}
                          />
                        )}
                      </Stack>
                      {row.reason && (
                        <Typography sx={{ fontSize: "9.8px", color: "#64748b", mt: 0.3 }}>
                          {row.reason}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell align="right" sx={{ fontWeight: 700, color: "#334155" }}>
                      {inr(row.actualFee)}
                    </TableCell>

                    <TableCell align="right">
                      <Chip
                        size="small"
                        label={`${row.adjustmentType === "Debit" ? "+" : "-"}${inr(row.amount)}`}
                        sx={{
                          height: 20,
                          fontSize: "10.3px",
                          fontWeight: 800,
                          bgcolor: row.adjustmentType === "Debit" ? "#fee2e2" : "#dcfce7",
                          color: row.adjustmentType === "Debit" ? "#b91c1c" : "#15803d",
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ fontWeight: 600, color: "#475569" }}>
                      {row.requestedBy || "Admin"}
                    </TableCell>

                    <TableCell sx={{ color: "#64748b", whiteSpace: "nowrap" }}>
                      {fmtDate(row.createdAt)}
                    </TableCell>

                    <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                      {row.status === "Pending" ? (
                        <Stack direction="row" spacing={0.6} justifyContent="center">
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<CheckCircleOutline sx={{ fontSize: "12px !important" }} />}
                            onClick={() => handleOpenReview(row, "approve")}
                            sx={{
                              minWidth: 0,
                              px: 1,
                              py: 0.2,
                              fontSize: "10.2px",
                              fontWeight: 700,
                              textTransform: "none",
                              borderRadius: "5px",
                              bgcolor: "#10b981",
                              boxShadow: "none",
                              "&:hover": { bgcolor: "#059669" },
                              "& .MuiButton-startIcon": { mr: 0.35 },
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<CancelOutlined sx={{ fontSize: "12px !important" }} />}
                            onClick={() => handleOpenReview(row, "reject")}
                            sx={{
                              minWidth: 0,
                              px: 1,
                              py: 0.2,
                              fontSize: "10.2px",
                              fontWeight: 700,
                              textTransform: "none",
                              borderRadius: "5px",
                              bgcolor: "#fff1f2",
                              "& .MuiButton-startIcon": { mr: 0.35 },
                            }}
                          >
                            Reject
                          </Button>
                        </Stack>
                      ) : (
                        <Tooltip title={row.reviewNote || `Reviewed by ${row.approvedBy || "Admin"}`}>
                          <Chip
                            size="small"
                            label={`${row.status}${row.approvedBy ? ` · ${row.approvedBy}` : ""}`}
                            sx={{
                              height: 20,
                              fontSize: "9.8px",
                              fontWeight: 700,
                              bgcolor: row.status === "Approved" ? "#dcfce7" : "#fee2e2",
                              color: row.status === "Approved" ? "#15803d" : "#b91c1c",
                            }}
                          />
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* ═══ APPROVE / REJECT REVIEW MODAL ═══ */}
      <Dialog
        open={Boolean(reviewAction)}
        onClose={() => setReviewAction(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "8px", overflow: "hidden" } }}
      >
        <Box
          sx={{
            height: 4,
            bgcolor: reviewAction?.type === "approve" ? "#10b981" : "#ef4444",
          }}
        />
        <DialogTitle
          sx={{
            py: 1.1,
            px: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Typography sx={{ fontSize: "12.5px", fontWeight: 800 }}>
            {reviewAction?.type === "approve" ? "Approve Fee Adjustment" : "Reject Fee Adjustment"}
          </Typography>
          <IconButton size="small" onClick={() => setReviewAction(null)}>
            <Close sx={{ fontSize: 16 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2 }}>
          {reviewAction?.record && (
            <Stack spacing={1.2}>
              <Box sx={{ p: 1.2, borderRadius: "6px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "11px" }}>
                <div><b>Student:</b> {reviewAction.record.studentName} ({reviewAction.record.grade})</div>
                <div><b>Fee Type / Term:</b> {reviewAction.record.feeType} ({reviewAction.record.feeTerm})</div>
                <div><b>Actual Fee:</b> {inr(reviewAction.record.actualFee)}</div>
                <div>
                  <b>Adjustment:</b>{" "}
                  <b style={{ color: reviewAction.record.adjustmentType === "Debit" ? "#dc2626" : "#059669" }}>
                    {reviewAction.record.adjustmentType === "Debit" ? "+" : "-"}
                    {inr(reviewAction.record.amount)} ({reviewAction.record.adjustmentType})
                  </b>
                </div>
                <div><b>Reason:</b> {reviewAction.record.reason || "-"}</div>
              </Box>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Review Note (Optional)"
                placeholder={
                  reviewAction.type === "approve"
                    ? "e.g. Approved as per principal concession"
                    : "e.g. Reason for rejection"
                }
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                sx={compactInputSx}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.1, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setReviewAction(null)} sx={{ fontSize: "11px", textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disabled={adjustmentApprovalSaving}
            onClick={handleConfirmReview}
            sx={{
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "none",
              bgcolor: reviewAction?.type === "approve" ? "#10b981" : "#ef4444",
              "&:hover": { bgcolor: reviewAction?.type === "approve" ? "#059669" : "#dc2626" },
            }}
          >
            {adjustmentApprovalSaving
              ? "Processing..."
              : reviewAction?.type === "approve"
                ? "Confirm Approve & Apply"
                : "Confirm Reject"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={3800}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          variant="filled"
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: "11.5px", borderRadius: "6px" }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
