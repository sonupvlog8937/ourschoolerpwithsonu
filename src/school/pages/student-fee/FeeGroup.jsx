import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Popover,
  Select,
  Skeleton,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Add,
  CalendarMonth,
  Clear,
  Close,
  DirectionsBus,
  Gavel,
  GroupWork,
  InboxOutlined,
  LibraryAdd,
  Refresh,
  Remove,
  Search,
  WarningAmber,
} from "@mui/icons-material";
import {
  assignFeeGroupLateFeeThunk,
  assignFeeGroupThunk,
  clearStudentFeeNotice,
  createMultiFeeGroupsThunk,
  createSingleFeeGroup,
  deleteSingleFeeGroup,
  fetchFeeGroupsList,
  fetchStudentFeeOptions,
  purgeFeeGroupAssignThunk,
  purgeFeeGroupTransportThunk,
  removeFeeGroupLateFeeThunk,
  toggleFeeGroupStatusThunk,
  updateSingleFeeGroup,
} from "../../../state/studentFeeSlice";
import FeeGroupFormView from "./FeeGroupFormView";

const PALETTE = [
  "#4f46e5",
  "#0d9488",
  "#ea580c",
  "#db2777",
  "#7c3aed",
  "#0284c7",
  "#16a34a",
  "#d97706",
];

const RADIUS = "6px";
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const GroupStatusSwitch = styled(Switch)(() => ({
  width: 36,
  height: 19,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 2,
    transitionDuration: "220ms",
    "&.Mui-checked": {
      transform: "translateX(17px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        backgroundColor: "#ea580c",
        backgroundImage: "linear-gradient(90deg, #f97316, #ea580c)",
        opacity: 1,
        border: 0,
      },
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 15,
    height: 15,
    boxShadow: "0 1px 3px rgba(15,23,42,0.25)",
  },
  "& .MuiSwitch-track": {
    borderRadius: 20,
    backgroundColor: "#cbd5e1",
    opacity: 1,
  },
}));

const actionBtnSx = (color) => ({
  minWidth: 0,
  height: 23,
  px: 0.85,
  py: 0,
  textTransform: "none",
  fontSize: 10.25,
  fontWeight: 700,
  borderRadius: "4px",
  color,
  bgcolor: tint(color, 8),
  border: `1px solid ${tint(color, 26)}`,
  whiteSpace: "nowrap",
  lineHeight: 1,
  transition: "all .15s ease",
  "&:hover": { bgcolor: tint(color, 16), borderColor: color },
  "&.Mui-disabled": { opacity: 0.45 },
});

const fmtNum = (n) => (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const formatLateBadge = (lf) => {
  if (!lf?.enabled || !lf?.amount) return "";
  if (lf.type === "Percentage") return `${lf.amount}%`;
  if (lf.type === "PerDay") return `₹${lf.amount}/day`;
  return `₹${lf.amount} Fixed`;
};

export default function FeeGroup() {
  const dispatch = useDispatch();
  const {
    options,
    optionsLoading,
    feeGroupsList,
    feeGroupCounts,
    feeGroupClassCounts,
    feeGroupMeta,
    feeGroupsLoading,
    feeGroupActionLoading,
    error,
    success,
  } = useSelector((state) => state.studentFee);

  const [view, setView] = useState("list"); // "list" | "single" | "multi" | "edit"
  const [editingGroup, setEditingGroup] = useState(null);
  const [session, setSession] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [groupSearchInput, setGroupSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusView, setStatusView] = useState("Active"); // "Active" | "Inactive"
  const [expandedIds, setExpandedIds] = useState({});
  const [togglingId, setTogglingId] = useState(null);
  const [sortBy, setSortBy] = useState("termOrder"); // "name" | "feeTerm" | "termOrder"
  const [sortDir, setSortDir] = useState("asc");
  const [colSearch, setColSearch] = useState({ name: "", term: "" });
  const [colSearchAnchor, setColSearchAnchor] = useState({ el: null, field: "" });

  // Action Modals
  const [confirmModal, setConfirmModal] = useState({ type: "", group: null });
  const [lateFeeGroup, setLateFeeGroup] = useState(null);
  const [lateFeeForm, setLateFeeForm] = useState({
    type: "Fixed",
    amount: "",
    graceDays: 0,
    maxCap: "",
    applyToUnpaid: true,
    remarks: "",
  });
  const [lateFeeError, setLateFeeError] = useState("");

  // Load dynamic DB options
  useEffect(() => {
    dispatch(fetchStudentFeeOptions());
  }, [dispatch]);

  // Auto-select DB's active session
  useEffect(() => {
    if (!session && options) {
      const preferred = options.defaultSession || options.sessions?.[0]?.value || "";
      if (preferred) setSession(preferred);
    }
  }, [options, session]);

  // Fetch Fee Groups from server when session, class, or search changes
  useEffect(() => {
    if (session) {
      dispatch(fetchFeeGroupsList({ session, classId: selectedClassId, search: appliedSearch }));
    }
  }, [dispatch, session, selectedClassId, appliedSearch]);

  const sessions = useMemo(() => options?.sessions || [], [options]);
  const classes = useMemo(
    () => (feeGroupMeta?.classes?.length ? feeGroupMeta.classes : options?.classes || []),
    [feeGroupMeta, options]
  );
  const feeTerms = useMemo(() => feeGroupMeta?.feeTerms || [], [feeGroupMeta]);
  const feeTypes = useMemo(() => feeGroupMeta?.feeTypes || [], [feeGroupMeta]);
  const selectedSessionObj = useMemo(
    () => sessions.find((s) => s.value === session) || null,
    [sessions, session]
  );

  // Filter & sort visible rows (do NOT show any fee groups until a class is selected)
  const visibleGroups = useMemo(() => {
    if (!selectedClassId) return [];
    const nameQ = colSearch.name.trim().toLowerCase();
    const termQ = colSearch.term.trim().toLowerCase();
    const filtered = (feeGroupsList || []).filter((g) => {
      if (String(g.classId) !== String(selectedClassId)) return false;
      const isInactive = g.status === "Inactive";
      if (statusView === "Active" && isInactive) return false;
      if (statusView === "Inactive" && !isInactive) return false;
      if (nameQ && !String(g.name || "").toLowerCase().includes(nameQ)) return false;
      if (termQ && !String(g.feeTerm || "").toLowerCase().includes(termQ)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortBy === "name") return String(a.name || "").localeCompare(String(b.name || "")) * mul;
      if (sortBy === "feeTerm") return String(a.feeTerm || "").localeCompare(String(b.feeTerm || "")) * mul;
      return ((a.termOrder || 0) - (b.termOrder || 0)) * mul;
    });
  }, [selectedClassId, feeGroupsList, statusView, colSearch, sortBy, sortDir]);

  const handleSort = (field) => {
    if (sortBy === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(field);
      setSortDir("asc");
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setAppliedSearch(groupSearchInput.trim());
    if (session) {
      dispatch(fetchFeeGroupsList({ session, classId: selectedClassId, search: groupSearchInput.trim() }));
    }
  };

  const reloadCurrent = () => {
    if (session) {
      dispatch(fetchFeeGroupsList({ session, classId: selectedClassId, search: appliedSearch }));
    }
  };

  const handleSaveSingle = async ({ id, ...payload }) => {
    const action = id
      ? await dispatch(updateSingleFeeGroup({ id, data: payload }))
      : await dispatch(createSingleFeeGroup(payload));
    const ok = id ? updateSingleFeeGroup.fulfilled.match(action) : createSingleFeeGroup.fulfilled.match(action);
    if (ok) {
      if (payload.classId) setSelectedClassId(payload.classId);
      dispatch(fetchFeeGroupsList({ session, classId: payload.classId || selectedClassId, search: appliedSearch }));
    }
    return ok;
  };

  const handleSaveMulti = async (payload) => {
    const action = await dispatch(createMultiFeeGroupsThunk(payload));
    if (createMultiFeeGroupsThunk.fulfilled.match(action)) {
      const nextCid = payload.classIds.length === 1 ? payload.classIds[0] : selectedClassId;
      if (payload.classIds.length === 1) setSelectedClassId(nextCid);
      dispatch(fetchFeeGroupsList({ session, classId: nextCid, search: appliedSearch }));
      return true;
    }
    return false;
  };

  const handleToggleStatus = async (group) => {
    const nextStatus = group.status === "Inactive" ? "Active" : "Inactive";
    setTogglingId(group._id);
    try {
      await dispatch(toggleFeeGroupStatusThunk({ id: group._id, status: nextStatus }));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmAction = async () => {
    const { type, group } = confirmModal;
    if (!group) return;
    let action;
    if (type === "assign") action = await dispatch(assignFeeGroupThunk({ id: group._id, reassign: false }));
    else if (type === "reassign") action = await dispatch(assignFeeGroupThunk({ id: group._id, reassign: true }));
    else if (type === "purgeAssign") action = await dispatch(purgeFeeGroupAssignThunk(group._id));
    else if (type === "purgeTransport") action = await dispatch(purgeFeeGroupTransportThunk(group._id));
    else if (type === "removeLateFee") action = await dispatch(removeFeeGroupLateFeeThunk(group._id));
    else if (type === "remove") action = await dispatch(deleteSingleFeeGroup(group._id));

    if (action && action.type.endsWith("/fulfilled")) {
      setConfirmModal({ type: "", group: null });
    }
  };

  const openLateFeeModal = (group) => {
    setLateFeeGroup(group);
    setLateFeeError("");
    setLateFeeForm({
      type: group.lateFee?.type || "Fixed",
      amount: group.lateFee?.enabled ? String(group.lateFee.amount || "") : "",
      graceDays: group.lateFee?.graceDays ?? 0,
      maxCap: group.lateFee?.maxCap ? String(group.lateFee.maxCap) : "",
      applyToUnpaid: true,
      remarks: group.lateFee?.remarks || "",
    });
  };

  const handleSaveLateFee = async () => {
    setLateFeeError("");
    const num = Number(lateFeeForm.amount);
    if (!Number.isFinite(num) || num <= 0) {
      setLateFeeError("Late fee amount must be greater than 0.");
      return;
    }
    const action = await dispatch(
      assignFeeGroupLateFeeThunk({
        id: lateFeeGroup._id,
        payload: {
          type: lateFeeForm.type,
          amount: num,
          graceDays: Number(lateFeeForm.graceDays) || 0,
          maxCap: lateFeeForm.maxCap === "" ? 0 : Number(lateFeeForm.maxCap) || 0,
          applyToUnpaid: lateFeeForm.applyToUnpaid,
          remarks: lateFeeForm.remarks,
        },
      })
    );
    if (assignFeeGroupLateFeeThunk.fulfilled.match(action)) {
      setLateFeeGroup(null);
    }
  };

  const modalCopy = {
    assign: {
      title: `Assign Fee Group — ${confirmModal.group?.name}`,
      desc: `Assign ${confirmModal.group?.feeTerm} (₹${fmtNum(confirmModal.group?.totalAmount)}) to all unassigned active students of ${confirmModal.group?.className}. Active rebate rules will apply automatically.`,
      btn: "Assign Now",
      grad: "linear-gradient(135deg, #2563eb, #0284c7)",
    },
    reassign: {
      title: `Re-Assign Fee Group — ${confirmModal.group?.name}`,
      desc: `Assign to newly admitted students and refresh existing unpaid pending dues for ${confirmModal.group?.className} (${confirmModal.group?.feeTerm}). Paid receipts stay untouched.`,
      btn: "Re-Assign",
      grad: "linear-gradient(135deg, #7c3aed, #4f46e5)",
    },
    purgeAssign: {
      title: `Purge Assigned Dues — ${confirmModal.group?.name}`,
      desc: `Remove all unpaid pending dues created from this fee group (${confirmModal.group?.feeTerm}). Paid or partially paid receipts will remain safe.`,
      btn: "Purge Assign",
      grad: "linear-gradient(135deg, #ea580c, #dc2626)",
    },
    purgeTransport: {
      title: `Purge Transport Fee — ${confirmModal.group?.name}`,
      desc: `Remove Transport fee head(s) from this group and clear unpaid Transport dues for ${confirmModal.group?.className} (${confirmModal.group?.feeTerm}).`,
      btn: "Purge Transport Fee",
      grad: "linear-gradient(135deg, #d97706, #ea580c)",
    },
    removeLateFee: {
      title: `Remove Late Fee — ${confirmModal.group?.name}`,
      desc: `Remove active late fee (${formatLateBadge(confirmModal.group?.lateFee)}) and reset unpaid late fines for ${confirmModal.group?.feeTerm}.`,
      btn: "Remove Late Fee",
      grad: "linear-gradient(135deg, #ea580c, #dc2626)",
    },
    remove: {
      title: `Remove Fee Group "${confirmModal.group?.name}"?`,
      desc: `Permanently delete ${confirmModal.group?.name} (${confirmModal.group?.className} · ${confirmModal.group?.feeTerm}). This cannot be undone.`,
      btn: "Remove",
      grad: "linear-gradient(135deg, #dc2626, #f97316)",
    },
  }[confirmModal.type];

  return (
    <Box
      sx={{
        p: { xs: 1.25, md: 2 },
        minHeight: "calc(100vh - 64px)",
        fontSize: 12,
        background:
          "radial-gradient(760px 340px at 0% 0%, #0891b218 0%, transparent 60%), radial-gradient(700px 340px at 100% 0%, #f9731618 0%, transparent 60%), radial-gradient(740px 360px at 50% 100%, #6366f118 0%, transparent 60%), #f8fafc",
      }}
    >
      {view !== "list" ? (
        <FeeGroupFormView
          mode={view}
          session={session}
          editingGroup={editingGroup}
          classes={classes}
          feeTerms={feeTerms}
          feeTypes={feeTypes}
          saving={feeGroupActionLoading}
          onBack={() => {
            setView("list");
            setEditingGroup(null);
          }}
          onSubmitSingle={handleSaveSingle}
          onSubmitMulti={handleSaveMulti}
        />
      ) : (
        <Card
          elevation={0}
          sx={{
            maxWidth: 1460,
            mx: "auto",
            borderRadius: RADIUS,
            overflow: "hidden",
            bgcolor: "rgba(255,255,255,0.96)",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 30px rgba(8, 145, 178, 0.06)",
          }}
        >
          {/* Multi-color Rainbow Top Accent */}
          <Box
            sx={{
              height: 3.5,
              backgroundImage: "linear-gradient(90deg, #0891b2, #4f46e5, #7c3aed, #f59e0b, #ea580c, #ec4899)",
            }}
          />

          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: 2.25 } }}>
            {/* Top Header Row: FEE GROUP + DB Session + 3 Action Buttons (INACTIVE, ADD MULTI FEE GROUP, ADD FEE GROUP) */}
            <Stack
              direction={{ xs: "column", lg: "row" }}
              alignItems={{ xs: "stretch", lg: "center" }}
              justifyContent="space-between"
              spacing={1.25}
              sx={{ mb: 1.75 }}
            >
              <Stack direction="row" alignItems="center" spacing={1.1} flexWrap="wrap" useFlexGap>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: RADIUS,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    backgroundImage: "linear-gradient(135deg, #0891b2, #4f46e5)",
                    boxShadow: "0 5px 12px rgba(8, 145, 178, 0.25)",
                    flexShrink: 0,
                  }}
                >
                  <GroupWork sx={{ fontSize: 17 }} />
                </Box>
                <Box>
                  <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" useFlexGap>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 800,
                        letterSpacing: 0.35,
                        background: "linear-gradient(90deg, #ea580c, #4f46e5)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      FEE GROUP
                    </Typography>
                    <Chip
                      size="small"
                      label={`Active: ${feeGroupCounts.active || 0}`}
                      sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#dcfce7", color: "#15803d" }}
                    />
                    <Chip
                      size="small"
                      label={`Inactive: ${feeGroupCounts.inactive || 0}`}
                      sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#fef3c7", color: "#b45309" }}
                    />
                    <Chip
                      size="small"
                      label={`Assigned: ${feeGroupCounts.assigned || 0}`}
                      sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: "4px", bgcolor: "#eef2ff", color: "#4f46e5" }}
                    />
                  </Stack>
                  <Typography sx={{ fontSize: 10.5, color: "#64748b", mt: 0.1 }}>
                    Create class &amp; term-wise fee groups, assign to students, and manage transport/late fees.
                  </Typography>
                </Box>
              </Stack>

              {/* Right Controls: Session + INACTIVE + ADD MULTI FEE GROUP + ADD FEE GROUP + Refresh */}
              <Stack direction="row" spacing={0.85} alignItems="center" flexWrap="wrap" useFlexGap>
                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <Select
                    displayEmpty
                    value={session}
                    onChange={(e) => setSession(e.target.value)}
                    disabled={optionsLoading && !sessions.length}
                    sx={{
                      height: 31,
                      fontSize: 11.5,
                      fontWeight: 700,
                      borderRadius: RADIUS,
                      bgcolor: "#fff",
                      "& .MuiSelect-select": { py: "4px", px: 1 },
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#c7d2fe" },
                    }}
                    renderValue={(val) =>
                      val ? (
                        <Stack direction="row" alignItems="center" spacing={0.55}>
                          <CalendarMonth sx={{ fontSize: 14, color: "#4f46e5" }} />
                          <span>{val}</span>
                          {selectedSessionObj?.isCurrentSession ? (
                            <Box
                              component="span"
                              sx={{ px: 0.5, py: 0.1, borderRadius: "3px", fontSize: 8.5, fontWeight: 800, bgcolor: "#dcfce7", color: "#15803d" }}
                            >
                              DB
                            </Box>
                          ) : null}
                        </Stack>
                      ) : (
                        <Box component="span" sx={{ color: "#94a3b8" }}>Session</Box>
                      )
                    }
                  >
                    {sessions.map((s) => (
                      <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                        <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" spacing={1}>
                          <span>{s.label}</span>
                          {s.isCurrentSession ? (
                            <Chip size="small" label="Current" sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }} />
                          ) : null}
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={() => setStatusView((p) => (p === "Active" ? "Inactive" : "Active"))}
                  sx={{
                    height: 31,
                    px: 1.4,
                    textTransform: "uppercase",
                    fontSize: 10.5,
                    fontWeight: 800,
                    borderRadius: RADIUS,
                    color: "#fff",
                    backgroundImage:
                      statusView === "Active"
                        ? "linear-gradient(135deg, #f97316, #ea580c)"
                        : "linear-gradient(135deg, #16a34a, #0d9488)",
                  }}
                >
                  {statusView === "Active"
                    ? `INACTIVE${feeGroupCounts.inactive ? ` (${feeGroupCounts.inactive})` : ""}`
                    : `ACTIVE${feeGroupCounts.active ? ` (${feeGroupCounts.active})` : ""}`}
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  startIcon={<LibraryAdd sx={{ fontSize: 14 }} />}
                  onClick={() => {
                    setEditingGroup(null);
                    setView("multi");
                  }}
                  sx={{
                    height: 31,
                    px: 1.4,
                    textTransform: "uppercase",
                    fontSize: 10.5,
                    fontWeight: 800,
                    borderRadius: RADIUS,
                    color: "#fff",
                    backgroundImage: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                  }}
                >
                  ADD MULTI FEE GROUP
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  startIcon={<Add sx={{ fontSize: 15 }} />}
                  onClick={() => {
                    setEditingGroup(null);
                    setView("single");
                  }}
                  sx={{
                    height: 31,
                    px: 1.4,
                    textTransform: "uppercase",
                    fontSize: 10.5,
                    fontWeight: 800,
                    borderRadius: RADIUS,
                    color: "#fff",
                    backgroundImage: "linear-gradient(135deg, #ea580c, #db2777)",
                  }}
                >
                  ADD FEE GROUP
                </Button>

                <Tooltip title="Refresh from server" arrow>
                  <span>
                    <IconButton
                      size="small"
                      onClick={reloadCurrent}
                      disabled={feeGroupsLoading}
                      sx={{
                        width: 31,
                        height: 31,
                        color: "#0891b2",
                        bgcolor: "#ecfeff",
                        border: "1px solid #a5f3fc",
                        borderRadius: RADIUS,
                        "&:hover": { bgcolor: "#cffafe" },
                      }}
                    >
                      <Refresh sx={{ fontSize: 16 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>

            {/* Filter Bar (Select Class + Group Name + Search — exact layout from Images 1 & 9!) */}
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                p: 1.2,
                mb: 1.5,
                borderRadius: RADIUS,
                border: "1px solid #e2e8f0",
                backgroundImage: "linear-gradient(90deg, #ecfeff55, #eef2ff55, #fff7ed55)",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                alignItems={{ xs: "stretch", sm: "center" }}
                flexWrap="wrap"
                useFlexGap
              >
                <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 215 } }}>
                  <Select
                    displayEmpty
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    sx={{
                      height: 33,
                      fontSize: 12,
                      fontWeight: 600,
                      borderRadius: RADIUS,
                      bgcolor: "#fff",
                      "& .MuiSelect-select": { py: "5px", px: 1.25 },
                      "& .MuiOutlinedInput-notchedOutline": { borderColor: "#dbe2ec" },
                    }}
                    renderValue={(val) => {
                      if (!val) return <Box component="span" sx={{ color: "#94a3b8", fontWeight: 500 }}>Select Class</Box>;
                      return classes.find((c) => c.value === val)?.label || val;
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                      Select Class
                    </MenuItem>
                    {classes.map((cls) => {
                      const cnt = feeGroupClassCounts[cls.value] || 0;
                      return (
                        <MenuItem key={cls.value} value={cls.value} sx={{ fontSize: 12 }}>
                          <Stack direction="row" justifyContent="space-between" width="100%" alignItems="center" spacing={1}>
                            <span style={{ fontWeight: 600 }}>{cls.label}</span>
                            {cnt > 0 ? (
                              <Chip
                                size="small"
                                label={`${cnt} group${cnt === 1 ? "" : "s"}`}
                                sx={{ height: 17, fontSize: 9.5, fontWeight: 700, bgcolor: "#dcfce7", color: "#15803d" }}
                              />
                            ) : null}
                          </Stack>
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>

                <TextField
                  size="small"
                  placeholder="Group Name"
                  value={groupSearchInput}
                  onChange={(e) => setGroupSearchInput(e.target.value)}
                  sx={{
                    minWidth: { xs: "100%", sm: 225 },
                    "& .MuiInputBase-root": { height: 33, fontSize: 12, borderRadius: RADIUS, bgcolor: "#fff" },
                  }}
                  InputProps={{
                    endAdornment: groupSearchInput ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setGroupSearchInput("");
                            setAppliedSearch("");
                          }}
                          sx={{ p: 0.2 }}
                        >
                          <Clear sx={{ fontSize: 14 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                />

                <Button
                  type="submit"
                  size="small"
                  variant="contained"
                  disableElevation
                  startIcon={<Search sx={{ fontSize: 15 }} />}
                  sx={{
                    height: 33,
                    px: 2,
                    textTransform: "none",
                    fontSize: 12,
                    fontWeight: 700,
                    borderRadius: RADIUS,
                    color: "#fff",
                    backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)",
                    "&:hover": { filter: "brightness(1.05)" },
                  }}
                >
                  Search
                </Button>

                {selectedClassId || appliedSearch || colSearch.name || colSearch.term ? (
                  <Button
                    size="small"
                    onClick={() => {
                      setSelectedClassId("");
                      setGroupSearchInput("");
                      setAppliedSearch("");
                      setColSearch({ name: "", term: "" });
                    }}
                    sx={{ height: 33, textTransform: "none", fontSize: 11.5, fontWeight: 600, color: "#64748b" }}
                  >
                    Reset
                  </Button>
                ) : null}
              </Stack>
            </Box>

            {/* Main Fee Group Table (Exact columns from Images 1 & 9!) */}
            <TableContainer
              sx={{
                border: "1px solid #dbe2ec",
                borderRadius: RADIUS,
                overflowX: "auto",
                bgcolor: "#fff",
                "&::-webkit-scrollbar": { height: 6 },
                "&::-webkit-scrollbar-thumb": { bgcolor: "#cbd5e1", borderRadius: 3 },
              }}
            >
              <Table size="small" sx={{ minWidth: 1120 }}>
                <TableHead>
                  <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #ecfeff, #eef2ff 50%, #fff7ed)" }}>
                    <TableCell sx={{ width: 38, py: 1, px: 1 }} />
                    <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#312e81", py: 1, whiteSpace: "nowrap" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
                        <TableSortLabel
                          active={sortBy === "name"}
                          direction={sortBy === "name" ? sortDir : "asc"}
                          onClick={() => handleSort("name")}
                        >
                          Group Name
                        </TableSortLabel>
                        <IconButton
                          size="small"
                          onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "name" })}
                          sx={{ p: 0.25, color: colSearch.name ? "#4f46e5" : "#94a3b8" }}
                        >
                          <Search sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#0f766e", py: 1, whiteSpace: "nowrap" }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
                        <TableSortLabel
                          active={sortBy === "feeTerm"}
                          direction={sortBy === "feeTerm" ? sortDir : "asc"}
                          onClick={() => handleSort("feeTerm")}
                        >
                          Fee Term
                        </TableSortLabel>
                        <IconButton
                          size="small"
                          onClick={(e) => setColSearchAnchor({ el: e.currentTarget, field: "term" })}
                          sx={{ p: 0.25, color: colSearch.term ? "#0d9488" : "#94a3b8" }}
                        >
                          <Search sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#c2410c", py: 1, whiteSpace: "nowrap" }}>
                      Total Amount
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, whiteSpace: "nowrap" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#334155", py: 1, whiteSpace: "nowrap" }}>
                      Action
                    </TableCell>
                    <TableCell sx={{ fontSize: 11, fontWeight: 800, color: "#6d28d9", py: 1, whiteSpace: "nowrap" }}>
                      Late Fee
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {feeGroupsLoading ? (
                    Array.from({ length: 6 }).map((_, r) => (
                      <TableRow key={`sk-${r}`}>
                        {Array.from({ length: 7 }).map((__, c) => (
                          <TableCell key={c} sx={{ py: 1 }}>
                            <Skeleton height={18} />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : visibleGroups.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6, border: 0 }}>
                        <Box sx={{ display: "grid", justifyItems: "center", gap: 0.5 }}>
                          <InboxOutlined sx={{ fontSize: 34, color: "#cbd5e1" }} />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#64748b" }}>
                            No Data
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                            {!selectedClassId
                              ? "Please select a Class above to view its fee groups."
                              : "No fee groups found for the selected class. Click ADD FEE GROUP or ADD MULTI FEE GROUP to create one."}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleGroups.map((group, idx) => {
                      const accent = PALETTE[idx % PALETTE.length];
                      const isExpanded = Boolean(expandedIds[group._id]);
                      const isActive = group.status !== "Inactive";
                      const lateBadge = formatLateBadge(group.lateFee);

                      return (
                        <React.Fragment key={group._id}>
                          <TableRow
                            hover
                            sx={{
                              bgcolor: idx % 2 === 1 ? "#fafbfd" : "#fff",
                              "&:hover": { bgcolor: `${tint(accent, 6)} !important` },
                            }}
                          >
                            {/* Expand + / - Button */}
                            <TableCell sx={{ py: 0.75, px: 1, boxShadow: `inset 3px 0 0 ${accent}` }}>
                              <IconButton
                                size="small"
                                onClick={() => toggleExpand(group._id)}
                                sx={{
                                  width: 20,
                                  height: 20,
                                  borderRadius: "4px",
                                  border: `1px solid ${tint(accent, 35)}`,
                                  color: accent,
                                  bgcolor: isExpanded ? tint(accent, 14) : "#fff",
                                }}
                              >
                                {isExpanded ? <Remove sx={{ fontSize: 13 }} /> : <Add sx={{ fontSize: 13 }} />}
                              </IconButton>
                            </TableCell>

                            {/* Group Name */}
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#1e293b", whiteSpace: "nowrap" }}>
                              <Stack direction="row" alignItems="center" spacing={0.65}>
                                <span>{group.name}</span>
                                {!selectedClassId ? (
                                  <Chip
                                    size="small"
                                    label={group.className}
                                    sx={{ height: 17, fontSize: 9.5, fontWeight: 700, borderRadius: "3px", bgcolor: tint(accent, 11), color: accent }}
                                  />
                                ) : null}
                                {group.assignedCount > 0 ? (
                                  <Chip
                                    size="small"
                                    label={`${group.assignedCount} assigned`}
                                    sx={{ height: 17, fontSize: 9.5, fontWeight: 700, borderRadius: "3px", bgcolor: "#dcfce7", color: "#15803d" }}
                                  />
                                ) : null}
                                {lateBadge ? (
                                  <Chip
                                    size="small"
                                    label={`Late: ${lateBadge}`}
                                    sx={{ height: 17, fontSize: 9.5, fontWeight: 700, borderRadius: "3px", bgcolor: "#f3e8ff", color: "#7c3aed" }}
                                  />
                                ) : null}
                              </Stack>
                            </TableCell>

                            {/* Fee Term */}
                            <TableCell sx={{ py: 0.85, fontSize: 11.5, fontWeight: 700, color: "#0f766e", whiteSpace: "nowrap" }}>
                              {group.feeTerm}
                            </TableCell>

                            {/* Total Amount */}
                            <TableCell
                              sx={{
                                py: 0.85,
                                fontSize: 11.5,
                                fontWeight: 800,
                                color: "#0284c7",
                                whiteSpace: "nowrap",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {fmtNum(group.totalAmount)}
                            </TableCell>

                            {/* Status Switch */}
                            <TableCell align="center" sx={{ py: 0.65 }}>
                              <Tooltip title={isActive ? "Active — click to deactivate" : "Inactive — click to activate"} arrow>
                                <span>
                                  <GroupStatusSwitch
                                    checked={isActive}
                                    disabled={togglingId === group._id}
                                    onChange={() => handleToggleStatus(group)}
                                  />
                                </span>
                              </Tooltip>
                            </TableCell>

                            {/* Action Column: Edit, Assign, Re Assign, × Purge Assign, × Purge Transport Fee, × Remove */}
                            <TableCell sx={{ py: 0.7, whiteSpace: "nowrap" }}>
                              <Stack direction="row" spacing={0.55} alignItems="center">
                                <Button
                                  size="small"
                                  onClick={() => {
                                    setEditingGroup(group);
                                    setView("edit");
                                  }}
                                  sx={actionBtnSx("#2563eb")}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  disabled={!isActive}
                                  onClick={() => setConfirmModal({ type: "assign", group })}
                                  sx={actionBtnSx("#0284c7")}
                                >
                                  Assign
                                </Button>
                                <Button
                                  size="small"
                                  disabled={!isActive}
                                  onClick={() => setConfirmModal({ type: "reassign", group })}
                                  sx={actionBtnSx("#64748b")}
                                >
                                  Re Assign
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => setConfirmModal({ type: "purgeAssign", group })}
                                  sx={actionBtnSx("#e11d48")}
                                >
                                  × Purge Assign
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => setConfirmModal({ type: "purgeTransport", group })}
                                  sx={actionBtnSx("#d97706")}
                                >
                                  × Purge Transport Fee
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() => setConfirmModal({ type: "remove", group })}
                                  sx={actionBtnSx("#dc2626")}
                                >
                                  × Remove
                                </Button>
                              </Stack>
                            </TableCell>

                            {/* Late Fee Column: Assign Late Fee, × Remove Late Fee */}
                            <TableCell sx={{ py: 0.7, whiteSpace: "nowrap" }}>
                              <Stack direction="row" spacing={0.55} alignItems="center">
                                <Button
                                  size="small"
                                  onClick={() => openLateFeeModal(group)}
                                  sx={actionBtnSx(group.lateFee?.enabled ? "#7c3aed" : "#0284c7")}
                                >
                                  {group.lateFee?.enabled ? "Edit Late Fee" : "Assign Late Fee"}
                                </Button>
                                <Button
                                  size="small"
                                  disabled={!group.lateFee?.enabled}
                                  onClick={() => setConfirmModal({ type: "removeLateFee", group })}
                                  sx={actionBtnSx("#ea580c")}
                                >
                                  × Remove Late Fee
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>

                          {/* Expandable Breakdown Row (Fee Items inside this group!) */}
                          <TableRow>
                            <TableCell colSpan={7} sx={{ py: 0, borderBottom: isExpanded ? "1px solid #e2e8f0" : 0 }}>
                              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                <Box
                                  sx={{
                                    my: 1,
                                    mx: 2,
                                    p: 1.25,
                                    borderRadius: RADIUS,
                                    bgcolor: tint(accent, 4),
                                    border: `1px solid ${tint(accent, 20)}`,
                                  }}
                                >
                                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.85 }}>
                                    <Typography sx={{ fontSize: 11, fontWeight: 800, color: accent }}>
                                      FEE BREAKDOWN — {group.name} ({group.className} · {group.feeTerm})
                                    </Typography>
                                    <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#0284c7" }}>
                                      Total: ₹{fmtNum(group.totalAmount)}
                                    </Typography>
                                  </Stack>
                                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                    {(group.items || []).map((item, iIdx) => {
                                      const itemColor = PALETTE[iIdx % PALETTE.length];
                                      return (
                                        <Chip
                                          key={`${item.feeType}-${iIdx}`}
                                          size="small"
                                          label={`${item.feeType}: ₹${fmtNum(item.amount)}`}
                                          sx={{
                                            height: 22,
                                            fontSize: 11,
                                            fontWeight: 700,
                                            borderRadius: "4px",
                                            bgcolor: "#fff",
                                            color: itemColor,
                                            border: `1px solid ${tint(itemColor, 30)}`,
                                          }}
                                        />
                                      );
                                    })}
                                  </Stack>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        </React.Fragment>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Column Header Search Popover */}
      <Popover
        open={Boolean(colSearchAnchor.el)}
        anchorEl={colSearchAnchor.el}
        onClose={() => setColSearchAnchor({ el: null, field: "" })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { p: 1.25, width: 220, borderRadius: RADIUS } }}
      >
        <TextField
          fullWidth
          autoFocus
          size="small"
          placeholder={colSearchAnchor.field === "term" ? "Filter Fee Term..." : "Filter Group Name..."}
          value={colSearch[colSearchAnchor.field] || ""}
          onChange={(e) => setColSearch((p) => ({ ...p, [colSearchAnchor.field]: e.target.value }))}
          sx={{ "& .MuiInputBase-root": { fontSize: 12, borderRadius: RADIUS } }}
          InputProps={{
            endAdornment: colSearch[colSearchAnchor.field] ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setColSearch((p) => ({ ...p, [colSearchAnchor.field]: "" }))}
                  sx={{ p: 0.2 }}
                >
                  <Clear sx={{ fontSize: 14 }} />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Popover>

      {/* Assign Late Fee Modal */}
      <Dialog
        open={Boolean(lateFeeGroup)}
        onClose={feeGroupActionLoading ? undefined : () => setLateFeeGroup(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.25,
            color: "#fff",
            backgroundImage: "linear-gradient(120deg, #4f46e5, #0284c7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={0.8}>
            <Gavel sx={{ fontSize: 17 }} />
            <Typography sx={{ fontSize: 12.5, fontWeight: 800 }}>
              Assign Late Fee — {lateFeeGroup?.feeTerm}
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setLateFeeGroup(null)} disabled={feeGroupActionLoading} sx={{ color: "#fff" }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <DialogContent sx={{ p: 2 }}>
          {lateFeeError ? (
            <Alert severity="error" sx={{ mb: 1.25, py: 0.2, fontSize: 11, borderRadius: RADIUS }}>
              {lateFeeError}
            </Alert>
          ) : null}
          <Typography sx={{ fontSize: 11, color: "#64748b", mb: 1.25 }}>
            Group: <strong>{lateFeeGroup?.name}</strong> ({lateFeeGroup?.className} · ₹{fmtNum(lateFeeGroup?.totalAmount)})
          </Typography>
          <Stack spacing={1.25}>
            <TextField
              select
              size="small"
              label="Late Fee Type"
              value={lateFeeForm.type}
              onChange={(e) => setLateFeeForm((p) => ({ ...p, type: e.target.value }))}
              sx={{ "& .MuiInputBase-root": { fontSize: 12 } }}
            >
              <MenuItem value="Fixed" sx={{ fontSize: 12 }}>Fixed Amount (₹)</MenuItem>
              <MenuItem value="PerDay" sx={{ fontSize: 12 }}>Per Day Overdue (₹ / day)</MenuItem>
              <MenuItem value="Percentage" sx={{ fontSize: 12 }}>Percentage (%)</MenuItem>
            </TextField>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label={lateFeeForm.type === "Percentage" ? "Rate (%)" : "Amount (₹)"}
                  value={lateFeeForm.amount}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, amount: e.target.value }))}
                  sx={{ "& .MuiInputBase-root": { fontSize: 12 } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  label="Grace Days"
                  value={lateFeeForm.graceDays}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, graceDays: e.target.value }))}
                  sx={{ "& .MuiInputBase-root": { fontSize: 12 } }}
                />
              </Grid>
            </Grid>
            {lateFeeForm.type !== "Fixed" ? (
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Max Cap (₹, optional)"
                value={lateFeeForm.maxCap}
                onChange={(e) => setLateFeeForm((p) => ({ ...p, maxCap: e.target.value }))}
                sx={{ "& .MuiInputBase-root": { fontSize: 12 } }}
              />
            ) : null}
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={lateFeeForm.applyToUnpaid}
                  onChange={(e) => setLateFeeForm((p) => ({ ...p, applyToUnpaid: e.target.checked }))}
                  sx={{ "&.Mui-checked": { color: "#4f46e5" } }}
                />
              }
              label={<Typography sx={{ fontSize: 11.5, color: "#334155" }}>Apply to pending unpaid dues of this group</Typography>}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Button size="small" onClick={() => setLateFeeGroup(null)} disabled={feeGroupActionLoading} sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}>
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={feeGroupActionLoading}
            onClick={handleSaveLateFee}
            startIcon={feeGroupActionLoading ? <CircularProgress size={13} color="inherit" /> : null}
            sx={{ textTransform: "none", fontSize: 11.5, fontWeight: 700, borderRadius: RADIUS, backgroundImage: "linear-gradient(135deg, #4f46e5, #0284c7)" }}
          >
            {feeGroupActionLoading ? "Saving..." : "Assign Late Fee"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Generic Confirm Modal for Assign / Re Assign / Purge / Remove */}
      <Dialog
        open={Boolean(confirmModal.group && modalCopy)}
        onClose={feeGroupActionLoading ? undefined : () => setConfirmModal({ type: "", group: null })}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box sx={{ p: 2, textAlign: "center" }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              mx: "auto",
              mb: 1,
              borderRadius: RADIUS,
              display: "grid",
              placeItems: "center",
              color: confirmModal.type === "assign" || confirmModal.type === "reassign" ? "#2563eb" : "#ea580c",
              bgcolor: confirmModal.type === "assign" || confirmModal.type === "reassign" ? "#eff6ff" : "#fff7ed",
            }}
          >
            {confirmModal.type === "purgeTransport" ? (
              <DirectionsBus sx={{ fontSize: 22 }} />
            ) : (
              <WarningAmber sx={{ fontSize: 22 }} />
            )}
          </Box>
          <Typography sx={{ fontSize: 13, fontWeight: 800, color: "#1e293b" }}>
            {modalCopy?.title}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mt: 0.5 }}>
            {modalCopy?.desc}
          </Typography>
        </Box>
        <DialogActions sx={{ px: 2, py: 1.25, bgcolor: "#f8fafc", borderTop: "1px solid #e2e8f0", justifyContent: "center" }}>
          <Button
            size="small"
            onClick={() => setConfirmModal({ type: "", group: null })}
            disabled={feeGroupActionLoading}
            sx={{ textTransform: "none", fontSize: 11.5, color: "#475569" }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            disabled={feeGroupActionLoading}
            onClick={handleConfirmAction}
            startIcon={feeGroupActionLoading ? <CircularProgress size={13} color="inherit" /> : null}
            sx={{
              textTransform: "none",
              fontSize: 11.5,
              fontWeight: 700,
              borderRadius: RADIUS,
              backgroundImage: modalCopy?.grad,
            }}
          >
            {feeGroupActionLoading ? "Processing..." : modalCopy?.btn}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Server Notices */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearStudentFeeNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearStudentFeeNotice())}
          sx={{ fontSize: 11.5, fontWeight: 600, borderRadius: RADIUS }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
