import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Fade,
  FormControl,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  ListItemText,
  MenuItem,
  Popover,
  Select,
  Snackbar,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  Close,
  DeleteOutline,
  EditOutlined,
  ErrorOutline,
  EventNoteOutlined,
  HomeOutlined,
  InboxOutlined,
  ListAltOutlined,
  PolicyOutlined,
  RestartAltOutlined,
  SaveOutlined,
  Search,
  SyncAlt,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearLeaveNotice,
  createLeave,
  deleteLeave,
  fetchDefinePolicyOptions,
  fetchLeave,
  updateLeave,
  updateLeavePolicyStatus,
} from "../../../state/leaveSlice";

/* ---------- Theme (small fonts, small radius, multi colour) ---------- */
const C = {
  orange: "#0d9488", orangeDark: "#0f766e", orangeSoft: "#f0fdfa",
  indigo: "#4f46e5", indigoSoft: "#eef2ff",
  teal: "#0d9488", tealSoft: "#f0fdfa",
  pink: "#db2777", pinkSoft: "#fdf2f8",
  amber: "#d97706", amberSoft: "#fffbeb",
  green: "#16a34a", greenSoft: "#f0fdf4",
  red: "#dc2626", redSoft: "#fef2f2",
  sky: "#0284c7", skySoft: "#f0f9ff",
  ink: "#1f2937", muted: "#6b7280", line: "#e5e7eb", bg: "#f4f6fb",
};
const R = "4px";
const TAGS = [
  [C.indigo, C.indigoSoft], [C.teal, C.tealSoft], [C.pink, C.pinkSoft],
  [C.amber, C.amberSoft], [C.sky, C.skySoft], [C.green, C.greenSoft],
];
const tagColor = (text = "") => {
  let h = 0;
  for (const ch of String(text)) h = (h + ch.charCodeAt(0)) % TAGS.length;
  return TAGS[h];
};

const fieldSx = {
  "& .MuiInputBase-root": { fontSize: 12, borderRadius: R, bgcolor: "#fff", transition: "box-shadow .2s" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line, transition: "border-color .2s" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.indigo },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.orange, borderWidth: 1 },
  "& .MuiOutlinedInput-root.Mui-focused": { boxShadow: `0 0 0 3px ${C.orangeSoft}` },
  "& .MuiFormHelperText-root": { fontSize: 10.5, mx: 0.25 },
};
const menuProps = { PaperProps: { sx: { borderRadius: R, mt: 0.5, "& .MuiMenuItem-root": { fontSize: 12 } } } };
const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${C.line}`,
  borderTop: `3px solid ${color}`,
  boxShadow: "0 1px 3px rgba(17,24,39,.06)",
  transition: "box-shadow .25s",
  "&:hover": { boxShadow: "0 6px 18px rgba(17,24,39,.08)" },
});
const primaryBtn = {
  backgroundImage: "linear-gradient(135deg, #0d9488 0%, #0284c7 100%)", color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 12,
  borderRadius: R, boxShadow: "0 2px 8px rgba(15,23,42,.15)", px: 2, py: 0.7, transition: "all .2s",
  "&:hover": { backgroundImage: "linear-gradient(135deg, #0f766e 0%, #0369a1 100%)", boxShadow: "0 4px 12px rgba(15,23,42,.24)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { backgroundImage: "none", bgcolor: "#99f6e4", color: "#fff" },
};
const ghostBtn = {
  textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: R, color: C.muted,
  borderColor: C.line, px: 1.75, py: 0.7, transition: "all .2s",
  "&:hover": { borderColor: C.indigo, color: C.indigo, bgcolor: C.indigoSoft },
};
const thSx = {
  fontWeight: 700, fontSize: 11.5, color: "#fff", bgcolor: "transparent",
  borderBottom: "none", whiteSpace: "nowrap", py: 1.1,
};
const rowSx = {
  transition: "background-color .15s",
  "& td": { fontSize: 12, py: 0.9, borderColor: "#f1f2f6" },
  "&:nth-of-type(even)": { bgcolor: "#fafbff" },
  "&:hover": { bgcolor: C.orangeSoft },
};

const Label = ({ children, required }) => (
  <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: C.ink, mb: 0.5 }}>
    {children}
    {required && <Box component="span" sx={{ color: C.pink, ml: 0.4 }}>*</Box>}
  </Typography>
);

const SectionHeader = ({ icon, color, soft, title, subtitle, action }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2} gap={1} flexWrap="wrap">
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box sx={{ width: 30, height: 30, borderRadius: R, bgcolor: soft, color, display: "grid", placeItems: "center" }}>
        {icon}
      </Box>
      <Box>
        <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{title}</Typography>
        {subtitle && <Typography sx={{ fontSize: 11, color: C.muted }}>{subtitle}</Typography>}
      </Box>
    </Stack>
    {action}
  </Stack>
);

const StatTile = ({ label, value, color, soft, icon }) => (
  <Box
    sx={{
      display: "flex", alignItems: "center", gap: 1.25, p: 1.25, bgcolor: "#fff",
      border: `1px solid ${C.line}`, borderLeft: `3px solid ${color}`, borderRadius: R,
    }}
  >
    <Box sx={{ width: 30, height: 30, borderRadius: R, bgcolor: soft, color, display: "grid", placeItems: "center" }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontSize: 10.5, color: C.muted, fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{value}</Typography>
    </Box>
  </Box>
);

const pill = (color, soft) => ({
  height: 20, fontSize: 11, fontWeight: 600, borderRadius: R, color, bgcolor: soft, border: `1px solid ${color}33`,
  "& .MuiChip-label": { px: 0.9 },
});

const emptyForm = () => ({
  leaveTypeId: "",
  leaveTypeName: "",
  roles: [],
  totalDaysAllowed: "",
  maxConsecutiveDays: "",
  carryForward: "No",
  status: "Active",
});

const normalizeTeacherRole = (role) =>
  String(role || "").trim().toUpperCase() === "TEACHER" ? "Teacher" : String(role || "").trim();

const normalizeRoleList = (roles) => Array.from(
  new Set((Array.isArray(roles) ? roles : []).map(normalizeTeacherRole).filter(Boolean))
);

export default function DefineLeavePolicy() {
  const dispatch = useDispatch();
  const { records, policyOptions, loading, saving, error, success } = useSelector(
    (state) => state.leave
  );

  const [viewStatus, setViewStatus] = useState("Active");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [localError, setLocalError] = useState("");

  const [leaveTypeSearch, setLeaveTypeSearch] = useState("");

  const [delAnchor, setDelAnchor] = useState(null);
  const [delId, setDelId] = useState(null);

  const leaveTypesList = useMemo(() => policyOptions?.leaveTypes || [], [policyOptions]);
  const rolesList = useMemo(() => normalizeRoleList(policyOptions?.roles), [policyOptions]);

  useEffect(() => {
    dispatch(fetchDefinePolicyOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchLeave({ resource: "define-policy", status: viewStatus }));
  }, [dispatch, viewStatus]);

  const filteredRecords = useMemo(() => {
    let list = Array.isArray(records) ? [...records] : [];
    if (leaveTypeSearch.trim()) {
      const q = leaveTypeSearch.trim().toLowerCase();
      list = list.filter((r) =>
        String(r.data?.leaveTypeName || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [records, leaveTypeSearch]);

  const carryCount = filteredRecords.filter((r) => r.data?.carryForward === "Yes").length;
  const totalDays = filteredRecords.reduce((sum, r) => sum + (Number(r.data?.totalDaysAllowed) || 0), 0);

  const handleLeaveTypeSelect = (id) => {
    const matched = leaveTypesList.find((t) => String(t._id) === String(id));
    setForm((p) => ({
      ...p,
      leaveTypeId: id,
      leaveTypeName: matched ? `${matched.name}${matched.shortCode ? ` (${matched.shortCode})` : ""}` : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leaveTypeName) {
      setLocalError("Leave Type is required.");
      return;
    }
    if (!form.roles || form.roles.length === 0) {
      setLocalError("Please select at least one Role.");
      return;
    }
    if (!form.totalDaysAllowed || Number(form.totalDaysAllowed) <= 0) {
      setLocalError("Total Days Allowed must be greater than 0.");
      return;
    }

    const payload = {
      leaveTypeId: form.leaveTypeId,
      leaveTypeName: form.leaveTypeName,
      roles: form.roles,
      totalDaysAllowed: Number(form.totalDaysAllowed),
      maxConsecutiveDays:
        form.maxConsecutiveDays !== "" ? Number(form.maxConsecutiveDays) : "",
      carryForward: form.carryForward,
      status: form.status,
    };

    const action = editingId
      ? updateLeave({ resource: "define-policy", id: editingId, data: payload })
      : createLeave({ resource: "define-policy", data: payload });

    const res = await dispatch(action);
    if (!res.error) {
      setForm(emptyForm());
      setEditingId(null);
      dispatch(fetchLeave({ resource: "define-policy", status: viewStatus }));
    }
  };

  const handleEdit = (row) => {
    const d = row.data || {};
    setEditingId(row._id);
    setForm({
      leaveTypeId: d.leaveTypeId || "",
      leaveTypeName: d.leaveTypeName || "",
      roles: normalizeRoleList(d.roles),
      totalDaysAllowed: d.totalDaysAllowed ?? "",
      maxConsecutiveDays: d.maxConsecutiveDays ?? "",
      carryForward: d.carryForward || "No",
      status: row.status || "Active",
    });
  };

  const askDelete = (e, id) => {
    setDelAnchor(e.currentTarget);
    setDelId(id);
  };
  const closeDelete = () => {
    setDelAnchor(null);
    setDelId(null);
  };
  const confirmDelete = () => {
    dispatch(deleteLeave({ resource: "define-policy", id: delId }));
    closeDelete();
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearLeaveNotice());
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, background: "linear-gradient(135deg, #f0fdfa 0%, #ecfeff 55%, #eef2ff 100%)", minHeight: "100%" }}>

      <Fade in timeout={400}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "330px 1fr" },
            gap: 2,
            alignItems: "start",
          }}
        >
          {/* Left: form */}
          <Card sx={cardSx(editingId ? C.amber : C.teal)}>
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <SectionHeader
                icon={<PolicyOutlined sx={{ fontSize: 18 }} />}
                color={editingId ? C.amber : C.teal}
                soft={editingId ? C.amberSoft : C.tealSoft}
                title={editingId ? "Edit leave policy" : "Define leave policy"}
                subtitle={editingId ? "Update the details and save" : "Set how many days each role gets"}
              />

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={1.75}>
                  <Box>
                    <Label required>Leave Type</Label>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.leaveTypeId}
                        onChange={(e) => handleLeaveTypeSelect(e.target.value)}
                        MenuProps={menuProps}
                        sx={{ color: form.leaveTypeId ? "inherit" : "#9ca3af" }}
                      >
                        <MenuItem value="">Select Leave Type</MenuItem>
                        {leaveTypesList.map((lt) => (
                          <MenuItem key={lt._id} value={lt._id}>
                            {lt.name}
                            {lt.shortCode ? ` (${lt.shortCode})` : ""}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <Box>
                    <Label required>Role</Label>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select
                        multiple
                        displayEmpty
                        value={form.roles}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((p) => ({
                            ...p,
                            roles: typeof val === "string" ? val.split(",") : val,
                          }));
                        }}
                        MenuProps={menuProps}
                        renderValue={(selected) =>
                          selected.length === 0 ? (
                            <Typography sx={{ fontSize: 12, color: "#9ca3af" }}>Select Role(s)</Typography>
                          ) : (
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                              {selected.map((val) => {
                                const [tc, ts] = tagColor(val);
                                return <Chip key={val} label={val} size="small" sx={pill(tc, ts)} />;
                              })}
                            </Box>
                          )
                        }
                      >
                        {rolesList.map((r) => (
                          <MenuItem key={r} value={r} sx={{ py: 0.25 }}>
                            <Checkbox
                              size="small"
                              checked={form.roles.includes(r)}
                              sx={{ color: C.line, "&.Mui-checked": { color: C.teal } }}
                            />
                            <ListItemText primary={r} primaryTypographyProps={{ fontSize: 12 }} />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                    <Box>
                      <Label required>Total Days</Label>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        placeholder="e.g. 12"
                        inputProps={{ min: 1 }}
                        value={form.totalDaysAllowed}
                        onChange={(e) => setForm((p) => ({ ...p, totalDaysAllowed: e.target.value }))}
                        sx={fieldSx}
                      />
                    </Box>
                    <Box>
                      <Label>Max Consecutive</Label>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        placeholder="e.g. 3"
                        inputProps={{ min: 0 }}
                        value={form.maxConsecutiveDays}
                        onChange={(e) => setForm((p) => ({ ...p, maxConsecutiveDays: e.target.value }))}
                        sx={fieldSx}
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                    <Box>
                      <Label>Carry Forward</Label>
                      <FormControl fullWidth size="small" sx={fieldSx}>
                        <Select
                          value={form.carryForward}
                          onChange={(e) => setForm((p) => ({ ...p, carryForward: e.target.value }))}
                          MenuProps={menuProps}
                        >
                          <MenuItem value="No">No</MenuItem>
                          <MenuItem value="Yes">Yes</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                    <Box>
                      <Label>Status</Label>
                      <FormControl fullWidth size="small" sx={fieldSx}>
                        <Select
                          value={form.status}
                          onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                          MenuProps={menuProps}
                        >
                          <MenuItem value="Active">Active</MenuItem>
                          <MenuItem value="Inactive">Inactive</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  </Box>

                  <Stack direction="row" justifyContent="flex-end" spacing={1} pt={0.5}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={resetForm}
                      startIcon={<RestartAltOutlined sx={{ fontSize: 15 }} />}
                      sx={ghostBtn}
                    >
                      {editingId ? "Cancel" : "Clear"}
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving}
                      startIcon={<SaveOutlined sx={{ fontSize: 15 }} />}
                      sx={primaryBtn}
                    >
                      {saving ? "Saving..." : editingId ? "Update" : "Save"}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* Right: list */}
          <Card sx={cardSx(C.orange)}>
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <SectionHeader
                icon={<ListAltOutlined sx={{ fontSize: 18 }} />}
                color={C.orange}
                soft={C.orangeSoft}
                title="Leave policy list"
                subtitle={`Showing ${viewStatus.toLowerCase()} policies`}
                action={
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={viewStatus}
                    onChange={(_, v) => v && setViewStatus(v)}
                    sx={{
                      "& .MuiToggleButton-root": {
                        textTransform: "none", fontSize: 11.5, fontWeight: 600, px: 1.5, py: 0.4,
                        borderRadius: R, borderColor: C.line, color: C.muted, transition: "all .2s",
                      },
                      "& .MuiToggleButton-root.Mui-selected[value='Active']": {
                        bgcolor: C.greenSoft, color: C.green, borderColor: `${C.green}66`,
                      },
                      "& .MuiToggleButton-root.Mui-selected[value='Inactive']": {
                        bgcolor: C.redSoft, color: C.red, borderColor: `${C.red}66`,
                      },
                    }}
                  >
                    <ToggleButton value="Active">Active</ToggleButton>
                    <ToggleButton value="Inactive">Inactive</ToggleButton>
                  </ToggleButtonGroup>
                }
              />

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.25, mb: 1.75 }}>
                <StatTile label="Policies" value={filteredRecords.length} color={C.teal} soft={C.tealSoft} icon={<PolicyOutlined sx={{ fontSize: 17 }} />} />
                <StatTile label="Total days defined" value={totalDays} color={C.indigo} soft={C.indigoSoft} icon={<EventNoteOutlined sx={{ fontSize: 17 }} />} />
                <StatTile label="Carry forward" value={carryCount} color={C.pink} soft={C.pinkSoft} icon={<SyncAlt sx={{ fontSize: 17 }} />} />
              </Box>

              <TextField
                size="small"
                placeholder="Search leave type"
                value={leaveTypeSearch}
                onChange={(e) => setLeaveTypeSearch(e.target.value)}
                sx={{ ...fieldSx, width: { xs: "100%", sm: 260 }, mb: 1.5 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 16, color: leaveTypeSearch ? C.orange : C.muted }} />
                    </InputAdornment>
                  ),
                  endAdornment: leaveTypeSearch ? (
                    <IconButton size="small" onClick={() => setLeaveTypeSearch("")} sx={{ p: 0.25 }}>
                      <Close sx={{ fontSize: 14 }} />
                    </IconButton>
                  ) : null,
                }}
              />

              <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: R }}>
                <Table size="small">
                  <TableHead>
                      <TableRow sx={{ backgroundImage: "linear-gradient(90deg, #0d9488 0%, #0284c7 55%, #4f46e5 100%)" }}>
                      <TableCell sx={thSx}>Leave Type</TableCell>
                      <TableCell sx={thSx}>Role</TableCell>
                      <TableCell sx={thSx}>Total Days</TableCell>
                      <TableCell sx={thSx}>Max Consecutive</TableCell>
                      <TableCell sx={thSx}>Carry Forward</TableCell>
                      <TableCell sx={thSx}>Status</TableCell>
                      <TableCell sx={thSx}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                          <CircularProgress size={24} sx={{ color: C.orange }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                          <InboxOutlined sx={{ fontSize: 34, color: C.indigo, opacity: 0.45, mb: 0.5 }} />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>No policies found</Typography>
                          <Typography sx={{ fontSize: 11, color: C.muted }}>
                            Define one using the form, or change the filter.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((row) => {
                        const d = row.data || {};
                        const isActive = (row.status || "Active") === "Active";
                        const roleList = normalizeRoleList(Array.isArray(d.roles) ? d.roles : [d.roles]);
                        const carry = d.carryForward === "Yes";
                        return (
                          <TableRow key={row._id} sx={rowSx}>
                            <TableCell sx={{ fontWeight: 600, color: C.ink }}>{d.leaveTypeName || "-"}</TableCell>
                            <TableCell>
                              {roleList.length ? (
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                                  {roleList.map((r) => {
                                    const [tc, ts] = tagColor(r);
                                    return <Chip key={r} size="small" label={r} sx={pill(tc, ts)} />;
                                  })}
                                </Box>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700, color: C.indigo }}>{d.totalDaysAllowed ?? "-"}</TableCell>
                            <TableCell>
                              {d.maxConsecutiveDays !== "" && d.maxConsecutiveDays !== undefined
                                ? d.maxConsecutiveDays
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={carry ? "Yes" : "No"}
                                sx={carry ? pill(C.pink, C.pinkSoft) : pill(C.muted, "#f3f4f6")}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" alignItems="center" spacing={0.5}>
                                <Switch
                                  size="small"
                                  checked={isActive}
                                  onChange={() =>
                                    dispatch(
                                      updateLeavePolicyStatus({
                                        id: row._id,
                                        status: isActive ? "Inactive" : "Active",
                                      })
                                    )
                                  }
                                  sx={{
                                    "& .MuiSwitch-switchBase.Mui-checked": { color: C.green },
                                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: C.green },
                                  }}
                                />
                                <Typography sx={{ fontSize: 11, fontWeight: 600, color: isActive ? C.green : C.muted }}>
                                  {isActive ? "Active" : "Inactive"}
                                </Typography>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={0.5}>
                                <Tooltip title="Edit" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleEdit(row)}
                                    sx={{ borderRadius: R, color: C.indigo, bgcolor: C.indigoSoft, "&:hover": { bgcolor: "#dfe4ff" } }}
                                  >
                                    <EditOutlined sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => askDelete(e, row._id)}
                                    sx={{ borderRadius: R, color: C.red, bgcolor: C.redSoft, "&:hover": { bgcolor: "#fee2e2" } }}
                                  >
                                    <DeleteOutline sx={{ fontSize: 16 }} />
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
            </CardContent>
          </Card>
        </Box>
      </Fade>

      {/* Delete confirm */}
      <Popover
        open={Boolean(delAnchor)}
        anchorEl={delAnchor}
        onClose={closeDelete}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { borderRadius: R, border: `1px solid ${C.line}`, borderTop: `3px solid ${C.red}` } }}
      >
        <Box sx={{ p: 1.75, maxWidth: 260 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" mb={1.25}>
            <ErrorOutline sx={{ fontSize: 17, color: C.red, mt: 0.1 }} />
            <Typography sx={{ fontSize: 12 }}>This leave policy will be deleted permanently. Continue?</Typography>
          </Stack>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Button size="small" variant="outlined" onClick={closeDelete} sx={ghostBtn}>
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={confirmDelete}
              sx={{ ...primaryBtn, bgcolor: C.red, "&:hover": { bgcolor: "#b91c1c" }, px: 1.5 }}
            >
              Delete
            </Button>
          </Stack>
        </Box>
      </Popover>

      <Snackbar
        open={Boolean(error || localError || success)}
        autoHideDuration={4000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          variant="filled"
          severity={error || localError ? "error" : "success"}
          iconMapping={{ success: <CheckCircleOutline fontSize="inherit" /> }}
          onClose={closeNotice}
          sx={{ fontSize: 12, borderRadius: R, alignItems: "center" }}
        >
          {error || localError || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}