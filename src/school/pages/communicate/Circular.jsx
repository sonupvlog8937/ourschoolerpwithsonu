import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Add,
  AttachFile,
  Campaign,
  Delete,
  FilterAltOff,
  PeopleOutline,
  Search,
  SchoolOutlined,
  ToggleOff,
  ToggleOn,
} from "@mui/icons-material";
import {
  clearCircularNotice,
  deleteCircular,
  fetchCircularOptions,
  searchCirculars,
  updateCircularStatus,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, EmptyState, PageHeader, StatusPill } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#0ea5e9";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  student: "#6366f1",
  staff: "#14b8a6",
  from: "#0ea5e9",
  to: "#8b5cf6",
  class: "#0ea5e9",
  section: "#14b8a6",
  ok: "#10b981",
  warn: "#f59e0b",
  danger: "#ef4444",
  muted: "#64748b",
  pink: "#ec4899",
};
const emptyFilters = { fromDate: "", toDate: "", classId: "", sectionId: "" };

// Table header: explicit gradient + white bold text so it stays readable over the shell theme
const headSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

// Expired / upcoming / running badge from the circular's date range
const periodStatus = (fromDate, toDate) => {
  const parse = (value) => {
    if (!value) return null;
    const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
    return year && month && day ? new Date(year, month - 1, day) : null;
  };
  const from = parse(fromDate);
  const to = parse(toDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (to && today > to) return { label: "Expired", color: COLORS.muted };
  if (from && today < from) return { label: "Upcoming", color: COLORS.from };
  if (from || to) return { label: "Running", color: COLORS.ok };
  return null;
};

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function Circular() {
  useDocumentTitle("Circular");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    circularOptions,
    circularOptionsLoading,
    circularRecords,
    circularLoading,
    circularUpdatingId,
    circularDeletingId,
    circularError,
    circularSuccess,
  } = useSelector((state) => state.communication);
  const [tab, setTab] = useState(location.state?.tab === "staff" ? "staff" : "student");
  const [status, setStatus] = useState("Active");
  const [filters, setFilters] = useState(emptyFilters);
  const [searchApplied, setSearchApplied] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchCircularOptions());
  }, [dispatch]);

  const classes = circularOptions.classes || [];
  const selectedClass = classes.find((classItem) => classItem._id === filters.classId);
  const sections = selectedClass?.sections || [];
  const rows = useMemo(() => {
    if (!searchApplied) return [];
    return circularRecords.filter((record) => (record.status || "Active") === status);
  }, [circularRecords, searchApplied, status]);

  const withLink = rows.filter((record) => record.attachmentUrl).length;
  const hasFilters = Object.values(filters).some(Boolean);
  const tabColor = tab === "student" ? COLORS.student : COLORS.staff;
  const audienceLabel = tab === "student" ? "Student" : "Staff";

  const setFilter = (key) => (event) => {
    const value = event.target.value;
    setSearchApplied(false);
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key === "classId" ? { sectionId: "" } : {}),
    }));
  };

  const handleSearch = () => {
    const query = {
      audience: tab,
      status,
      ...(filters.fromDate ? { fromDate: filters.fromDate } : {}),
      ...(filters.toDate ? { toDate: filters.toDate } : {}),
      ...(tab === "student" && filters.classId ? { classId: filters.classId } : {}),
      ...(tab === "student" && filters.sectionId ? { sectionId: filters.sectionId } : {}),
    };
    setSearchApplied(true);
    dispatch(searchCirculars(query));
  };

  const resetSearch = () => {
    setFilters(emptyFilters);
    setSearchApplied(false);
  };

  const changeTab = (_, value) => {
    setTab(value);
    setFilters(emptyFilters);
    setSearchApplied(false);
  };

  const changeStatus = (_, value) => {
    if (!value || value === status) return;
    setStatus(value);
    setSearchApplied(false);
  };

  const toggleStatus = async (record) => {
    const nextStatus = record.status === "Active" ? "Inactive" : "Active";
    try {
      await dispatch(updateCircularStatus({ id: record._id, status: nextStatus })).unwrap();
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteCircular(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // The Redux error is displayed in the page notification.
    }
  };

  const columnCount = tab === "student" ? 8 : 6;

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1400, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Circular"
              subtitle="Student and staff circulars"
              accent={ACCENT}
              icon={Campaign}
              actions={
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add sx={{ fontSize: 16 }} />}
                  onClick={() => navigate(`/school/communicate/circular/new/${tab}`, { state: { tab } })}
                  sx={gradientBtn("#f4511e", "#f59e0b")}
                >
                  Add {audienceLabel} Circular
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<Campaign sx={{ fontSize: 20 }} />} label={searchApplied ? `${status} circulars` : "Press Search to load"} value={searchApplied ? rows.length : "-"} color={tabColor} />
              <StatBox icon={<AttachFile sx={{ fontSize: 20 }} />} label="With link" value={searchApplied ? withLink : "-"} color={COLORS.to} />
              <StatBox
                icon={tab === "student" ? <SchoolOutlined sx={{ fontSize: 20 }} /> : <PeopleOutline sx={{ fontSize: 20 }} />}
                label="Audience"
                value={audienceLabel}
                color={COLORS.pink}
              />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx(tabColor)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Tabs
              value={tab}
              onChange={changeTab}
              sx={{
                minHeight: 36,
                mb: 1.75,
                borderBottom: `1px solid ${alpha("#94a3b8", 0.3)}`,
                "& .MuiTab-root": { minHeight: 36, px: 1.75, fontSize: 11.5, fontWeight: 700, textTransform: "none", color: COLORS.muted },
                "& .MuiTabs-indicator": { bgcolor: tabColor, height: 3, borderRadius: R },
              }}
            >
              <Tab
                value="student"
                icon={<SchoolOutlined sx={{ fontSize: 16 }} />}
                iconPosition="start"
                label="Student Circular"
                sx={{ "&.Mui-selected": { color: COLORS.student } }}
              />
              <Tab
                value="staff"
                icon={<PeopleOutline sx={{ fontSize: 16 }} />}
                iconPosition="start"
                label="Staff Circular"
                sx={{ "&.Mui-selected": { color: COLORS.staff } }}
              />
            </Tabs>

            {/* Filters */}
            <Grid container spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={tab === "student" ? 2.2 : 3}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="From Date"
                  value={filters.fromDate}
                  onChange={setFilter("fromDate")}
                  InputLabelProps={{ shrink: true }}
                  sx={fieldSx(COLORS.from)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={tab === "student" ? 2.2 : 3}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="To Date"
                  value={filters.toDate}
                  onChange={setFilter("toDate")}
                  InputLabelProps={{ shrink: true }}
                  sx={fieldSx(COLORS.to)}
                />
              </Grid>
              {tab === "student" && (
                <>
                  <Grid item xs={12} sm={6} md={2.2}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      label="Class"
                      value={filters.classId}
                      onChange={setFilter("classId")}
                      disabled={circularOptionsLoading}
                      SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                      sx={fieldSx(COLORS.class)}
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}>All Classes</MenuItem>
                      {classes.map((classItem) => (
                        <MenuItem key={classItem._id} value={classItem._id} sx={{ fontSize: 12 }}>{classItem.name}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md={2.2}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      label="Section"
                      value={filters.sectionId}
                      onChange={setFilter("sectionId")}
                      disabled={!filters.classId}
                      SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                      sx={fieldSx(COLORS.section)}
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}>All Sections</MenuItem>
                      {sections.map((section) => (
                        <MenuItem key={section._id} value={section._id} sx={{ fontSize: 12 }}>{section.name}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </>
              )}
              <Grid item xs={12} md={tab === "student" ? 3.2 : 6}>
                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Search sx={{ fontSize: 16 }} />}
                    onClick={handleSearch}
                    disabled={circularLoading}
                    sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), height: 34, flex: 1, minWidth: 90 }}
                  >
                    Search
                  </Button>
                  <Tooltip title="Reset filters">
                    <span>
                      <IconButton
                        size="small"
                        aria-label="Reset filters"
                        onClick={resetSearch}
                        disabled={!hasFilters && !searchApplied}
                        sx={{ borderRadius: R, height: 34, width: 34, color: COLORS.danger, border: `1px solid ${alpha(COLORS.danger, 0.4)}`, "&:hover": { bgcolor: alpha(COLORS.danger, 0.08) } }}
                      >
                        <FilterAltOff sx={{ fontSize: 17 }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={status}
                    onChange={changeStatus}
                    sx={{
                      "& .MuiToggleButton-root": {
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 700,
                        px: 1.25,
                        height: 34,
                        borderRadius: R,
                        color: COLORS.muted,
                        borderColor: alpha(ACCENT, 0.3),
                        transition: `all .2s ${EASE}`,
                      },
                      "& .MuiToggleButton-root.Mui-selected": { color: "#fff", bgcolor: status === "Active" ? COLORS.ok : COLORS.danger },
                      "& .MuiToggleButton-root.Mui-selected:hover": { filter: "brightness(1.06)", bgcolor: status === "Active" ? COLORS.ok : COLORS.danger },
                    }}
                  >
                    <ToggleButton value="Active">Active</ToggleButton>
                    <ToggleButton value="Inactive">Inactive</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              </Grid>
            </Grid>

            {circularLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(tabColor, 0.3)}`, borderRadius: R, overflowX: "auto", bgcolor: "#fff" }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={headSx(tabColor, "#0ea5e9")}>
                      <TableCell>Message</TableCell>
                      {tab === "student" && <TableCell>Class</TableCell>}
                      {tab === "student" && <TableCell>Section</TableCell>}
                      <TableCell>Attachment / Link</TableCell>
                      <TableCell>From Date</TableCell>
                      <TableCell>To Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!searchApplied ? (
                      <TableRow>
                        <TableCell colSpan={columnCount} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Search} title="Search circulars" hint="Set filters if needed, then press Search to view circulars." />
                        </TableCell>
                      </TableRow>
                    ) : rows.map((record) => {
                      const period = periodStatus(record.fromDate, record.toDate);
                      const isActive = record.status === "Active";
                      return (
                        <TableRow
                          key={record._id}
                          hover
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha(tabColor, 0.06)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155", verticalAlign: "top" },
                          }}
                        >
                          <TableCell sx={{ minWidth: 240, maxWidth: 380 }}>
                            <Typography
                              title={record.message}
                              sx={{
                                fontSize: 11.5,
                                lineHeight: 1.55,
                                color: "#1e293b",
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere",
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {record.message}
                            </Typography>
                          </TableCell>
                          {tab === "student" && <TableCell><Chip size="small" label={record.className || "All"} sx={tagSx(COLORS.class)} /></TableCell>}
                          {tab === "student" && <TableCell><Chip size="small" label={record.section || "All"} sx={tagSx(COLORS.section)} /></TableCell>}
                          <TableCell>
                            {record.attachmentUrl ? (
                              <Chip
                                size="small"
                                component="a"
                                clickable
                                href={record.attachmentUrl}
                                target="_blank"
                                rel="noreferrer"
                                icon={<AttachFile sx={{ fontSize: "13px !important", color: `${COLORS.to} !important` }} />}
                                label="View"
                                sx={tagSx(COLORS.to)}
                              />
                            ) : "-"}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {record.fromDate ? <Chip size="small" label={formatDate(record.fromDate)} sx={tagSx(COLORS.from)} /> : "-"}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              {record.toDate ? <Chip size="small" label={formatDate(record.toDate)} sx={tagSx(COLORS.to)} /> : "-"}
                              {period && <Chip size="small" label={period.label} sx={tagSx(period.color)} />}
                            </Stack>
                          </TableCell>
                          <TableCell><StatusPill status={record.status || "Active"} /></TableCell>
                          <TableCell align="center" sx={{ whiteSpace: "nowrap" }}>
                            <Tooltip title={isActive ? "Set inactive" : "Set active"}>
                              <span>
                                <IconButton
                                  size="small"
                                  aria-label={isActive ? "Set inactive" : "Set active"}
                                  disabled={circularUpdatingId === record._id}
                                  onClick={() => toggleStatus(record)}
                                  sx={{ borderRadius: R, color: isActive ? COLORS.ok : COLORS.muted, "&:hover": { bgcolor: alpha(isActive ? COLORS.ok : COLORS.muted, 0.14) } }}
                                >
                                  {isActive ? <ToggleOn sx={{ fontSize: 22 }} /> : <ToggleOff sx={{ fontSize: 22 }} />}
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <span>
                                <IconButton
                                  size="small"
                                  aria-label="Delete circular"
                                  disabled={circularDeletingId === record._id}
                                  onClick={() => setDeleteTarget(record)}
                                  sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}
                                >
                                  <Delete sx={{ fontSize: 17 }} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {searchApplied && !circularLoading && !rows.length && (
                      <TableRow>
                        <TableCell colSpan={columnCount} sx={{ py: 4, borderBottom: 0 }}>
                          <EmptyState icon={Campaign} title="No circulars found" hint="Try changing the filters or add a circular." />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            {searchApplied && (
              <Box sx={{ pt: 1.25, textAlign: "right" }}>
                <Chip size="small" label={`${rows.length} circulars`} sx={tagSx(COLORS.muted)} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete circular?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569", overflowWrap: "anywhere" }}>
            Delete this circular? “{String(deleteTarget?.message || "").slice(0, 90)}{String(deleteTarget?.message || "").length > 90 ? "…" : ""}”
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={confirmDelete}
            disabled={circularDeletingId === deleteTarget?._id}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(circularError || circularSuccess)}
        autoHideDuration={4500}
        onClose={() => dispatch(clearCircularNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={circularError ? "error" : "success"} variant="filled" onClose={() => dispatch(clearCircularNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {circularError || circularSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}