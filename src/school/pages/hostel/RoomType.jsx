import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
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
  Typography,
} from "@mui/material";
import {
  Close as CloseIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearHostelNotice,
  createHostel,
  deleteHostel,
  fetchHostel,
  updateHostel,
} from "../../../state/hostelSlice";

const ACCENT = "#7c3aed";
const ACCENT_HOVER = "#5b21b6";
const RESOURCE = "room-type";
const AMENITIES_OPTIONS = ["AC", "Non AC"];
const ROWS_PER_PAGE = 10;

const initialForm = {
  roomType: "",
  amenities: "",
  rent: "",
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: "4px",
    fontSize: "12.5px",
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: ACCENT,
    },
  },
};

const pageSx = {
  background: "linear-gradient(160deg, #f5f3ff 0%, #f8fafc 45%, #fff7ed 100%)",
  "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiTableCell-root": { fontSize: "12.5px" },
  "& .MuiCard-root": { borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #7c3aed", boxShadow: "0 4px 14px rgba(15,23,42,0.07)" },
  "& .MuiCardContent-root > p.MuiTypography-root:first-of-type": { color: "#5b21b6", background: "#f5f3ff", borderLeft: "4px solid #db2777", padding: "7px 10px", borderRadius: "3px", fontWeight: 700 },
  "& .MuiButton-root": { borderRadius: "4px", textTransform: "none", fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-contained": { color: "#fff", background: "linear-gradient(90deg, #7c3aed, #db2777)", "&:hover": { filter: "brightness(1.08)", transform: "translateY(-1px)" }, "&.Mui-disabled": { opacity: 0.55 } },
  "& .MuiOutlinedInput-root": { borderRadius: "4px", backgroundColor: "#fff", transition: "box-shadow .2s ease", "&:hover fieldset": { borderColor: "#7c3aed" }, "&.Mui-focused": { boxShadow: "0 0 0 3px #7c3aed22" } },
  "& .MuiTableContainer-root": { borderRadius: "4px" },
  "& .MuiTableHead-root .MuiTableCell-root": { background: "#7c3aed", color: "#fff", fontWeight: 700, borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": { backgroundColor: "#f5f3ff" },
  "& .MuiSwitch-switchBase.Mui-checked": { color: "#16a34a" },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16a34a" },
  "& .MuiPaginationItem-root": { borderRadius: "4px" },
  "& .MuiPaginationItem-root.Mui-selected": { backgroundColor: "#7c3aed", color: "#fff" },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important", transform: "none !important" } },
};

export default function RoomType() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.hostel || {});

  const records = recordsByResource[RESOURCE] || [];

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchText, setSearchText] = useState("");
  const [searchAnchor, setSearchAnchor] = useState(null);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchHostel(RESOURCE));
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const status = record.status || record.data?.status || "Active";
      if (status !== statusFilter) return false;
      if (searchText.trim()) {
        const name = String(record.data?.roomType || "").toLowerCase();
        if (!name.includes(searchText.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [records, statusFilter, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / ROWS_PER_PAGE));
  const paginatedRecords = useMemo(() => {
    const startIdx = (page - 1) * ROWS_PER_PAGE;
    return filteredRecords.slice(startIdx, startIdx + ROWS_PER_PAGE);
  }, [filteredRecords, page]);

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    setEditingRecord(null);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.roomType.trim()) nextErrors.roomType = "Room Type is required";
    if (!form.amenities) nextErrors.amenities = "Amenities is required";
    if (form.rent === "" || Number.isNaN(Number(form.rent)) || Number(form.rent) < 0) {
      nextErrors.rent = "Rent is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      roomType: form.roomType.trim(),
      amenities: form.amenities,
      rent: Number(form.rent),
      status: editingRecord?.status || "Active",
    };

    let result;
    if (editingRecord?._id) {
      result = await dispatch(
        updateHostel({ resource: RESOURCE, id: editingRecord._id, data: payload })
      );
    } else {
      result = await dispatch(
        createHostel({ resource: RESOURCE, data: payload })
      );
    }

    if (!result.error) {
      resetForm();
    }
  };

  const handleEdit = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      roomType: d.roomType || "",
      amenities: d.amenities || "",
      rent: d.rent ?? d.cost ?? "",
    });
    setErrors({});
  };

  const handleToggleStatus = async (record) => {
    const currentStatus = record.status || record.data?.status || "Active";
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateHostel({
        resource: RESOURCE,
        id: record._id,
        data: {
          ...(record.data || {}),
          status: nextStatus,
        },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteHostel({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: "#f3f5f9", minHeight: "calc(100vh - 64px)", ...pageSx }}>
      <Grid container spacing={2.5} alignItems="flex-start">
        {/* Left Card: ADD ROOM TYPE */}
        <Grid item xs={12} md={4}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "4px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
              backgroundColor: "#ffffff",
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Typography
                sx={{
                  color: ACCENT,
                  fontWeight: 600,
                  fontSize: "12.5px",
                  letterSpacing: "0.02em",
                  mb: 2,
                }}
              >
                {editingRecord ? "EDIT ROOM TYPE" : "ADD ROOM TYPE"}
              </Typography>

              <form onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  {/* Room Type */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Room Type
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Room Type"
                      value={form.roomType}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, roomType: e.target.value }));
                        if (errors.roomType) setErrors((prev) => ({ ...prev, roomType: "" }));
                      }}
                      error={Boolean(errors.roomType)}
                      helperText={errors.roomType}
                      sx={fieldSx}
                    />
                  </Box>

                  {/* Amenities */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Amenities
                    </Typography>
                    <FormControl fullWidth size="small" error={Boolean(errors.amenities)} sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.amenities}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, amenities: e.target.value }));
                          if (errors.amenities) setErrors((prev) => ({ ...prev, amenities: "" }));
                        }}
                        renderValue={(val) => {
                          if (!val) {
                            return <Typography sx={{ color: "#9ca3af", fontSize: "12.5px" }}>AC/Non AC</Typography>;
                          }
                          return val;
                        }}
                      >
                        {AMENITIES_OPTIONS.map((opt) => (
                          <MenuItem key={opt} value={opt}>
                            {opt}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.amenities && <FormHelperText>{errors.amenities}</FormHelperText>}
                    </FormControl>
                  </Box>

                  {/* Rent */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Rent
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      placeholder="Room Rent"
                      inputProps={{ min: 0 }}
                      value={form.rent}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, rent: e.target.value }));
                        if (errors.rent) setErrors((prev) => ({ ...prev, rent: "" }));
                      }}
                      error={Boolean(errors.rent)}
                      helperText={errors.rent}
                      sx={fieldSx}
                    />
                  </Box>
                </Stack>

                <Divider sx={{ my: 2.5, borderColor: "#f1f5f9" }} />

                <Stack direction="row" justifyContent="flex-end" spacing={1}>
                  {editingRecord && (
                    <Button
                      variant="outlined"
                      onClick={resetForm}
                      disabled={saving}
                      sx={{ textTransform: "none", borderRadius: "4px", fontSize: "12px" }}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    sx={{
                      backgroundColor: ACCENT,
                      "&:hover": { backgroundColor: ACCENT_HOVER },
                      textTransform: "none",
                      fontWeight: 500,
                      fontSize: "12px",
                      borderRadius: "4px",
                      px: 2.5,
                      boxShadow: "none",
                    }}
                  >
                    {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Card: ROOM TYPE LIST */}
        <Grid item xs={12} md={8}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "4px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
              backgroundColor: "#ffffff",
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              {/* Header */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2.25 }}
              >
                <Typography
                  sx={{
                    color: ACCENT,
                    fontWeight: 600,
                    fontSize: "12.5px",
                    letterSpacing: "0.02em",
                  }}
                >
                  ROOM TYPE LIST
                </Typography>

                <Button
                  variant="contained"
                  size="small"
                  onClick={() => {
                    setStatusFilter((prev) => (prev === "Active" ? "Inactive" : "Active"));
                    setPage(1);
                  }}
                  sx={{
                    backgroundColor: ACCENT,
                    "&:hover": { backgroundColor: ACCENT_HOVER },
                    textTransform: "none",
                    fontWeight: 500,
                    fontSize: "12px",
                    borderRadius: "4px",
                    px: 2,
                    py: 0.65,
                    boxShadow: "none",
                  }}
                >
                  {statusFilter === "Active" ? "Inactive" : "Active"}
                </Button>
              </Stack>

              {/* Table */}
              <TableContainer
                sx={{
                  border: "1px solid #e8ecf1",
                  borderRadius: "4px",
                  overflowX: "auto",
                }}
              >
                <Table size="small" sx={{ minWidth: 620 }}>
                  <TableHead>
                    <TableRow
                      sx={{
                        backgroundColor: "#f8fafc",
                        "& th": {
                          fontWeight: 600,
                          fontSize: "12.5px",
                          color: "#334155",
                          py: 1.5,
                          borderBottom: "1px solid #e8ecf1",
                          borderRight: "1px solid #f1f5f9",
                          whiteSpace: "nowrap",
                          "&:last-of-type": { borderRight: "none" },
                        },
                      }}
                    >
                      <TableCell sx={{ width: "26%" }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <span>Room Type</span>
                          <IconButton
                            size="small"
                            onClick={(e) => setSearchAnchor(e.currentTarget)}
                            sx={{ color: searchText ? "#fde047" : "#ffffff", p: 0.25 }}
                          >
                            <SearchIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ width: "20%" }}>Amenities</TableCell>
                      <TableCell sx={{ width: "16%" }}>Cost</TableCell>
                      <TableCell sx={{ width: "14%" }}>Status</TableCell>
                      <TableCell sx={{ width: "24%" }}>Action</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={28} sx={{ color: ACCENT }} />
                        </TableCell>
                      </TableRow>
                    ) : paginatedRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 7, borderBottom: "none" }}>
                          <Stack alignItems="center" spacing={1} sx={{ color: "#9ca3af" }}>
                            <InboxIcon sx={{ fontSize: 44, color: "#d1d5db" }} />
                            <Typography variant="body2" sx={{ color: "#9ca3af", fontSize: "12px" }}>
                              No Data
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRecords.map((record, index) => {
                        const d = record.data || {};
                        const isActive = (record.status || d.status || "Active") === "Active";

                        return (
                          <TableRow
                            key={record._id || index}
                            hover
                            sx={{
                              "& td": {
                                fontSize: "12px",
                                color: "#1e293b",
                                py: 1.35,
                                borderBottom: "1px solid #f1f5f9",
                              },
                            }}
                          >
                            <TableCell sx={{ fontWeight: 500 }}>{d.roomType || "-"}</TableCell>
                            <TableCell sx={{ color: "#475569" }}>{d.amenities || "-"}</TableCell>
                            <TableCell>{d.rent ?? d.cost ?? 0}</TableCell>
                            <TableCell>
                              <Switch
                                size="small"
                                checked={isActive}
                                onChange={() => handleToggleStatus(record)}
                                sx={{
                                  "& .MuiSwitch-switchBase.Mui-checked": { color: ACCENT },
                                  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                    backgroundColor: ACCENT,
                                  },
                                }}
                              />
                            </TableCell>
                            <TableCell>
                              <Stack direction="row" spacing={1}>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  onClick={() => handleEdit(record)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "12px",
                                    borderRadius: "3px",
                                    borderColor: "#93c5fd",
                                    color: "#2563eb",
                                    py: 0.25,
                                    px: 1.25,
                                    minWidth: "auto",
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                                  onClick={() => setDeleteTarget(record)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "12px",
                                    borderRadius: "3px",
                                    borderColor: "#db2777",
                                    color: "#ea580c",
                                    py: 0.25,
                                    px: 1.25,
                                    minWidth: "auto",
                                  }}
                                >
                                  Remove
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {filteredRecords.length > ROWS_PER_PAGE && (
                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, val) => setPage(val)}
                    size="small"
                    shape="rounded"
                    sx={{
                      "& .MuiPaginationItem-root.Mui-selected": {
                        backgroundColor: ACCENT,
                        color: "#ffffff",
                      },
                    }}
                  />
                </Stack>
              )}

              {/* Room Type Search Popover */}
              <Popover
                open={Boolean(searchAnchor)}
                anchorEl={searchAnchor}
                onClose={() => setSearchAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              >
                <Box sx={{ p: 1.5, width: 220 }}>
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Search Room Type..."
                    value={searchText}
                    onChange={(e) => {
                      setSearchText(e.target.value);
                      setPage(1);
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: "#94a3b8" }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Box>
              </Popover>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog PaperProps={{ sx: { borderRadius: "4px", borderTop: "4px solid #7c3aed" } }}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600 }}>Remove Room Type</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to remove{" "}
            <strong>{deleteTarget?.data?.roomType || "this room type"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            sx={{ textTransform: "none", boxShadow: "none" }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={4000}
        onClose={() => dispatch(clearHostelNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => dispatch(clearHostelNotice())}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={3000}
        onClose={() => dispatch(clearHostelNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => dispatch(clearHostelNotice())}
          variant="filled"
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}