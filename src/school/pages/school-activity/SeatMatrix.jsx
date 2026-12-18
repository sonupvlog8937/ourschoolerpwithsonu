import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button, FormControl, IconButton, MenuItem, Select,
  Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Save } from "@mui/icons-material";
import {
  fetchSeatMatrix, deleteSeatMatrixRow, saveSeatMatrixBulk, clearMessages,
  selectSeatMatrixState,
} from "../../../state/activitySeatMatrixSlice";
import {
  fetchDropdownOptions, selectDropdownOptions,
} from "../../../state/studentAdmissionSlice";
import {
  ActivityPage, TableMessageRow, useActivitySnackbar,
} from "./activityUi";

const STATUSES = ["Open", "Full", "Closed"];

/** Current academic session: April–March, e.g. "2025-26" */
const currentSession = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth(); // 0-11
  const start = m >= 3 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
};

const optLabel = (o) =>
  typeof o === "string" ? o : o?.name || o?.className || o?.label || "";

export default function SeatMatrix() {
  const dispatch = useDispatch();
  const { seatMatrixRows, loading, submitLoading, error, successMsg } =
    useSelector(selectSeatMatrixState);
  const dropdownOptions = useSelector(selectDropdownOptions);

  const session = currentSession();
  const [rows, setRows] = useState([]);
  const [dirty, setDirty] = useState(false);

  const { snackProps } = useActivitySnackbar(error, successMsg, () =>
    dispatch(clearMessages())
  );

  const load = useCallback(() => {
    dispatch(fetchSeatMatrix({ session }));
  }, [dispatch, session]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { dispatch(fetchDropdownOptions()); }, [dispatch]);

  // Sync fetched rows into editable local state
  useEffect(() => {
    setRows(
      (seatMatrixRows || []).map((r) => ({
        _id: r._id,
        className: r.className || "",
        section: r.section || "",
        totalSeats: r.totalSeats ?? "",
        filled: r.filled ?? "",
        status: r.status || "Open",
      }))
    );
    setDirty(false);
  }, [seatMatrixRows]);

  const updateRow = (index, key, value) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)));
    setDirty(true);
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { _id: null, className: "", section: "", totalSeats: "", filled: "", status: "Open" },
    ]);
    setDirty(true);
  };

  const removeRow = async (index) => {
    const row = rows[index];
    if (row?._id) {
      await dispatch(deleteSeatMatrixRow(row._id));
    }
    setRows((prev) => prev.filter((_, i) => i !== index));
    setDirty(true);
  };

  const saveAll = async () => {
    const payload = {
      session,
      rows: rows
        .filter((r) => r.className && r.section)
        .map((r) => ({
          ...(r._id ? { _id: r._id } : {}),
          className: r.className,
          section: r.section,
          totalSeats: Number(r.totalSeats) || 0,
          filled: Number(r.filled) || 0,
          status: r.status,
        })),
    };
    const result = await dispatch(saveSeatMatrixBulk(payload));
    if (!result.error) { setDirty(false); load(); }
  };

  const classes = dropdownOptions.classes || [];
  const sections = dropdownOptions.sections || [];

  const totals = rows.reduce(
    (acc, r) => ({
      seats: acc.seats + (Number(r.totalSeats) || 0),
      filled: acc.filled + (Number(r.filled) || 0),
      available: acc.available + Math.max((Number(r.totalSeats) || 0) - (Number(r.filled) || 0), 0),
    }),
    { seats: 0, filled: 0, available: 0 }
  );

  return (
    <ActivityPage
      title="Admission Seat Matrix"
      subtitle={`Session: ${session} — define available seats per class / section`}
      action={
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<Add />} onClick={addRow}>
            Add Row
          </Button>
          <Button
            variant="contained" color="error" startIcon={<Save />}
            onClick={saveAll} disabled={submitLoading || !dirty}
          >
            Save All
          </Button>
        </Stack>
      }
    >
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        {[
          ["Total Seats", totals.seats],
          ["Seats Filled", totals.filled],
          ["Seats Available", totals.available],
        ].map(([label, value]) => (
          <Typography key={label} variant="caption"
            sx={{
              px: 1.5, py: 0.5, borderRadius: 1, fontWeight: 700,
              border: "1px solid", borderColor: "divider", color: "text.secondary",
            }}>
            {label}: {value}
          </Typography>
        ))}
      </Stack>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Class</TableCell>
            <TableCell>Section</TableCell>
            <TableCell>Total Seats</TableCell>
            <TableCell>Filled</TableCell>
            <TableCell>Available</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableMessageRow
            colSpan={8}
            loading={loading && rows.length === 0}
            empty={!loading && rows.length === 0}
            emptyText="No seat matrix rows — click Add Row to begin"
          />
          {rows.map((row, i) => {
            const total = Number(row.totalSeats) || 0;
            const filled = Number(row.filled) || 0;
            const available = total - filled;
            return (
              <TableRow key={row._id || `new-${i}`} hover>
                <TableCell>{i + 1}</TableCell>
                <TableCell>
                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <Select
                      displayEmpty value={row.className}
                      onChange={(e) => updateRow(i, "className", e.target.value)}
                    >
                      <MenuItem value="">Select Class</MenuItem>
                      {classes.map((c) => (
                        <MenuItem key={optLabel(c)} value={optLabel(c)}>{optLabel(c)}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </TableCell>
                <TableCell>
                  <FormControl size="small" sx={{ minWidth: 110 }}>
                    <Select
                      displayEmpty value={row.section}
                      onChange={(e) => updateRow(i, "section", e.target.value)}
                    >
                      <MenuItem value="">Select</MenuItem>
                      {sections.map((s) => (
                        <MenuItem key={optLabel(s)} value={optLabel(s)}>{optLabel(s)}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </TableCell>
                <TableCell>
                  <TextField
                    size="small" type="number" sx={{ width: 100 }}
                    value={row.totalSeats}
                    onChange={(e) => updateRow(i, "totalSeats", e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <TextField
                    size="small" type="number" sx={{ width: 100 }}
                    value={row.filled}
                    onChange={(e) => updateRow(i, "filled", e.target.value)}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight={700}
                    color={available < 0 ? "error.main" : available === 0 ? "warning.main" : "success.main"}>
                    {row.totalSeats === "" ? "—" : available}
                  </Typography>
                </TableCell>
                <TableCell>
                  <FormControl size="small" sx={{ minWidth: 100 }}>
                    <Select
                      value={row.status}
                      onChange={(e) => updateRow(i, "status", e.target.value)}
                    >
                      {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </Select>
                  </FormControl>
                </TableCell>
                <TableCell align="right">
                  <Tooltip title="Remove row">
                    <IconButton size="small" color="error" onClick={() => removeRow(i)}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <Snackbar {...snackProps} />
    </ActivityPage>
  );
}
