import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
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
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  createExam,
  deleteExam,
  fetchExam,
  updateExam,
} from "../../../state/examSlice";
import {
  DeleteConfirmDialog,
  ExamNotices,
} from "./examShared";

const RESOURCE = "common-type";
const ACCENTS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#06b6d4", "#8b5cf6"];

export default function CommonType() {
  const dispatch = useDispatch();
  const records = useSelector((s) => s.exam?.byResource?.[RESOURCE] || []);
  const loading = useSelector((s) => Boolean(s.exam?.loading?.[RESOURCE]));
  const pagination = useSelector(
    (s) => s.exam?.paginationByResource?.[RESOURCE] || { total: records.length, page: 1, limit: 10, totalPages: 1 }
  );
  const saving = useSelector((s) => s.exam?.saving);
  const error = useSelector((s) => s.exam?.error);
  const success = useSelector((s) => s.exam?.success);

  const [mode, setMode] = useState("list"); // "list" | "form"
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", weightage: "", description: "" });
  const [formError, setFormError] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadList = useCallback(() => {
    dispatch(
      fetchExam({
        resource: RESOURCE,
        params: {
          page,
          limit,
          status: showInactive ? "Inactive" : "Active",
          ...(search.trim() ? { search: search.trim() } : {}),
        },
      })
    );
  }, [dispatch, page, limit, showInactive, search]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", weightage: "", description: "" });
    setFormError("");
    setMode("form");
  };

  const openEdit = (record) => {
    setEditing(record);
    setForm({
      name: record.name || "",
      weightage: record.weightage ?? "",
      description: record.description || "",
    });
    setFormError("");
    setMode("form");
  };

  const handleBackToList = () => {
    setEditing(null);
    setForm({ name: "", weightage: "", description: "" });
    setFormError("");
    setMode("list");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const name = String(form.name || "").trim();
    const weightageStr = String(form.weightage ?? "").trim();
    if (!name) {
      setFormError("Common Type is required.");
      return;
    }
    if (!weightageStr || Number.isNaN(Number(weightageStr))) {
      setFormError("Valid Weightage is required.");
      return;
    }
    const payload = {
      name,
      weightage: Number(weightageStr),
      description: String(form.description || "").trim(),
      status: editing?.status || "Active",
    };

    if (editing?._id) {
      await dispatch(updateExam({ resource: RESOURCE, id: editing._id, data: payload }));
    } else {
      await dispatch(createExam({ resource: RESOURCE, data: payload }));
    }
    handleBackToList();
    loadList();
  };

  const handleToggleStatus = async (record) => {
    const nextStatus = (record.status || "Active") === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateExam({
        resource: RESOURCE,
        id: record._id,
        data: {
          name: record.name || "",
          weightage: Number(record.weightage ?? 0),
          description: record.description || "",
          status: nextStatus,
        },
      })
    );
    loadList();
  };

  const handleDelete = async () => {
    if (!confirmDelete?._id) return;
    await dispatch(deleteExam({ resource: RESOURCE, id: confirmDelete._id }));
    setConfirmDelete(null);
    loadList();
  };

  const total = pagination.total ?? records.length;
  const currentPage = pagination.page ?? page;
  const totalPages = pagination.totalPages ?? 1;
  const startRow = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endRow = Math.min(currentPage * limit, total);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#f5f7ff 0%,#f8fafc 50%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      {mode === "form" ? (
        /* COMMON TYPE ADD / EDIT VIEW */
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e6e8f5",
            boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              sx={{ mb: 3 }}
            >
              <Typography
                sx={{
                  background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                {editing ? "Edit Common Type" : "Common Type"}
              </Typography>

              <Button
                size="small"
                variant="outlined"
                startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
                onClick={handleBackToList}
                sx={{
                  textTransform: "none",
                  fontSize: 12,
                  borderRadius: "4px",
                  color: "#4f46e5",
                  borderColor: "#c7d2fe",
                  bgcolor: "#eef2ff",
                  "&:hover": { borderColor: "#4f46e5", bgcolor: "#e0e7ff" },
                }}
              >
                Back to List
              </Button>
            </Stack>

            {formError ? (
              <Alert severity="error" sx={{ mb: 2, fontSize: 12.5 }}>
                {formError}
              </Alert>
            ) : null}

            <Box component="form" onSubmit={handleSubmit}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2.5,
                  mb: 2.5,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                    Common Type
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter Common Type"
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
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    <Box component="span" sx={{ color: "#e11d48", mr: 0.4 }}>*</Box>
                    Weightage
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    placeholder="Enter Weightage"
                    value={form.weightage}
                    onChange={(e) => setForm((p) => ({ ...p, weightage: e.target.value }))}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "4px",
                        fontSize: 13,
                        bgcolor: "#fff",
                        "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(20,184,166,0.14)" },
                        "&.Mui-focused fieldset": { borderColor: "#14b8a6" },
                      },
                    }}
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2.5,
                  mb: 3,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                    Description
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    placeholder="Enter Description"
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
              </Box>

              <Box
                sx={{
                  borderTop: "1px solid #eef0f4",
                  pt: 2.25,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1.25,
                }}
              >
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleBackToList}
                  sx={{
                    textTransform: "none",
                    fontSize: 12.5,
                    borderRadius: "4px",
                    color: "#64748b",
                    borderColor: "#cbd5e1",
                  }}
                >
                  Cancel
                </Button>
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
                    px: 3,
                    borderRadius: "4px",
                    boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                  }}
                >
                  {saving ? "Saving..." : editing ? "Update" : "Submit"}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ) : (
        /* EXAM COMMON TYPES LIST VIEW */
        <Card
          elevation={0}
          sx={{
            borderRadius: "6px",
            border: "1px solid #e2f5f2",
            boxShadow: "0 4px 20px rgba(20,184,166,0.08)",
            overflow: "hidden",
          }}
        >
          <Box sx={{ height: 3, background: "linear-gradient(90deg,#14b8a6,#6366f1,#ec4899,#f59e0b)" }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
              sx={{ mb: 2.5 }}
            >
              <Typography
                sx={{
                  background: "linear-gradient(90deg,#0d9488,#6366f1)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  fontWeight: 800,
                  fontSize: 14,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                Exam Common Types
              </Typography>

              <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                  onClick={openCreate}
                  sx={{
                    background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                    "&:hover": {
                      background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
                      boxShadow: "0 5px 14px rgba(99,102,241,0.38)",
                    },
                    textTransform: "uppercase",
                    fontSize: 11.5,
                    fontWeight: 700,
                    px: 2,
                    borderRadius: "4px",
                    boxShadow: "0 3px 10px rgba(99,102,241,0.28)",
                  }}
                >
                  Add Common Type
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  startIcon={
                    showInactive ? (
                      <VisibilityOffIcon sx={{ fontSize: 15 }} />
                    ) : (
                      <VisibilityIcon sx={{ fontSize: 15 }} />
                    )
                  }
                  onClick={() => {
                    setShowInactive((v) => !v);
                    setPage(1);
                  }}
                  sx={{
                    background: showInactive
                      ? "linear-gradient(90deg,#10b981,#14b8a6)"
                      : "linear-gradient(90deg,#f59e0b,#f97316)",
                    "&:hover": { opacity: 0.92 },
                    textTransform: "none",
                    fontSize: 12,
                    fontWeight: 600,
                    px: 2,
                    borderRadius: "4px",
                    boxShadow: showInactive
                      ? "0 3px 10px rgba(16,185,129,0.28)"
                      : "0 3px 10px rgba(245,158,11,0.28)",
                  }}
                >
                  {showInactive ? "Active" : "Inactive"}
                </Button>
              </Box>
            </Stack>

            {showSearch ? (
              <Box sx={{ mb: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  autoFocus
                  placeholder="Search common type, description, weightage..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: "#6366f1" }} />
                      </InputAdornment>
                    ),
                    endAdornment: search ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSearch("");
                            setPage(1);
                          }}
                        >
                          <CloseIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "4px", fontSize: 12.5 } }}
                />
              </Box>
            ) : null}

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                <CircularProgress size={26} sx={{ color: "#6366f1" }} />
              </Box>
            ) : (
              <>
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
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span>Name</span>
                            <IconButton
                              size="small"
                              onClick={() => setShowSearch((v) => !v)}
                              sx={{ p: 0.25, color: showSearch ? "#6366f1" : "#64748b" }}
                            >
                              <SearchIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                          Description
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                          Weightage
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                          Status
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, fontSize: 12, color: "#334155", py: 1.25 }}>
                          Action
                        </TableCell>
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
                              <TableCell sx={{ fontSize: 12.5, fontWeight: 600, color: "#0f766e" }}>
                                {row.weightage ?? 0}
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
                                    onClick={() => openEdit(row)}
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
                            No {showInactive ? "inactive" : "active"} common types found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Dynamic Server-Backed Pagination */}
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1.5}
                  sx={{ mt: 2 }}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                      Showing {startRow}–{endRow} of {total}
                    </Typography>
                    <TextField
                      select
                      size="small"
                      value={limit}
                      onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(1);
                      }}
                      sx={{
                        minWidth: 70,
                        "& .MuiOutlinedInput-root": { fontSize: 12, borderRadius: "4px" },
                      }}
                    >
                      {[5, 10, 25, 50].map((opt) => (
                        <MenuItem key={opt} value={opt} sx={{ fontSize: 12 }}>
                          {opt}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Stack>

                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(_, val) => setPage(val)}
                    shape="rounded"
                    size="small"
                    sx={{
                      "& .MuiPaginationItem-root": {
                        borderRadius: "4px",
                        border: "1px solid #e2e8f0",
                        fontSize: 12,
                        fontWeight: 600,
                      },
                      "& .MuiPaginationItem-root.Mui-selected": {
                        background: "linear-gradient(90deg,#6366f1,#8b5cf6)",
                        color: "#fff",
                        borderColor: "transparent",
                      },
                    }}
                  />
                </Stack>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <DeleteConfirmDialog
        record={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
      />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}
