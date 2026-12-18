import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fade,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Pagination,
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
  CheckCircleOutline,
  DeleteOutline,
  EditOutlined,
  InboxOutlined,
  PauseCircleOutline,
  Search,
  Add,
  Close,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  clearInventoryNotice,
  createInventory,
  deleteInventory,
  fetchInventory,
  updateInventory,
  updateItemCategoryStatus,
} from "../../../state/inventorySlice";

/* ---------- Theme tokens ---------- */
const ORANGE = "#f05a28";
const ORANGE_HOVER = "#d94b1c";
const BLUE = "#3b82f6";
const GREEN = "#10b981";
const RED = "#ef4444";
const PURPLE = "#8b5cf6";
const TEAL = "#14b8a6";
const PINK = "#ec4899";
const AMBER = "#f59e0b";

const RADIUS = "4px"; // kam rounded (sharp-ish) corners
const PAGE_SIZE = 10;
const AVATAR_COLORS = [BLUE, PURPLE, TEAL, PINK, AMBER, GREEN, ORANGE];

const FONT = {
  xs: 11,
  sm: 12,
  md: 12.5,
  lg: 13.5,
};

const getName = (rec) => rec?.data?.name || rec?.data?.categoryName || "-";
const colorFor = (text = "") => {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash + text.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const cardSx = (accent) => ({
  border: "1px solid #e5e7eb",
  borderTop: `3px solid ${accent}`,
  borderRadius: RADIUS,
  backgroundColor: "#fff",
  boxShadow: "0 1px 3px rgba(16,24,40,0.06)",
  transition: "box-shadow .25s ease, transform .25s ease",
  "&:hover": { boxShadow: "0 6px 18px rgba(16,24,40,0.09)" },
});

const headCellSx = {
  fontWeight: 600,
  fontSize: FONT.sm,
  color: "#fff",
  py: 1,
  borderBottom: "none",
};

export default function ItemCategory() {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.inventory);

  const [categoryName, setCategoryName] = useState("");
  const [nameError, setNameError] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewStatus, setViewStatus] = useState("Active"); // "Active" | "Inactive"
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setPage(1);
    dispatch(fetchInventory({ resource: "item-category", status: viewStatus }));
  }, [dispatch, viewStatus]);

  const filtered = useMemo(() => {
    const list = Array.isArray(records) ? records : [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => getName(r).toLowerCase().includes(q));
  }, [records, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedRecords = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setNameError("Item Category is required");
      inputRef.current?.focus();
      return;
    }
    setNameError("");

    if (editingRecord) {
      const res = await dispatch(
        updateInventory({
          resource: "item-category",
          id: editingRecord._id,
          data: { name: trimmed, categoryName: trimmed, status: editingRecord.status || "Active" },
        })
      );
      if (updateInventory.fulfilled.match(res)) {
        setEditingRecord(null);
        setCategoryName("");
      }
    } else {
      const res = await dispatch(
        createInventory({
          resource: "item-category",
          data: { name: trimmed, categoryName: trimmed, status: "Active" },
        })
      );
      if (createInventory.fulfilled.match(res)) {
        setCategoryName("");
        if (viewStatus !== "Active") setViewStatus("Active");
        inputRef.current?.focus();
      }
    }
  };

  const handleEdit = (rec) => {
    setEditingRecord(rec);
    setCategoryName(getName(rec) === "-" ? "" : getName(rec));
    setNameError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setCategoryName("");
    setNameError("");
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(updateItemCategoryStatus({ id: rec._id, status: nextStatus }));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteInventory({ resource: "item-category", id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const accent = editingRecord ? BLUE : ORANGE;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2.5 },
        background: "linear-gradient(180deg, #fff7f3 0%, #f5f7fa 220px)",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      {/* Breadcrumb */}
      <Breadcrumbs separator="/" aria-label="breadcrumb" sx={{ mb: 1.5, fontSize: FONT.sm }}>
        <MuiLink
          component={RouterLink}
          underline="hover"
          to="/school/dashboard"
          sx={{ color: BLUE, fontSize: FONT.sm, fontWeight: 500 }}
        >
          Home
        </MuiLink>
        <Typography color="text.secondary" fontSize={FONT.sm}>
          Inventory
        </Typography>
        <Typography sx={{ color: ORANGE, fontWeight: 600, fontSize: FONT.sm }}>Item Category</Typography>
      </Breadcrumbs>

      {/* Page banner */}
      <Box
        sx={{
          mb: 2,
          px: 2,
          py: 1.5,
          borderRadius: RADIUS,
          color: "#fff",
          background: `linear-gradient(105deg, ${ORANGE} 0%, ${PINK} 55%, ${PURPLE} 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: RADIUS,
              display: "grid",
              placeItems: "center",
              backgroundColor: "rgba(255,255,255,0.22)",
            }}
          >
            <CategoryOutlined sx={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>Item Category</Typography>
            <Typography sx={{ fontSize: FONT.sm, opacity: 0.9 }}>
              Apni inventory ki categories yahan add, edit aur manage karein
            </Typography>
          </Box>
        </Stack>
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: RADIUS,
            backgroundColor: "rgba(255,255,255,0.22)",
            fontSize: FONT.sm,
            fontWeight: 600,
          }}
        >
          {viewStatus}: {Array.isArray(records) ? records.length : 0}
        </Box>
      </Box>

      {/* Two-Column Layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "300px 1fr" },
          gap: 2,
          alignItems: "start",
        }}
      >
        {/* Left Card: form */}
        <Card elevation={0} sx={cardSx(accent)}>
          <Box sx={{ p: 2 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={0.75}>
                {editingRecord ? (
                  <EditOutlined sx={{ fontSize: 17, color: accent }} />
                ) : (
                  <Add sx={{ fontSize: 18, color: accent }} />
                )}
                <Typography sx={{ fontWeight: 700, fontSize: FONT.lg, color: accent, letterSpacing: 0.3 }}>
                  {editingRecord ? "EDIT ITEM CATEGORY" : "ADD ITEM CATEGORY"}
                </Typography>
              </Stack>
              {editingRecord ? (
                <Tooltip title="Edit cancel karein">
                  <IconButton size="small" onClick={handleCancelEdit}>
                    <Close sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              ) : null}
            </Stack>

            <form onSubmit={handleSubmit} noValidate>
              <Typography fontSize={FONT.sm} fontWeight={500} color="#374151" mb={0.5}>
                <Box component="span" sx={{ color: RED, mr: 0.5 }}>
                  *
                </Box>
                Item Category
              </Typography>
              <TextField
                fullWidth
                size="small"
                inputRef={inputRef}
                autoFocus
                placeholder="e.g. Stationery, Furniture..."
                value={categoryName}
                onChange={(e) => {
                  setCategoryName(e.target.value);
                  if (nameError) setNameError("");
                }}
                error={Boolean(nameError)}
                helperText={nameError || " "}
                InputProps={{ sx: { fontSize: FONT.md, borderRadius: RADIUS } }}
                FormHelperTextProps={{ sx: { fontSize: FONT.xs, mx: 0 } }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    transition: "box-shadow .2s ease",
                    "&.Mui-focused": { boxShadow: `0 0 0 3px ${accent}22` },
                    "&.Mui-focused fieldset": { borderColor: accent },
                  },
                }}
              />

              <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 0.5 }}>
                {editingRecord ? (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    sx={{
                      textTransform: "none",
                      fontSize: FONT.sm,
                      borderRadius: RADIUS,
                      color: "#374151",
                      borderColor: "#d1d5db",
                    }}
                  >
                    Cancel
                  </Button>
                ) : null}
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={saving}
                  startIcon={saving ? <CircularProgress size={12} color="inherit" /> : null}
                  sx={{
                    px: 2.25,
                    height: 32,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: FONT.sm,
                    borderRadius: RADIUS,
                    backgroundColor: accent,
                    boxShadow: "none",
                    transition: "all .2s ease",
                    "&:hover": {
                      backgroundColor: editingRecord ? "#2563eb" : ORANGE_HOVER,
                      boxShadow: `0 4px 10px ${accent}55`,
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                </Button>
              </Stack>
            </form>
          </Box>
        </Card>

        {/* Right Card: list */}
        <Card elevation={0} sx={cardSx(PURPLE)}>
          <Box sx={{ p: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <Typography sx={{ fontWeight: 700, fontSize: FONT.lg, color: PURPLE, letterSpacing: 0.3 }}>
                ITEM CATEGORY LIST
              </Typography>

              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  size="small"
                  placeholder="Search category..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  InputProps={{
                    sx: { fontSize: FONT.sm, height: 32, borderRadius: RADIUS, backgroundColor: "#fafafa" },
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ fontSize: 16, color: "#9ca3af" }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={() => setSearch("")}>
                          <Close sx={{ fontSize: 14 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{ width: { xs: "100%", sm: 200 } }}
                />

                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={viewStatus}
                  onChange={(_, val) => val && setViewStatus(val)}
                  sx={{
                    height: 32,
                    "& .MuiToggleButton-root": {
                      textTransform: "none",
                      fontSize: FONT.sm,
                      fontWeight: 600,
                      px: 1.5,
                      borderRadius: RADIUS,
                      color: "#6b7280",
                      transition: "all .2s ease",
                    },
                    "& .MuiToggleButton-root.Mui-selected[value='Active']": {
                      backgroundColor: GREEN,
                      color: "#fff",
                      "&:hover": { backgroundColor: "#0e9f74" },
                    },
                    "& .MuiToggleButton-root.Mui-selected[value='Inactive']": {
                      backgroundColor: RED,
                      color: "#fff",
                      "&:hover": { backgroundColor: "#dc2626" },
                    },
                  }}
                >
                  <ToggleButton value="Active">Active</ToggleButton>
                  <ToggleButton value="Inactive">Inactive</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            </Stack>

            <TableContainer sx={{ border: "1px solid #eef0f3", borderRadius: RADIUS }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: `linear-gradient(90deg, ${PURPLE}, ${BLUE})` }}>
                    <TableCell sx={headCellSx}>Item Category</TableCell>
                    <TableCell sx={{ ...headCellSx, width: 170 }}>Status</TableCell>
                    <TableCell sx={{ ...headCellSx, width: 120 }} align="center">
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                        <CircularProgress size={24} sx={{ color: ORANGE }} />
                      </TableCell>
                    </TableRow>
                  ) : pagedRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 6 }}>
                        <Stack alignItems="center" spacing={0.5}>
                          <InboxOutlined sx={{ fontSize: 40, color: "#cbd5e1" }} />
                          <Typography fontSize={FONT.sm} color="#9ca3af">
                            {search ? `"${search}" ke liye koi result nahi mila` : "No Data"}
                          </Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pagedRecords.map((rec) => {
                      const catName = getName(rec);
                      const isActive = (rec.status || "Active") === "Active";
                      const isEditing = editingRecord?._id === rec._id;
                      const avatarColor = colorFor(catName);
                      return (
                        <Fade in key={rec._id} timeout={300}>
                          <TableRow
                            hover
                            sx={{
                              transition: "background-color .2s ease",
                              backgroundColor: isEditing ? "#eff6ff" : "inherit",
                              "&:last-child td": { borderBottom: 0 },
                            }}
                          >
                            <TableCell sx={{ py: 0.9 }}>
                              <Stack direction="row" spacing={1.25} alignItems="center">
                                <Box
                                  sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "3px",
                                    display: "grid",
                                    placeItems: "center",
                                    fontSize: FONT.sm,
                                    fontWeight: 700,
                                    color: avatarColor,
                                    backgroundColor: `${avatarColor}1f`,
                                    border: `1px solid ${avatarColor}40`,
                                  }}
                                >
                                  {catName.charAt(0).toUpperCase()}
                                </Box>
                                <Typography sx={{ fontSize: FONT.md, fontWeight: 500, color: "#111827" }}>
                                  {catName}
                                </Typography>
                              </Stack>
                            </TableCell>

                            <TableCell sx={{ py: 0.5 }}>
                              <Stack direction="row" alignItems="center" spacing={0.5}>
                                <Tooltip title={isActive ? "Inactive karein" : "Active karein"}>
                                  <Switch
                                    size="small"
                                    checked={isActive}
                                    onChange={() => handleToggleStatus(rec)}
                                    sx={{
                                      "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                      "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                        backgroundColor: GREEN,
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                </Tooltip>
                                <Box
                                  sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.4,
                                    px: 0.8,
                                    py: 0.15,
                                    borderRadius: "3px",
                                    fontSize: FONT.xs,
                                    fontWeight: 600,
                                    color: isActive ? "#047857" : "#b91c1c",
                                    backgroundColor: isActive ? "#d1fae5" : "#fee2e2",
                                  }}
                                >
                                  {isActive ? (
                                    <CheckCircleOutline sx={{ fontSize: 12 }} />
                                  ) : (
                                    <PauseCircleOutline sx={{ fontSize: 12 }} />
                                  )}
                                  {isActive ? "Active" : "Inactive"}
                                </Box>
                              </Stack>
                            </TableCell>

                            <TableCell align="center" sx={{ py: 0.5 }}>
                              <Stack direction="row" spacing={0.75} justifyContent="center">
                                <Tooltip title="Edit">
                                  <IconButton
                                    size="small"
                                    onClick={() => handleEdit(rec)}
                                    sx={{
                                      borderRadius: "3px",
                                      color: BLUE,
                                      backgroundColor: "#eff6ff",
                                      transition: "all .2s ease",
                                      "&:hover": { backgroundColor: BLUE, color: "#fff" },
                                    }}
                                  >
                                    <EditOutlined sx={{ fontSize: 15 }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Remove">
                                  <IconButton
                                    size="small"
                                    onClick={() => setDeleteTarget(rec)}
                                    sx={{
                                      borderRadius: "3px",
                                      color: RED,
                                      backgroundColor: "#fef2f2",
                                      transition: "all .2s ease",
                                      "&:hover": { backgroundColor: RED, color: "#fff" },
                                    }}
                                  >
                                    <DeleteOutline sx={{ fontSize: 15 }} />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        </Fade>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {filtered.length > 0 ? (
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems="center"
                spacing={1}
                sx={{ mt: 1.5 }}
              >
                <Typography fontSize={FONT.xs} color="text.secondary">
                  Showing {rangeStart}-{rangeEnd} of {filtered.length}
                </Typography>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, val) => setPage(val)}
                  size="small"
                  shape="rounded"
                  sx={{
                    "& .MuiPaginationItem-root": { fontSize: FONT.sm, borderRadius: "3px" },
                    "& .MuiPaginationItem-root.Mui-selected": {
                      backgroundColor: PURPLE,
                      color: "#fff",
                      "&:hover": { backgroundColor: "#7c3aed" },
                    },
                  }}
                />
              </Stack>
            ) : null}
          </Box>
        </Card>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, borderTop: `3px solid ${RED}` } }}
      >
        <DialogTitle sx={{ fontSize: 14.5, fontWeight: 600, pb: 0.5 }}>Remove Item Category?</DialogTitle>
        <DialogContent>
          <Typography fontSize={FONT.md} color="text.secondary">
            Are you sure you want to remove <strong>{deleteTarget ? getName(deleteTarget) : "this category"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{ textTransform: "none", fontSize: FONT.sm, borderRadius: RADIUS, color: "#374151" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            sx={{ textTransform: "none", fontSize: FONT.sm, borderRadius: RADIUS, boxShadow: "none" }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error || success)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearInventoryNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={error ? "error" : "success"}
          onClose={() => dispatch(clearInventoryNotice())}
          variant="filled"
          sx={{ fontSize: FONT.sm, borderRadius: RADIUS }}
        >
          {error || success}
        </Alert>
      </Snackbar>
    </Box>
  );
}