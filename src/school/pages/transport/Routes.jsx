import React, { useEffect, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Snackbar, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearTransportNotice, createTransport, deleteTransport, fetchTransport, updateTransport,
} from "../../../state/transportSlice";

const ACCENT = "#ef5a29";
const RESOURCE = "routes";
const RADIUS = "4px";
const COLORS = ["#2563eb", "#7c3aed", "#059669", "#db2777", "#d97706", "#0891b2"];

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS, fontSize: "12.5px", backgroundColor: "#fff",
    "&.Mui-focused fieldset": { borderColor: ACCENT },
  },
};
const btnSx = { textTransform: "none", fontSize: "12px", fontWeight: 600, borderRadius: RADIUS, boxShadow: "none" };
const solid = (c) => ({ ...btnSx, bgcolor: c, "&:hover": { bgcolor: c, filter: "brightness(.9)", boxShadow: "none" } });
const soft = (c) => ({ ...btnSx, color: c, bgcolor: `${c}14`, "&:hover": { bgcolor: `${c}29` } });
const panelSx = { bgcolor: "#fff", border: "1px solid #e2e8f0", borderRadius: RADIUS, p: 2 };

const getName = (r) => r?.data?.routeName || r?.data?.name || "";
const getStatus = (r) => r?.status || r?.data?.status || "Active";

export default function Routes() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {}, loading = false, saving = false, error = null, success = null,
  } = useSelector((state) => state.transport || {});
  const records = recordsByResource[RESOURCE] || [];

  const [routeName, setRouteName] = useState("");
  const [nameError, setNameError] = useState("");
  const [editingRecord, setEditingRecord] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchText, setSearchText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchTransport(RESOURCE));
  }, [dispatch]);

  const filtered = records.filter(
    (r) => getStatus(r) === statusFilter && getName(r).toLowerCase().includes(searchText.trim().toLowerCase())
  );
  const countOf = (status) => records.filter((r) => getStatus(r) === status).length;

  const resetForm = () => {
    setRouteName("");
    setNameError("");
    setEditingRecord(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = routeName.trim();
    if (!name) return setNameError("Route Name is required");
    const data = { routeName: name, status: editingRecord ? getStatus(editingRecord) : "Active" };
    const result = await dispatch(
      editingRecord?._id
        ? updateTransport({ resource: RESOURCE, id: editingRecord._id, data })
        : createTransport({ resource: RESOURCE, data })
    );
    if (!result.error) resetForm();
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setRouteName(getName(record));
    setNameError("");
  };

  const handleToggle = (record) =>
    dispatch(updateTransport({
      resource: RESOURCE,
      id: record._id,
      data: { routeName: getName(record), status: getStatus(record) === "Active" ? "Inactive" : "Active" },
    }));

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteTransport({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const clearNotice = () => dispatch(clearTransportNotice());

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      <Box sx={{ p: 2, mb: 1.5, borderRadius: RADIUS, color: "#fff", background: "linear-gradient(100deg, #4f46e5, #db2777 55%, #ef5a29)" }}>
        <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>Transport Routes</Typography>
        <Typography sx={{ fontSize: "12px", opacity: 0.9 }}>Route add, edit aur manage karein</Typography>
      </Box>

      <Box sx={{ display: "grid", gap: 1.5, alignItems: "start", gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" } }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ ...panelSx, borderTop: "3px solid #7c3aed" }}>
          <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#7c3aed", mb: 1.5 }}>
            {editingRecord ? "Edit Route" : "Add Route"}
          </Typography>
          <TextField
            fullWidth required size="small" label="Route Name" sx={fieldSx}
            value={routeName}
            onChange={(e) => { setRouteName(e.target.value); setNameError(""); }}
            error={Boolean(nameError)} helperText={nameError}
          />
          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2 }}>
            {editingRecord && (
              <Button sx={soft("#475569")} onClick={resetForm} disabled={saving}>Cancel</Button>
            )}
            <Button type="submit" variant="contained" disabled={saving} sx={solid(ACCENT)}>
              {saving ? "Saving..." : editingRecord ? "Update" : "Submit"}
            </Button>
          </Stack>
        </Box>

        <Box sx={{ ...panelSx, borderTop: "3px solid #2563eb", minWidth: 0 }}>
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
            <Stack direction="row" spacing={0.75}>
              {[["Active", "#059669"], ["Inactive", "#dc2626"]].map(([status, color]) => (
                <Button key={status} sx={statusFilter === status ? solid(color) : soft(color)} variant={statusFilter === status ? "contained" : "text"} onClick={() => setStatusFilter(status)}>
                  {status} ({countOf(status)})
                </Button>
              ))}
            </Stack>
            <TextField size="small" placeholder="Search Route Name" value={searchText} onChange={(e) => setSearchText(e.target.value)} sx={fieldSx} />
          </Stack>

          <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: RADIUS }}>
            <Table size="small" sx={{ minWidth: 420, "& td, & th": { fontSize: "12.5px" } }}>
              <TableHead sx={{ bgcolor: "#eef2ff" }}>
                <TableRow>
                  {["Route Name", "Status", "Action"].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, color: "#3730a3", py: 1.25 }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading || !filtered.length ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 6, color: "#64748b" }}>
                      {loading ? <CircularProgress size={28} sx={{ color: ACCENT }} /> : "No Data"}
                    </TableCell>
                  </TableRow>
                ) : filtered.map((record, index) => (
                  <TableRow key={record._id || index} hover>
                    <TableCell sx={{ fontWeight: 600, borderLeft: `3px solid ${COLORS[index % COLORS.length]}` }}>
                      {getName(record) || "-"}
                    </TableCell>
                    <TableCell>
                      <Switch size="small" color="success" checked={getStatus(record) === "Active"} onChange={() => handleToggle(record)} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75}>
                        <Button size="small" sx={soft("#2563eb")} onClick={() => handleEdit(record)}>Edit</Button>
                        <Button size="small" sx={soft("#dc2626")} onClick={() => setDeleteTarget(record)}>Remove</Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: RADIUS } }}>
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 700, color: "#dc2626" }}>Remove Route</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px" }}>
            Are you sure you want to remove <strong>{getName(deleteTarget) || "this route"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button sx={soft("#475569")} onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="contained" sx={solid("#dc2626")} onClick={handleDelete}>Remove</Button>
        </DialogActions>
      </Dialog>

      {[["error", error, 4000], ["success", success, 3000]].map(([severity, message, duration]) => (
        <Snackbar key={severity} open={Boolean(message)} autoHideDuration={duration} onClose={clearNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
          <Alert severity={severity} variant="filled" onClose={clearNotice} sx={{ borderRadius: RADIUS }}>{message}</Alert>
        </Snackbar>
      ))}
    </Box>
  );
}