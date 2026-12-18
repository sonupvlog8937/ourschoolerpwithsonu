import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  MenuItem, Select, FormControl, InputLabel, Snackbar, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit } from "@mui/icons-material";
import {
  fetchComplaintTypes, createComplaintType, updateComplaintType,
  updateComplaintTypeStatus, deleteComplaintType, clearMessages,
  selectComplaintTypeState,
} from "../../../state/activityComplaintTypeSlice";
import {
  ActivityPage, AddButton, StatusChip, TableMessageRow, useActivitySnackbar,
} from "./activityUi";

const EMPTY_FORM = { name: "", description: "", status: "Active" };

export default function ComplaintType() {
  const dispatch = useDispatch();
  const { complaintTypes, loading, submitLoading, error, successMsg } =
    useSelector(selectComplaintTypeState);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchComplaintTypes());
  }, [dispatch]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({ name: row.name || "", description: row.description || "", status: row.status || "Active" });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    const payload = { ...form, name: form.name.trim() };
    const result = editing
      ? await dispatch(updateComplaintType({ id: editing._id, data: payload }))
      : await dispatch(createComplaintType(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const toggleStatus = async (row) => {
    const next = row.status === "Active" ? "Inactive" : "Active";
    await dispatch(updateComplaintTypeStatus({ id: row._id, action: "status", data: { status: next } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this complaint type?")) return;
    await dispatch(deleteComplaintType(id));
    load();
  };

  return (
    <ActivityPage
      title="Complaint Type"
      subtitle="Manage complaint categories used in the Complaint Book"
      action={<AddButton label="Add Complaint Type" onClick={openAdd} />}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={5}
            loading={loading && complaintTypes.length === 0}
            empty={!loading && complaintTypes.length === 0}
          />
          {complaintTypes.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
              <TableCell sx={{ maxWidth: 320 }}>{row.description || "—"}</TableCell>
              <TableCell>
                <StatusChip status={row.status} />
              </TableCell>
              <TableCell align="right">
                <Tooltip title={row.status === "Active" ? "Deactivate" : "Activate"}>
                  <IconButton size="small" onClick={() => toggleStatus(row)}>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        color: row.status === "Active" ? "success.main" : "text.secondary",
                      }}
                    >
                      {row.status === "Active" ? "Active" : "Inactive"}
                    </Typography>
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton size="small" color="primary" onClick={() => openEdit(row)}>
                    <Edit fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" color="error" onClick={() => handleDelete(row._id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit Complaint Type" : "Add Complaint Type"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth margin="dense" label="Name" required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            fullWidth margin="dense" label="Description" multiline minRows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <FormControl fullWidth margin="dense" size="small">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status" value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained" color="error" onClick={handleSave}
            disabled={submitLoading || !form.name.trim()}
          >
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
