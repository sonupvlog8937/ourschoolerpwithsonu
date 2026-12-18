import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Fade,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  Link as MuiLink,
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
  CategoryOutlined,
  Close,
  DeleteOutline,
  EditOutlined,
  ErrorOutline,
  HomeOutlined,
  InboxOutlined,
  ListAltOutlined,
  MoneyOffOutlined,
  PaidOutlined,
  RestartAltOutlined,
  Search,
  SaveOutlined,
  CheckCircleOutline,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearLeaveNotice,
  createLeave,
  deleteLeave,
  fetchLeave,
  updateLeave,
  updateLeaveTypeStatus,
} from "../../../state/leaveSlice";

/* ---------- Theme (small fonts, small radius, multi colour) ---------- */
const C = {
  orange: "#f05a28", orangeDark: "#d94b1c", orangeSoft: "#fff1ec",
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
  bgcolor: C.orange, color: "#fff", textTransform: "none", fontWeight: 600, fontSize: 12,
  borderRadius: R, boxShadow: "none", px: 2, py: 0.7, transition: "all .2s",
  "&:hover": { bgcolor: C.orangeDark, boxShadow: "0 4px 10px rgba(240,90,40,.3)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { bgcolor: "#fbd5c8", color: "#fff" },
};
const ghostBtn = {
  textTransform: "none", fontSize: 12, fontWeight: 600, borderRadius: R, color: C.muted,
  borderColor: C.line, px: 1.75, py: 0.7, transition: "all .2s",
  "&:hover": { borderColor: C.indigo, color: C.indigo, bgcolor: C.indigoSoft },
};
const thSx = {
  fontWeight: 700, fontSize: 11.5, color: C.indigo, bgcolor: C.indigoSoft,
  borderBottom: `2px solid ${C.indigo}33`, whiteSpace: "nowrap", py: 1,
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
  name: "",
  shortCode: "",
  description: "",
  paidLeave: "Yes",
  status: "Active",
});

export default function LeaveType() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.leave);

  const [viewStatus, setViewStatus] = useState("Active");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [localError, setLocalError] = useState("");

  const [nameSearch, setNameSearch] = useState("");
  const [codeSearch, setCodeSearch] = useState("");

  const [delAnchor, setDelAnchor] = useState(null);
  const [delId, setDelId] = useState(null);

  useEffect(() => {
    dispatch(fetchLeave({ resource: "type", status: viewStatus }));
  }, [dispatch, viewStatus]);

  const filteredRecords = useMemo(() => {
    let list = Array.isArray(records) ? [...records] : [];
    if (nameSearch.trim()) {
      const q = nameSearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.name || "").toLowerCase().includes(q));
    }
    if (codeSearch.trim()) {
      const q = codeSearch.trim().toLowerCase();
      list = list.filter((r) => String(r.data?.shortCode || "").toLowerCase().includes(q));
    }
    return list;
  }, [records, nameSearch, codeSearch]);

  const paidCount = filteredRecords.filter((r) => (r.data?.paidLeave || "Yes") === "Yes").length;
  const unpaidCount = filteredRecords.length - paidCount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setLocalError("Leave Type Name is required.");
      return;
    }
    if (!form.shortCode.trim()) {
      setLocalError("Short Code is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      shortCode: form.shortCode.trim().toUpperCase(),
      description: form.description.trim(),
      paidLeave: form.paidLeave,
      status: form.status,
    };

    const action = editingId
      ? updateLeave({ resource: "type", id: editingId, data: payload })
      : createLeave({ resource: "type", data: payload });

    const res = await dispatch(action);
    if (!res.error) {
      setForm(emptyForm());
      setEditingId(null);
      dispatch(fetchLeave({ resource: "type", status: viewStatus }));
    }
  };

  const handleEdit = (row) => {
    const d = row.data || {};
    setEditingId(row._id);
    setForm({
      name: d.name || "",
      shortCode: d.shortCode || "",
      description: d.description || "",
      paidLeave: d.paidLeave || "Yes",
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
    dispatch(deleteLeave({ resource: "type", id: delId }));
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
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: C.bg, minHeight: "100%" }}>
      <Breadcrumbs sx={{ mb: 1.75, "& .MuiBreadcrumbs-li, & a": { fontSize: 12 } }}>
        <MuiLink
          component={RouterLink}
          underline="hover"
          to="/school"
          sx={{ display: "flex", alignItems: "center", gap: 0.5, color: C.muted }}
        >
          <HomeOutlined sx={{ fontSize: 15 }} /> Home
        </MuiLink>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: C.orange }}>Leave Type</Typography>
      </Breadcrumbs>

      <Fade in timeout={400}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "320px 1fr" },
            gap: 2,
            alignItems: "start",
          }}
        >
          {/* Left: form */}
          <Card sx={cardSx(editingId ? C.amber : C.indigo)}>
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <SectionHeader
                icon={<CategoryOutlined sx={{ fontSize: 18 }} />}
                color={editingId ? C.amber : C.indigo}
                soft={editingId ? C.amberSoft : C.indigoSoft}
                title={editingId ? "Edit leave type" : "Add leave type"}
                subtitle={editingId ? "Update the details and save" : "Create a new type of leave"}
              />

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={1.75}>
                  <Box>
                    <Label required>Leave Type Name</Label>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g. Casual Leave"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      sx={fieldSx}
                    />
                  </Box>

                  <Box>
                    <Label required>Short Code</Label>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="e.g. CL, SL, EL"
                      value={form.shortCode}
                      onChange={(e) => setForm((p) => ({ ...p, shortCode: e.target.value }))}
                      helperText="Saved in capital letters"
                      sx={fieldSx}
                    />
                  </Box>

                  <Box>
                    <Label>Description</Label>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      size="small"
                      placeholder="Short note about this leave (optional)"
                      value={form.description}
                      onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                      sx={fieldSx}
                    />
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
                    <Box>
                      <Label>Paid Leave</Label>
                      <FormControl fullWidth size="small" sx={fieldSx}>
                        <Select
                          value={form.paidLeave}
                          onChange={(e) => setForm((p) => ({ ...p, paidLeave: e.target.value }))}
                          MenuProps={menuProps}
                        >
                          <MenuItem value="Yes">Yes</MenuItem>
                          <MenuItem value="No">No</MenuItem>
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
                title="Leave type list"
                subtitle={`Showing ${viewStatus.toLowerCase()} leave types`}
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
                <StatTile label="Total" value={filteredRecords.length} color={C.indigo} soft={C.indigoSoft} icon={<CategoryOutlined sx={{ fontSize: 17 }} />} />
                <StatTile label="Paid" value={paidCount} color={C.green} soft={C.greenSoft} icon={<PaidOutlined sx={{ fontSize: 17 }} />} />
                <StatTile label="Unpaid" value={unpaidCount} color={C.amber} soft={C.amberSoft} icon={<MoneyOffOutlined sx={{ fontSize: 17 }} />} />
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} mb={1.5}>
                {[
                  ["Search by name", nameSearch, setNameSearch],
                  ["Search by code", codeSearch, setCodeSearch],
                ].map(([ph, val, setVal]) => (
                  <TextField
                    key={ph}
                    size="small"
                    placeholder={ph}
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    sx={{ ...fieldSx, flex: 1, maxWidth: { sm: 240 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search sx={{ fontSize: 16, color: val ? C.orange : C.muted }} />
                        </InputAdornment>
                      ),
                      endAdornment: val ? (
                        <IconButton size="small" onClick={() => setVal("")} sx={{ p: 0.25 }}>
                          <Close sx={{ fontSize: 14 }} />
                        </IconButton>
                      ) : null,
                    }}
                  />
                ))}
              </Stack>

              <TableContainer sx={{ border: `1px solid ${C.line}`, borderRadius: R }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={thSx}>Name</TableCell>
                      <TableCell sx={thSx}>Code</TableCell>
                      <TableCell sx={thSx}>Description</TableCell>
                      <TableCell sx={thSx}>Paid</TableCell>
                      <TableCell sx={thSx}>Status</TableCell>
                      <TableCell sx={thSx}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                          <CircularProgress size={24} sx={{ color: C.orange }} />
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                          <InboxOutlined sx={{ fontSize: 34, color: C.indigo, opacity: 0.45, mb: 0.5 }} />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>No leave types found</Typography>
                          <Typography sx={{ fontSize: 11, color: C.muted }}>
                            Add one using the form, or change the filter.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((row) => {
                        const d = row.data || {};
                        const isActive = (row.status || "Active") === "Active";
                        const paid = (d.paidLeave || "Yes") === "Yes";
                        const [tc, ts] = tagColor(d.shortCode || d.name);
                        return (
                          <TableRow key={row._id} sx={rowSx}>
                            <TableCell sx={{ fontWeight: 600, color: C.ink }}>{d.name || "-"}</TableCell>
                            <TableCell>
                              {d.shortCode ? <Chip size="small" label={d.shortCode} sx={pill(tc, ts)} /> : "-"}
                            </TableCell>
                            <TableCell sx={{ color: C.muted, maxWidth: 220 }}>{d.description || "-"}</TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={paid ? "Paid" : "Unpaid"}
                                sx={paid ? pill(C.green, C.greenSoft) : pill(C.amber, C.amberSoft)}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" alignItems="center" spacing={0.5}>
                                <Switch
                                  size="small"
                                  checked={isActive}
                                  onChange={() =>
                                    dispatch(
                                      updateLeaveTypeStatus({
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
            <Typography sx={{ fontSize: 12 }}>This leave type will be deleted permanently. Continue?</Typography>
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