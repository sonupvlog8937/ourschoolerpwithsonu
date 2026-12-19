import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  MenuItem,
  Paper,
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
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import {
  createExam,
  deleteExam,
  fetchExam,
  fetchExamOptions,
  updateExam,
} from "../../../state/examSlice";
import { DeleteConfirmDialog, ExamNotices } from "./examShared";

const RESOURCE = "co-scholastic-area";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];
const NO_DATA_VALUE = "__no_data__";

export default function CoScholasticArea() {
  const dispatch = useDispatch();
  const records = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const loading = useSelector((s) => Boolean(s.exam?.loading?.[RESOURCE]));
  const options = useSelector((s) => s.exam?.options || {});
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", gradingSystemId: "", gradingSystem: "" });
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchExam(RESOURCE));
    dispatch(fetchExamOptions());
  }, [dispatch]);

  const gradingOptions = useMemo(() => {
    const list = options?.coScholasticGrades || [];
    return list.map((g) => ({
      value: String(g.id || g.value || ""),
      label: g.name || g.label || "",
    }));
  }, [options]);

  const handleEdit = (rec) => {
    setEditing(rec);
    setForm({
      name: rec.name || "",
      description: rec.description || "",
      gradingSystemId: rec.gradingSystemId ? String(rec.gradingSystemId) : "",
      gradingSystem: rec.gradingSystem || "",
    });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ name: "", description: "", gradingSystemId: "", gradingSystem: "" });
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const name = String(form.name || "").trim();
    if (!name) {
      setFormError("Name is required.");
      return;
    }
    if (!form.gradingSystemId && !form.gradingSystem) {
      setFormError("Please select a Grading System.");
      return;
    }
    const found = gradingOptions.find((g) => g.value === form.gradingSystemId);
    const payload = {
      name,
      description: String(form.description || "").trim(),
      gradingSystemId: form.gradingSystemId || null,
      gradingSystem: found?.label || form.gradingSystem || "",
      status: editing?.status || "Active",
    };

    if (editing?._id) {
      await dispatch(updateExam({ resource: RESOURCE, id: editing._id, data: payload }));
    } else {
      await dispatch(createExam({ resource: RESOURCE, data: payload }));
    }
    handleCancel();
  };

  const handleToggleStatus = async (rec) => {
    const nextStatus = (rec.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateExam({
        resource: RESOURCE,
        id: rec._id,
        data: {
          name: rec.name || "",
          description: rec.description || "",
          gradingSystemId: rec.gradingSystemId || null,
          gradingSystem: rec.gradingSystem || "",
          status: nextStatus,
        },
      })
    );
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#f5f7ff 0%,#f8fafc 48%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      {/* Top Card: CO-SCHOLASTIC AREA */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e6e8f5",
          boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
          overflow: "hidden",
          mb: 2.5,
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography
            sx={{
              background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              mb: 2,
            }}
          >
            {editing ? "Edit Co-Scholastic Area" : "Co-Scholastic Area"}
          </Typography>

          {formError ? (
            <Alert severity="error" sx={{ mb: 2, fontSize: 12 }}>
              {formError}
            </Alert>
          ) : null}

          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr auto" },
              gap: 2,
              alignItems: "end",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Name
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(99,102,241,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#6366f1" },
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Description
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(139,92,246,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#8b5cf6" },
                  },
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                Select Grading System
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={form.gradingSystemId || ""}
                onChange={(e) => {
                  const id = e.target.value;
                  if (id === NO_DATA_VALUE) return;
                  const found = gradingOptions.find((g) => g.value === id);
                  setForm((p) => ({ ...p, gradingSystemId: id, gradingSystem: found?.label || "" }));
                }}
                SelectProps={{
                  displayEmpty: true,
                  renderValue: (selected) => {
                    if (!selected) {
                      return <span style={{ color: "#94a3b8" }}>Select Grading System</span>;
                    }
                    const found = gradingOptions.find((g) => g.value === selected);
                    return found?.label || form.gradingSystem || String(selected);
                  },
                  MenuProps: { PaperProps: { sx: { maxHeight: 280 } } },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px",
                    fontSize: 13,
                    bgcolor: "#fff",
                    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(20,184,166,0.14)" },
                    "&.Mui-focused fieldset": { borderColor: "#14b8a6" },
                  },
                }}
              >
                {gradingOptions.length > 0 ? (
                  [
                    <MenuItem key="__empty__" value="" sx={{ fontSize: 12.5, color: "#94a3b8" }}>
                      Select Grading System
                    </MenuItem>,
                    ...gradingOptions.map((g) => (
                      <MenuItem key={g.value} value={g.value} sx={{ fontSize: 12.5 }}>
                        {g.label}
                      </MenuItem>
                    )),
                  ]
                ) : (
                  <MenuItem disabled value={NO_DATA_VALUE} sx={{ justifyContent: "center", opacity: "1 !important" }}>
                    <Stack alignItems="center" spacing={0.5} sx={{ width: "100%", py: 1.5, color: "#94a3b8" }}>
                      <InboxOutlinedIcon sx={{ fontSize: 28, opacity: 0.6 }} />
                      <Typography sx={{ fontSize: 12 }}>No Data</Typography>
                    </Stack>
                  </MenuItem>
                )}
              </TextField>
            </Box>

            <Stack direction="row" spacing={1}>
              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                sx={{
                  background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                  "&:hover": {
                    background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                    boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                  },
                  textTransform: "none",
                  fontSize: 12.5,
                  fontWeight: 600,
                  px: 2.5,
                  height: 38,
                  borderRadius: "4px",
                  boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                }}
              >
                {saving ? "Saving..." : editing ? "Update" : "Submit"}
              </Button>
              {editing ? (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleCancel}
                  sx={{
                    textTransform: "none",
                    fontSize: 12.5,
                    height: 38,
                    borderRadius: "4px",
                    color: "#64748b",
                    borderColor: "#cbd5e1",
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* Bottom Card: CO-SCHOLASTIC AREAS LIST */}
      <Card
        elevation={0}
        sx={{
          borderRadius: "6px",
          border: "1px solid #e2f5f2",
          boxShadow: "0 4px 20px rgba(20,184,166,0.08)",
          overflow: "hidden",
        }}
      >
        <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#06b6d4,#10b981)" }} />
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography
            sx={{
              background: "linear-gradient(90deg,#0d9488,#06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: 800,
              fontSize: 13.5,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              mb: 2,
            }}
          >
            Co-Scholastic Areas List
          </Typography>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
              <CircularProgress size={26} sx={{ color: "#6366f1" }} />
            </Box>
          ) : (
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                border: "1px solid #e6e8f0",
                borderRadius: "4px",
                overflowX: "auto",
              }}
            >
              <Table size="small" sx={{ minWidth: 620 }}>
                <TableHead>
                  <TableRow sx={{ background: "linear-gradient(90deg,#f4f5ff,#f0fdfa)" }}>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Grading System</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {records.length > 0 ? (
                    records.map((row, index) => {
                      const isActive = (row.status || "Active") === "Active";
                      const dotColor = ACCENTS[index % ACCENTS.length];
                      return (
                        <TableRow key={row._id} hover sx={{ "&:hover": { bgcolor: "#f8fafc" } }}>
                          <TableCell sx={{ fontSize: 12.5, color: "#1e293b", fontWeight: 600 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  bgcolor: dotColor,
                                  flexShrink: 0,
                                }}
                              />
                              <span>{row.name}</span>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ fontSize: 12.5, color: "#475569" }}>
                            {row.description || ""}
                          </TableCell>
                          <TableCell sx={{ fontSize: 12.5, color: "#4f46e5", fontWeight: 500 }}>
                            {row.gradingSystem || "-"}
                          </TableCell>
                          <TableCell>
                            <Switch
                              size="small"
                              checked={isActive}
                              onChange={() => handleToggleStatus(row)}
                              sx={{
                                "& .MuiSwitch-switchBase.Mui-checked": { color: "#fff" },
                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                  backgroundColor: "#10b981",
                                  opacity: 1,
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.75}>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<EditOutlinedIcon sx={{ fontSize: 13 }} />}
                                onClick={() => handleEdit(row)}
                                sx={{
                                  textTransform: "none",
                                  fontSize: 11.5,
                                  py: 0.2,
                                  px: 1.2,
                                  minWidth: 0,
                                  borderRadius: "3px",
                                  color: "#4f46e5",
                                  borderColor: "#a5b4fc",
                                  bgcolor: "#eef2ff",
                                  "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                                onClick={() => setConfirmDelete(row)}
                                sx={{
                                  textTransform: "none",
                                  fontSize: 11.5,
                                  py: 0.2,
                                  px: 1.2,
                                  minWidth: 0,
                                  borderRadius: "3px",
                                  color: "#e11d48",
                                  borderColor: "#fda4af",
                                  bgcolor: "#fff1f2",
                                  "&:hover": { borderColor: "#e11d48", bgcolor: "#ffe4e6" },
                                }}
                              >
                                Remove
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5, color: "#94a3b8", fontSize: 12.5 }}>
                        No co-scholastic areas added yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          dispatch(deleteExam({ resource: RESOURCE, id: confirmDelete._id }));
          setConfirmDelete(null);
        }}
      />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}