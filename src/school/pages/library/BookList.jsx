import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, Grid, IconButton, InputAdornment, Popover, Snackbar, Stack, Switch, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TableSortLabel, TextField, Tooltip, Typography,
} from "@mui/material";
import {
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { QRCodeCanvas } from "qrcode.react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearLibraryResourceNotice,
  createLibraryResource,
  deleteLibraryResource,
  fetchLibraryResource,
  updateLibraryResource,
} from "../../../state/libraryResourceSlice";

const ACCENT = "#9333ea";
const ACCENT_HOVER = "#7e22ce";
const RESOURCE = "book-list";

const initialForm = {
  accessionNo: "", title: "", genre: "", subject: "",
  publisherName: "", authorName: "", rackNo: "", price: "",
};

const fieldSx = {
  "& .MuiOutlinedInput-root, &.MuiOutlinedInput-root": {
    borderRadius: "4px",
    fontSize: "12.5px",
    backgroundColor: "#fff",
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${ACCENT}22` },
    "&.Mui-focused fieldset, &.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: ACCENT },
  },
};

const cardSx = {
  borderRadius: "4px",
  border: "1px solid #e2e8f0",
  borderTop: `3px solid ${ACCENT}`,
  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.07)",
};

const titleSx = {
  color: ACCENT_HOVER, fontWeight: 700, fontSize: "13px", background: "#f3e8ff",
  borderLeft: "4px solid #db2777", borderRadius: "3px", px: 1.25, py: 0.75,
};

const labelSx = { fontSize: "12px", fontWeight: 600, color: "#334155", mb: 0.6 };

const buttonSx = {
  textTransform: "none", fontWeight: 600, fontSize: "12px", borderRadius: "4px", px: 2.25,
  transition: "all .2s ease", "&:hover": { transform: "translateY(-1px)" },
};

const primarySx = {
  ...buttonSx,
  color: "#fff",
  background: `linear-gradient(90deg, ${ACCENT}, #db2777)`,
  "&.Mui-disabled": { opacity: 0.55, color: "#fff" },
};

export default function BookList() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.libraryResource || {});

  const records = recordsByResource[RESOURCE] || [];

  const [view, setView] = useState("list");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchQuery, setSearchQuery] = useState("");
  const [colFilters, setColFilters] = useState({
    accessionNo: "", title: "", genre: "", subject: "", publisherName: "", authorName: "",
  });
  const [searchPopover, setSearchPopover] = useState({ anchorEl: null, field: "" });
  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    dispatch(fetchLibraryResource({ resource: RESOURCE, params: { status: "Active" } }));
  }, [dispatch]);

  const handleSearch = (nextStatus = statusFilter) => {
    dispatch(
      fetchLibraryResource({
        resource: RESOURCE,
        params: { status: nextStatus, search: searchQuery.trim() || undefined },
      })
    );
  };

  const handleToggleStatusFilter = () => {
    const nextStatus = statusFilter === "Active" ? "Inactive" : "Active";
    setStatusFilter(nextStatus);
    handleSearch(nextStatus);
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const filteredAndSorted = useMemo(() => {
    const filtered = records.filter((record) => {
      const d = record.data || {};
      const status = record.status || d.status || "Active";
      if (status !== statusFilter) return false;
      return Object.entries(colFilters).every(
        ([key, val]) => !val.trim() || String(d[key] || "").toLowerCase().includes(val.trim().toLowerCase())
      );
    });

    if (!sortBy) return filtered;
    const read = (r) => (sortBy === "price" ? Number(r.data?.price || 0) : String(r.data?.[sortBy] || "").toLowerCase());
    return [...filtered].sort((a, b) => {
      const valA = read(a);
      const valB = read(b);
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [records, statusFilter, colFilters, sortBy, sortDir]);

  const openAddForm = () => {
    setEditingRecord(null);
    setForm(initialForm);
    setErrors({});
    setView("form");
  };

  const openEditForm = (record) => {
    const d = record.data || {};
    setEditingRecord(record);
    setForm({
      accessionNo: d.accessionNo || "",
      title: d.title || "",
      genre: d.genre || "",
      subject: d.subject || "",
      publisherName: d.publisherName || "",
      authorName: d.authorName || "",
      rackNo: d.rackNo || "",
      price: d.price ?? "",
    });
    setErrors({});
    setView("form");
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.accessionNo.trim()) nextErrors.accessionNo = "Book No. is required";
    if (form.price === "" || Number.isNaN(Number(form.price)) || Number(form.price) < 0) {
      nextErrors.price = "Book Price is required";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      accessionNo: form.accessionNo.trim(),
      title: form.title.trim(),
      genre: form.genre.trim(),
      subject: form.subject.trim(),
      publisherName: form.publisherName.trim(),
      authorName: form.authorName.trim(),
      rackNo: form.rackNo.trim(),
      price: Number(form.price),
      status: editingRecord?.status || "Active",
    };

    const result = await dispatch(
      editingRecord?._id
        ? updateLibraryResource({ resource: RESOURCE, id: editingRecord._id, data: payload })
        : createLibraryResource({ resource: RESOURCE, data: payload })
    );

    if (!result.error) {
      setView("list");
      setEditingRecord(null);
    }
  };

  const handleToggleBookStatus = async (record) => {
    const currentStatus = record.status || record.data?.status || "Active";
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    await dispatch(
      updateLibraryResource({
        resource: RESOURCE,
        id: record._id,
        data: { ...(record.data || {}), status: nextStatus },
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await dispatch(deleteLibraryResource({ resource: RESOURCE, id: deleteTarget._id }));
    setDeleteTarget(null);
  };

  const clearNotice = () => dispatch(clearLibraryResourceNotice());

  const renderSearchHeader = (label, fieldKey) => (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.5}>
      <span>{label}</span>
      <IconButton
        size="small"
        onClick={(e) => setSearchPopover({ anchorEl: e.currentTarget, field: fieldKey })}
        sx={{ color: colFilters[fieldKey] ? "#fde047" : "#fff", p: 0.25 }}
      >
        <SearchIcon sx={{ fontSize: 15 }} />
      </IconButton>
    </Stack>
  );

  const renderSortHeader = (label, key) => (
    <TableSortLabel
      active={sortBy === key}
      direction={sortBy === key ? sortDir : "asc"}
      onClick={() => handleSort(key)}
      sx={{ "&, &:hover, &.Mui-active, & .MuiTableSortLabel-icon": { color: "#fff !important" } }}
    >
      {label}
    </TableSortLabel>
  );

  const renderField = (label, key, placeholder = label, required = false, extra = {}) => (
    <Grid item xs={12} md={6}>
      <Typography sx={labelSx}>
        {required && <Box component="span" sx={{ color: "#ef4444", mr: 0.5 }}>*</Box>}
        {label}
      </Typography>
      <TextField
        fullWidth
        size="small"
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => {
          setForm((prev) => ({ ...prev, [key]: e.target.value }));
          if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
        }}
        error={Boolean(errors[key])}
        helperText={errors[key]}
        sx={fieldSx}
        {...extra}
      />
    </Grid>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, background: "linear-gradient(160deg, #f3e8ff 0%, #f8fafc 45%, #fff7ed 100%)", minHeight: "calc(100vh - 64px)" }}>
      {view === "list" ? (
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
              <Typography sx={titleSx}>BOOK LIST</Typography>
              <Stack direction="row" spacing={1.25}>
                <Button size="small" onClick={handleToggleStatusFilter} sx={{ ...buttonSx, color: "#c2410c", backgroundColor: "#ffedd5" }}>
                  {statusFilter === "Active" ? "Show Inactive" : "Show Active"}
                </Button>
                <Button size="small" variant="contained" onClick={openAddForm} sx={primarySx}>
                  + Add Book
                </Button>
              </Stack>
            </Stack>

            <Stack direction="row" alignItems="center" sx={{ mb: 2, maxWidth: 540 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search books by title, author, subject, etc."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "4px 0 0 4px",
                    fontSize: "12.5px",
                    height: 36,
                    backgroundColor: "#fff",
                    "&.Mui-focused fieldset": { borderColor: ACCENT },
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={() => handleSearch()}
                disabled={loading}
                sx={{ height: 36, minWidth: 46, borderRadius: "0 4px 4px 0", boxShadow: "none", backgroundColor: ACCENT, "&:hover": { backgroundColor: ACCENT_HOVER } }}
              >
                <SearchIcon fontSize="small" />
              </Button>
            </Stack>

            <TableContainer sx={{ border: "1px solid #e2e8f0", borderRadius: "4px", overflowX: "auto" }}>
              <Table size="small" sx={{ minWidth: 1080 }}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: ACCENT, "& th": { color: "#fff", fontWeight: 700, fontSize: "12px", py: 1.25, whiteSpace: "nowrap" } }}>
                    <TableCell>{renderSearchHeader("Accession No.", "accessionNo")}</TableCell>
                    <TableCell>{renderSearchHeader("Title", "title")}</TableCell>
                    <TableCell>{renderSearchHeader("Genre", "genre")}</TableCell>
                    <TableCell sx={{ width: 84 }}>Qr Code</TableCell>
                    <TableCell>{renderSearchHeader("Subject", "subject")}</TableCell>
                    <TableCell>{renderSearchHeader("Publisher Name", "publisherName")}</TableCell>
                    <TableCell>{renderSearchHeader("Author Name", "authorName")}</TableCell>
                    <TableCell>{renderSortHeader("Rack No.", "rackNo")}</TableCell>
                    <TableCell>{renderSortHeader("Price", "price")}</TableCell>
                    <TableCell sx={{ width: 90 }}>Status</TableCell>
                    <TableCell sx={{ width: 100 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
                        <CircularProgress size={30} sx={{ color: ACCENT }} />
                      </TableCell>
                    </TableRow>
                  ) : filteredAndSorted.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} align="center" sx={{ py: 8, borderBottom: "none" }}>
                        <Stack alignItems="center" spacing={1}>
                          <InboxIcon sx={{ fontSize: 42, color: "#d8b4fe" }} />
                          <Typography sx={{ color: "#64748b", fontSize: "12.5px" }}>No Data</Typography>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAndSorted.map((record, index) => {
                      const d = record.data || {};
                      const isActive = (record.status || d.status || "Active") === "Active";

                      return (
                        <TableRow
                          key={record._id || index}
                          hover
                          sx={{
                            "&:nth-of-type(even)": { backgroundColor: "#f8fafc" },
                            "& td": { fontSize: "12.5px", color: "#1e293b", py: 1 },
                          }}
                        >
                          <TableCell sx={{ fontWeight: 600 }}>{d.accessionNo || "-"}</TableCell>
                          <TableCell>{d.title || "-"}</TableCell>
                          <TableCell>{d.genre || "-"}</TableCell>
                          <TableCell>
                            {d.accessionNo ? <QRCodeCanvas value={String(d.accessionNo)} size={34} /> : "-"}
                          </TableCell>
                          <TableCell>{d.subject || "-"}</TableCell>
                          <TableCell>{d.publisherName || "-"}</TableCell>
                          <TableCell>{d.authorName || "-"}</TableCell>
                          <TableCell>{d.rackNo || "-"}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{d.price ?? 0}</TableCell>
                          <TableCell>
                            <Switch size="small" color="success" checked={isActive} onChange={() => handleToggleBookStatus(record)} />
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5}>
                              <Tooltip title="Edit">
                                <IconButton size="small" onClick={() => openEditForm(record)} sx={{ color: "#2563eb", borderRadius: "4px", backgroundColor: "#eff6ff" }}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton size="small" onClick={() => setDeleteTarget(record)} sx={{ color: "#dc2626", borderRadius: "4px", backgroundColor: "#fef2f2" }}>
                                  <DeleteIcon fontSize="small" />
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

            <Popover
              open={Boolean(searchPopover.anchorEl)}
              anchorEl={searchPopover.anchorEl}
              onClose={() => setSearchPopover({ anchorEl: null, field: "" })}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
              <Box sx={{ p: 1.5, width: 220 }}>
                <TextField
                  size="small"
                  fullWidth
                  autoFocus
                  placeholder="Filter..."
                  value={colFilters[searchPopover.field] || ""}
                  onChange={(e) => setColFilters((prev) => ({ ...prev, [searchPopover.field]: e.target.value }))}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16, color: ACCENT }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={fieldSx}
                />
              </Box>
            </Popover>
          </CardContent>
        </Card>
      ) : (
        <Card elevation={0} sx={cardSx}>
          <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
            <Typography sx={{ ...titleSx, mb: 2.5 }}>BOOK DATABASE</Typography>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {renderField("Book No.", "accessionNo", "e.g. AP1", true)}
                {renderField("Book Title", "title")}
                {renderField("Book Genre", "genre")}
                {renderField("Book Subject", "subject")}
                {renderField("Book Publisher Name", "publisherName")}
                {renderField("Book Author Name", "authorName")}
                {renderField("Book Rack No.", "rackNo")}
                {renderField("Book Price", "price", "Book Price", true, { type: "number", inputProps: { min: 0 } })}
              </Grid>

              <Divider sx={{ my: 2.5 }} />

              <Stack direction="row" justifyContent="flex-end" spacing={1.25}>
                <Button variant="outlined" onClick={() => setView("list")} disabled={saving} sx={{ ...buttonSx, color: "#475569", borderColor: "#cbd5e1" }}>
                  Cancel
                </Button>
                <Button type="submit" variant="contained" disabled={saving} sx={primarySx}>
                  {saving ? "Submitting..." : editingRecord ? "Update" : "Submit"}
                </Button>
              </Stack>
            </form>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: "4px", borderTop: `4px solid ${ACCENT}` } }}
      >
        <DialogTitle sx={{ fontSize: "14px", fontWeight: 600 }}>Delete Book</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: "12.5px", color: "text.secondary" }}>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.data?.title || deleteTarget?.data?.accessionNo || "this book"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} sx={buttonSx}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleConfirmDelete} sx={buttonSx}>Delete</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error)} autoHideDuration={4000} onClose={clearNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" onClose={clearNotice} variant="filled">{error}</Alert>
      </Snackbar>
      <Snackbar open={Boolean(success)} autoHideDuration={3000} onClose={clearNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="success" onClose={clearNotice} variant="filled">{success}</Alert>
      </Snackbar>
    </Box>
  );
}