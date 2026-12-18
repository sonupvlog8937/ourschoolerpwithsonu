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
  Grid,
  MenuItem,
  Pagination,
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
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearHostelNotice,
  createHostel,
  deleteHostel,
  fetchHostelRoomsPageData,
  updateHostel,
} from "../../../state/hostelSlice";

const ACCENT = "#0d9488";
const ACCENT_HOVER = "#0f766e";
const RESOURCE = "rooms";
const ROWS_PER_PAGE = 10;

const initialForm = {
  hostelId: "",
  roomNumber: "",
  floor: "",
  roomTypeId: "",
  dormParentId: "",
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
  background: "linear-gradient(160deg, #f0fdfa 0%, #f8fafc 45%, #fff7ed 100%)",
  "& .MuiTypography-root, & .MuiButton-root, & .MuiInputBase-root, & .MuiTableCell-root": { fontSize: "12.5px" },
  "& .MuiCard-root": { borderRadius: "4px", border: "1px solid #e2e8f0", borderTop: "3px solid #0d9488", boxShadow: "0 4px 14px rgba(15,23,42,0.07)" },
  "& .MuiCardContent-root > p.MuiTypography-root:first-of-type": { color: "#0f766e", background: "#f0fdfa", borderLeft: "4px solid #65a30d", padding: "7px 10px", borderRadius: "3px", fontWeight: 700 },
  "& .MuiButton-root": { borderRadius: "4px", textTransform: "none", fontWeight: 600, transition: "all .2s ease" },
  "& .MuiButton-contained": { color: "#fff", background: "linear-gradient(90deg, #0d9488, #65a30d)", "&:hover": { filter: "brightness(1.08)", transform: "translateY(-1px)" }, "&.Mui-disabled": { opacity: 0.55 } },
  "& .MuiOutlinedInput-root": { borderRadius: "4px", backgroundColor: "#fff", transition: "box-shadow .2s ease", "&:hover fieldset": { borderColor: "#0d9488" }, "&.Mui-focused": { boxShadow: "0 0 0 3px #0d948822" } },
  "& .MuiTableContainer-root": { borderRadius: "4px" },
  "& .MuiTableHead-root .MuiTableCell-root": { background: "#0d9488", color: "#fff", fontWeight: 700, borderColor: "rgba(255,255,255,0.2)" },
  "& .MuiTableBody-root .MuiTableRow-root": { transition: "background-color .15s ease" },
  "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(even)": { backgroundColor: "#f8fafc" },
  "& .MuiTableBody-root .MuiTableRow-root:hover": { backgroundColor: "#f0fdfa" },
  "& .MuiSwitch-switchBase.Mui-checked": { color: "#16a34a" },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16a34a" },
  "& .MuiPaginationItem-root": { borderRadius: "4px" },
  "& .MuiPaginationItem-root.Mui-selected": { backgroundColor: "#0d9488", color: "#fff" },
  "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important", transform: "none !important" } },
};

export default function Rooms() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    staff = [],
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.hostel || {});

  const rooms = recordsByResource[RESOURCE] || [];
  const hostels = recordsByResource.hostels || [];
  const roomTypes = recordsByResource["room-type"] || [];

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchHostelRoomsPageData());
  }, [dispatch]);

  const filteredRecords = useMemo(
    () =>
      rooms.filter((record) => {
        const status = record.status || record.data?.status || "Active";
        return status === statusFilter;
      }),
    [rooms, statusFilter]
  );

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
    if (!String(form.roomNumber).trim()) nextErrors.roomNumber = "Room Number is required";
    if (!String(form.floor).trim()) nextErrors.floor = "Floor is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedHostel = hostels.find((h) => h._id === form.hostelId);
    const selectedRoomType = roomTypes.find((rt) => rt._id === form.roomTypeId);
    const selectedStaff = staff.find((s) => s._id === form.dormParentId);

    const payload = {
      hostelId: form.hostelId,
      hostelName: selectedHostel?.data?.hostelName || "",
      hostelType: selectedHostel?.data?.hostelType || selectedRoomType?.data?.amenities || "",
      roomNumber: String(form.roomNumber).trim(),
      floor: String(form.floor).trim(),
      roomTypeId: form.roomTypeId,
      roomTypeName: selectedRoomType?.data?.roomType || "",
      dormParentId: form.dormParentId,
      dormParentName: selectedStaff?.label || selectedStaff?.name || "",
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
      hostelId: d.hostelId || "",
      roomNumber: d.roomNumber || "",
      floor: d.floor || "",
      roomTypeId: d.roomTypeId || "",
      dormParentId: d.dormParentId || "",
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
        {/* Left Card: ADD HOSTEL ROOMS */}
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
                {editingRecord ? "EDIT HOSTEL ROOM" : "ADD HOSTEL ROOMS"}
              </Typography>

              <form onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  {/* Hostel Name */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      Hostel Name
                    </Typography>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.hostelId}
                        onChange={(e) => setForm((prev) => ({ ...prev, hostelId: e.target.value }))}
                        renderValue={(val) => {
                          if (!val) {
                            return <Typography sx={{ color: "#9ca3af", fontSize: "12.5px" }}>Name of hostel</Typography>;
                          }
                          return hostels.find((h) => h._id === val)?.data?.hostelName || val;
                        }}
                      >
                        <MenuItem value="">None</MenuItem>
                        {hostels.map((h) => (
                          <MenuItem key={h._id} value={h._id}>
                            {h.data?.hostelName || "Unnamed Hostel"}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Room Number */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Room Number
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Room Number"
                      value={form.roomNumber}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, roomNumber: e.target.value }));
                        if (errors.roomNumber) setErrors((prev) => ({ ...prev, roomNumber: "" }));
                      }}
                      error={Boolean(errors.roomNumber)}
                      helperText={errors.roomNumber}
                      sx={fieldSx}
                    />
                  </Box>

                  {/* Floor */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>
                      Floor
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Floor number"
                      value={form.floor}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, floor: e.target.value }));
                        if (errors.floor) setErrors((prev) => ({ ...prev, floor: "" }));
                      }}
                      error={Boolean(errors.floor)}
                      helperText={errors.floor}
                      sx={fieldSx}
                    />
                  </Box>

                  {/* Room type */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      Room type
                    </Typography>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.roomTypeId}
                        onChange={(e) => setForm((prev) => ({ ...prev, roomTypeId: e.target.value }))}
                        renderValue={(val) => {
                          if (!val) {
                            return <Typography sx={{ color: "#9ca3af", fontSize: "12.5px" }}>Room type</Typography>;
                          }
                          return roomTypes.find((rt) => rt._id === val)?.data?.roomType || val;
                        }}
                      >
                        <MenuItem value="">None</MenuItem>
                        {roomTypes.map((rt) => (
                          <MenuItem key={rt._id} value={rt._id}>
                            {rt.data?.roomType || "Unnamed Room Type"}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Dorm parent */}
                  <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#334155", mb: 0.6 }}>
                      Dorm parent
                    </Typography>
                    <FormControl fullWidth size="small" sx={fieldSx}>
                      <Select
                        displayEmpty
                        value={form.dormParentId}
                        onChange={(e) => setForm((prev) => ({ ...prev, dormParentId: e.target.value }))}
                        renderValue={(val) => {
                          if (!val) {
                            return <Typography sx={{ color: "#9ca3af", fontSize: "12.5px" }}>Staff login</Typography>;
                          }
                          return staff.find((s) => s._id === val)?.label || val;
                        }}
                      >
                        <MenuItem value="">None</MenuItem>
                        {staff.map((member) => (
                          <MenuItem key={member._id} value={member._id}>
                            {member.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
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

        {/* Right Card: HOSTELS LIST */}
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
                  HOSTELS LIST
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
                <Table size="small" sx={{ minWidth: 740 }}>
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
                      <TableCell>Hostel Name</TableCell>
                      <TableCell>Hostel Type</TableCell>
                      <TableCell>Room No.</TableCell>
                      <TableCell>Floor</TableCell>
                      <TableCell>Dorm Parent</TableCell>
                      <TableCell sx={{ width: 90 }}>Status</TableCell>
                      <TableCell sx={{ width: 160 }}>Action</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                          <CircularProgress size={28} sx={{ color: ACCENT }} />
                        </TableCell>
                      </TableRow>
                    ) : paginatedRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 7, borderBottom: "none" }}>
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
                            <TableCell sx={{ fontWeight: 500 }}>{d.hostelName || "-"}</TableCell>
                            <TableCell sx={{ color: "#475569" }}>{d.hostelType || "-"}</TableCell>
                            <TableCell>{d.roomNumber || "-"}</TableCell>
                            <TableCell>{d.floor || "-"}</TableCell>
                            <TableCell>{d.dormParentName || "-"}</TableCell>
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
                                    borderColor: "#65a30d",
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
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog PaperProps={{ sx: { borderRadius: "4px", borderTop: "4px solid #0d9488" } }}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600 }}>Remove Hostel Room</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to remove room{" "}
            <strong>{deleteTarget?.data?.roomNumber || "this room"}</strong>?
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