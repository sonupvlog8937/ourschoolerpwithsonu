import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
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
import {
  Clear as ClearIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  FilterAltOff as FilterOffIcon,
  FolderOpenOutlined as ResourceIcon,
  HourglassTopOutlined as PendingIcon,
  InboxOutlined as InboxIcon,
  MapOutlined as MapIcon,
  MenuBookOutlined as LessonIcon,
  RateReviewOutlined as ReviewIcon,
  Search as SearchIcon,
  ViewListOutlined as UnitIcon,
  WarningAmberOutlined as WarningIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCurriculumPlanningNotice,
  deleteCurriculumPlanning,
  fetchCurriculumPlanning,
  updateCurriculumPlanning,
} from "../../../state/curriculumPlanningSlice";

/* ---------- Theme ---------- */
const ACCENT = "#ef5a29";
const ACCENT_HOVER = "#d9481a";
const INDIGO = "#4f46e5";
const R = "3px";
const RESOURCE = "review-dashboard";
const REVIEW_STATUSES = ["Pending", "Approved", "Revision Requested", "Rejected"];
const PALETTE = ["#4f46e5", "#0d9488", "#db2777", "#d97706", "#0284c7", "#16a34a", "#7c3aed", "#ef5a29"];
const colorFor = (str) =>
  PALETTE[[...String(str || "")].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % PALETTE.length];

const statusColors = {
  Pending: "#d97706",
  Approved: "#16a34a",
  "Revision Requested": "#0284c7",
  Rejected: "#dc2626",
};

const softChip = (color) => ({
  height: 22,
  fontSize: 11.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  backgroundColor: `${color}14`,
  border: `1px solid ${color}33`,
  "& .MuiChip-label": { px: 1 },
});

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12.5,
    backgroundColor: "#fff",
    transition: "box-shadow .15s ease",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#cbd5e1" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94a3b8" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT, borderWidth: 1 },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACCENT}22` },
  },
};

const menuProps = {
  PaperProps: {
    sx: {
      borderRadius: R,
      mt: 0.5,
      border: "1px solid #e2e8f0",
      boxShadow: "0 8px 24px rgba(15,23,42,.12)",
      "& .MuiMenuItem-root": {
        fontSize: 12.5,
        minHeight: 32,
        "&.Mui-selected": { backgroundColor: `${ACCENT}14` },
        "&:hover": { backgroundColor: `${ACCENT}0d` },
      },
    },
  },
};

const primaryBtnSx = {
  backgroundColor: ACCENT,
  textTransform: "none",
  fontWeight: 600,
  fontSize: 12,
  borderRadius: R,
  px: 1.75,
  py: 0.6,
  boxShadow: "none",
  transition: "all .15s ease",
  "&:hover": { backgroundColor: ACCENT_HOVER, boxShadow: `0 3px 8px ${ACCENT}55` },
};

const outlineBtnSx = {
  textTransform: "none",
  fontSize: 12,
  fontWeight: 500,
  borderColor: "#cbd5e1",
  color: "#475569",
  borderRadius: R,
  px: 1.75,
  "&:hover": { borderColor: "#94a3b8", backgroundColor: "#f8fafc" },
};

const dialogPaperSx = {
  borderRadius: R,
  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.18)",
  overflow: "hidden",
};

const gradientBar = "linear-gradient(90deg, #ef5a29, #db2777, #4f46e5, #0d9488)";

const FilterPill = ({ label, count, color, active, onClick }) => (
  <Box
    component="button"
    type="button"
    onClick={onClick}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.75,
      px: 1.25,
      py: 0.5,
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "inherit",
      cursor: "pointer",
      borderRadius: R,
      border: `1px solid ${active ? color : "#e2e8f0"}`,
      backgroundColor: active ? color : "#fff",
      color: active ? "#fff" : "#475569",
      transition: "all .15s ease",
      "&:hover": { borderColor: color, backgroundColor: active ? color : `${color}12` },
    }}
  >
    {label}
    <Box
      component="span"
      sx={{
        fontSize: 11,
        px: 0.6,
        borderRadius: "2px",
        backgroundColor: active ? "rgba(255,255,255,.25)" : `${color}1f`,
        color: active ? "#fff" : color,
      }}
    >
      {count}
    </Box>
  </Box>
);

const PersonCell = ({ name }) => {
  if (!name) return "-";
  const color = colorFor(name);
  return (
    <Stack direction="row" spacing={0.9} alignItems="center">
      <Box
        sx={{
          width: 22,
          height: 22,
          borderRadius: R,
          display: "grid",
          placeItems: "center",
          fontSize: 10.5,
          fontWeight: 700,
          color: "#fff",
          backgroundColor: color,
          flexShrink: 0,
        }}
      >
        {String(name).trim().charAt(0).toUpperCase()}
      </Box>
      <span>{name}</span>
    </Stack>
  );
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export default function ReviewDashboard() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    summaryByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.curriculumPlanning || {});

  const records = recordsByResource[RESOURCE] || [];
  const summary = summaryByResource[RESOURCE] || {};

  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: "Pending", comments: "" });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchCurriculumPlanning(RESOURCE));
  }, [dispatch]);

  const getStatus = (record) => record.data?.status || record.status || "Pending";

  const statusCounts = useMemo(() => {
    const result = { all: records.length };
    REVIEW_STATUSES.forEach((status) => {
      result[status] = records.filter((record) => (record.data?.status || record.status || "Pending") === status).length;
    });
    return result;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((record) => {
      if (statusFilter && (record.data?.status || record.status || "Pending") !== statusFilter) return false;
      if (q) {
        const data = record.data || {};
        const hay = `${data.planType || ""} ${data.planId || ""} ${data.reviewer || ""} ${data.comments || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, search]);

  const hasFilters = Boolean(statusFilter || search.trim());
  const clearFilters = () => {
    setStatusFilter("");
    setSearch("");
  };

  const kpiCards = [
    { label: "Curriculum Maps", value: summary.curriculumMaps ?? 0, color: "#4f46e5", icon: MapIcon },
    { label: "Unit Plans", value: summary.unitPlans ?? 0, color: "#0d9488", icon: UnitIcon },
    { label: "Lesson Plans", value: summary.lessonPlans ?? 0, color: "#db2777", icon: LessonIcon },
    { label: "Pending Reviews", value: summary.pendingReviews ?? 0, color: "#d97706", icon: PendingIcon },
    { label: "Resources", value: summary.resources ?? 0, color: "#0284c7", icon: ResourceIcon },
  ];

  const openEditModal = (record) => {
    setEditTarget(record);
    setReviewForm({
      status: record.data?.status || record.status || "Pending",
      comments: record.data?.comments || "",
    });
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!editTarget?._id) return;

    const result = await dispatch(
      updateCurriculumPlanning({
        resource: RESOURCE,
        id: editTarget._id,
        data: {
          status: reviewForm.status,
          comments: reviewForm.comments.trim(),
          reviewDate: new Date().toISOString(),
        },
      })
    );

    if (!result.error) {
      setEditTarget(null);
      dispatch(fetchCurriculumPlanning(RESOURCE));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteCurriculumPlanning({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
    dispatch(fetchCurriculumPlanning(RESOURCE));
  };

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, backgroundColor: "#f1f5f9", minHeight: "calc(100vh - 64px)" }}>
      {/* Top 5 KPI Summary Cards */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Grid item xs={12} sm={6} md={2.4} key={card.label}>
              <Card
                elevation={0}
                sx={{
                  borderRadius: R,
                  border: "1px solid #e2e8f0",
                  borderTop: `3px solid ${card.color}`,
                  backgroundColor: "#ffffff",
                  boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
                  transition: "transform .15s ease, box-shadow .15s ease",
                  "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 16px ${card.color}26` },
                }}
              >
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography sx={{ fontSize: 11.5, color: "#64748b", mb: 0.5, fontWeight: 500 }}>
                        {card.label}
                      </Typography>
                      <Typography sx={{ fontSize: 22, fontWeight: 700, color: card.color, lineHeight: 1.1 }}>
                        {card.value}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: R,
                        display: "grid",
                        placeItems: "center",
                        color: card.color,
                        backgroundColor: `${card.color}14`,
                      }}
                    >
                      <Icon sx={{ fontSize: 19 }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Main Review Dashboard Card */}
      <Card
        elevation={0}
        sx={{
          borderRadius: R,
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05)",
          backgroundColor: "#ffffff",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <CardContent sx={{ p: { xs: 1.75, md: 2.5 }, "&:last-child": { pb: { xs: 1.75, md: 2.5 } } }}>
          {/* Header */}
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: R,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: `linear-gradient(135deg, ${INDIGO}, #db2777)`,
              }}
            >
              <ReviewIcon sx={{ fontSize: 18 }} />
            </Box>
            <Box>
              <Typography sx={{ color: "#1e293b", fontWeight: 700, fontSize: 14.5, lineHeight: 1.2 }}>
                Review Dashboard
              </Typography>
              <Typography sx={{ color: "#64748b", fontSize: 11.5 }}>
                Track and update the review status of every plan
              </Typography>
            </Box>
          </Stack>

          {/* Search + status pills */}
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={1.5}
            alignItems={{ xs: "stretch", lg: "center" }}
            justifyContent="space-between"
            sx={{ mb: 1.75 }}
          >
            <TextField
              size="small"
              placeholder="Search plan, reviewer, comments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ ...fieldSx, minWidth: { lg: 300 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch("")} edge="end">
                      <ClearIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <FilterPill label="All" count={statusCounts.all} color={INDIGO} active={statusFilter === ""} onClick={() => setStatusFilter("")} />
              {REVIEW_STATUSES.map((status) => (
                <FilterPill
                  key={status}
                  label={status}
                  count={statusCounts[status]}
                  color={statusColors[status]}
                  active={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                />
              ))}
              {hasFilters && (
                <Button
                  size="small"
                  onClick={clearFilters}
                  startIcon={<FilterOffIcon sx={{ fontSize: 15 }} />}
                  sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderRadius: R }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </Stack>

          {/* Table */}
          <TableContainer
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: R,
              overflowX: "auto",
              maxHeight: "calc(100vh - 380px)",
              minHeight: 200,
            }}
          >
            <Table size="small" stickyHeader sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow
                  sx={{
                    "& th": {
                      fontWeight: 700,
                      fontSize: 11.5,
                      letterSpacing: 0.3,
                      textTransform: "uppercase",
                      color: "#be185d",
                      backgroundColor: "#fdf2f8",
                      py: 1,
                      borderBottom: "2px solid #db2777",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell sx={{ width: 64 }}>S.No</TableCell>
                  <TableCell>Plan Type</TableCell>
                  <TableCell>Plan ID</TableCell>
                  <TableCell>Reviewer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Comments</TableCell>
                  <TableCell>Review Date</TableCell>
                  <TableCell sx={{ width: 100 }}>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={26} sx={{ color: ACCENT }} />
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7, borderBottom: "none" }}>
                      <Stack alignItems="center" spacing={1}>
                        <Box
                          sx={{
                            width: 52,
                            height: 52,
                            borderRadius: R,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: "#db277714",
                          }}
                        >
                          <InboxIcon sx={{ fontSize: 30, color: "#db2777" }} />
                        </Box>
                        <Typography sx={{ color: "#64748b", fontSize: 12.5 }}>
                          {hasFilters ? "No matching reviews" : "No Data"}
                        </Typography>
                        {hasFilters && (
                          <Button size="small" onClick={clearFilters} sx={{ textTransform: "none", fontSize: 12 }}>
                            Clear filters
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record, index) => {
                    const data = record.data || {};
                    const status = getStatus(record);
                    const statusColor = statusColors[status] || statusColors.Pending;

                    return (
                      <TableRow
                        key={record._id || index}
                        hover
                        sx={{
                          transition: "background-color .15s ease",
                          "&:nth-of-type(even)": { backgroundColor: "#fffafd" },
                          "&:hover": { backgroundColor: "#fdf2f8 !important" },
                          "& td": {
                            fontSize: 12.5,
                            color: "#1e293b",
                            py: 1,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        <TableCell sx={{ color: "#94a3b8 !important" }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {data.planType ? (
                            <Chip label={data.planType} size="small" sx={softChip(colorFor(data.planType))} />
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{data.planId || "-"}</TableCell>
                        <TableCell>
                          <PersonCell name={data.reviewer} />
                        </TableCell>
                        <TableCell>
                          <Chip label={status} size="small" sx={softChip(statusColor)} />
                        </TableCell>
                        <TableCell sx={{ color: "#475569 !important" }}>{data.comments || "-"}</TableCell>
                        <TableCell sx={{ color: "#475569 !important", whiteSpace: "nowrap" }}>
                          {formatDate(data.reviewDate || record.updatedAt)}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.25}>
                            <Tooltip title="Update Review">
                              <IconButton
                                size="small"
                                onClick={() => openEditModal(record)}
                                sx={{ color: INDIGO, borderRadius: R, "&:hover": { backgroundColor: `${INDIGO}14` } }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => setDeleteTarget(record)}
                                sx={{ color: "#dc2626", borderRadius: R, "&:hover": { backgroundColor: "#dc262614" } }}
                              >
                                <DeleteIcon sx={{ fontSize: 17 }} />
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

          {!loading && records.length > 0 && (
            <Typography sx={{ mt: 1, fontSize: 11.5, color: "#94a3b8" }}>
              Showing {filteredRecords.length} of {records.length} reviews
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Update Review Modal */}
      <Dialog
        open={Boolean(editTarget)}
        onClose={() => !saving && setEditTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: dialogPaperSx }}
      >
        <Box sx={{ height: 3, background: gradientBar }} />
        <form onSubmit={handleSaveReview}>
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 1.5,
              px: 2.5,
              fontSize: 14.5,
              fontWeight: 700,
              color: "#1e293b",
              backgroundColor: "#f8fafc",
              borderBottom: "1px solid #e2e8f0",
            }}
          >
            Update Review
            <IconButton size="small" onClick={() => !saving && setEditTarget(null)} sx={{ color: "#64748b", borderRadius: R }}>
              <CloseIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ px: 2.5, pt: "18px !important", pb: 1.5 }}>
            <Stack spacing={2}>
              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}>Status</Typography>
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <Select
                    value={reviewForm.status}
                    onChange={(e) => setReviewForm((prev) => ({ ...prev, status: e.target.value }))}
                    MenuProps={menuProps}
                    renderValue={(val) => (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box sx={{ width: 8, height: 8, borderRadius: "2px", backgroundColor: statusColors[val] }} />
                        <span>{val}</span>
                      </Stack>
                    )}
                  >
                    {REVIEW_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        <Box sx={{ width: 8, height: 8, borderRadius: "2px", backgroundColor: statusColors[status], mr: 1 }} />
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569", mb: 0.5 }}>Comments</Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  autoFocus
                  placeholder="Enter review comments"
                  value={reviewForm.comments}
                  onChange={(e) => setReviewForm((prev) => ({ ...prev, comments: e.target.value }))}
                  sx={fieldSx}
                />
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, pb: 2, pt: 1, gap: 1 }}>
            <Button variant="outlined" onClick={() => setEditTarget(null)} disabled={saving} sx={outlineBtnSx}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving} sx={primaryBtnSx}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: dialogPaperSx }}
      >
        <DialogTitle sx={{ fontSize: 14.5, fontWeight: 700, display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: R,
              display: "grid",
              placeItems: "center",
              backgroundColor: "#dc262614",
              color: "#dc2626",
            }}
          >
            <WarningIcon sx={{ fontSize: 18 }} />
          </Box>
          Delete Review
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Are you sure you want to delete this review record? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button variant="outlined" onClick={() => setDeleteTarget(null)} sx={outlineBtnSx}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", boxShadow: "none", fontSize: 12, fontWeight: 600, borderRadius: R }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearCurriculumPlanningNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearCurriculumPlanningNotice())}
          variant="filled"
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}