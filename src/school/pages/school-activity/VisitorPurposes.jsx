import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  MenuItem, Select, FormControl, InputLabel, Snackbar, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit } from "@mui/icons-material";
import {
  fetchVisitorPurposes, createVisitorPurpose, updateVisitorPurpose,
  updateVisitorPurposeStatus, deleteVisitorPurpose, clearMessages,
  selectVisitorPurposeState,
} from "../../../state/activityVisitorPurposeSlice";
import {
  ActivityPage, AddButton, StatusChip, TableMessageRow, useActivitySnackbar,
} from "./activityUi";

const EMPTY_FORM = { purpose: "", description: "", status: "Active" };

export default function VisitorPurposes() {
  const dispatch = useDispatch();
  const { visitorPurposes, loading, submitLoading, error, successMsg } =
    useSelector(selectVisitorPurposeState);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchVisitorPurposes());
  }, [dispatch]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      purpose: row.purpose || "",
      description: row.description || "",
      status: row.status || "Active",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.purpose.trim()) return;
    const payload = { ...form, purpose: form.purpose.trim() };
    const result = editing
      ? await dispatch(updateVisitorPurpose({ id: editing._id, data: payload }))
      : await dispatch(createVisitorPurpose(payload));
    if (!result.error) { setDialogOpen(false); load(); }
  };

  const toggleStatus = async (row) => {
    const next = row.status === "Active" ? "Inactive" : "Active";
    await dispatch(updateVisitorPurposeStatus({ id: row._id, action: "status", data: { status: next } }));
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this visitor purpose?")) return;
    await dispatch(deleteVisitorPurpose(id));
    load();
  };

  return (
    <ActivityPage
      title="Visitor Purposes"
      subtitle="Manage purposes shown on the visitor check-in form"
      action={<AddButton label="Add Purpose" onClick={openAdd} />}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Purpose</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={5}
            loading={loading && visitorPurposes.length === 0}
            empty={!loading && visitorPurposes.length === 0}
          />
          {visitorPurposes.map((row, i) => (
            <TableRow key={row._id} hover>
              <TableCell>{i + 1}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{row.purpose}</TableCell>
              <TableCell sx={{ maxWidth: 320 }}>{row.description || "—"}</TableCell>
              <TableCell><StatusChip status={row.status} /></TableCell>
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
        <DialogTitle>{editing ? "Edit Visitor Purpose" : "Add Visitor Purpose"}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth margin="dense" label="Purpose" required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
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
            disabled={submitLoading || !form.purpose.trim()}
          >
            {editing ? "Update" : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
