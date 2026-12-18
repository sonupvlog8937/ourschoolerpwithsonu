import { useEffect, useState } from "react";
import { CommunicateShell, PageHeader, StatChips, StatusPill, FilterBar, EmptyState, accentFor, colorAt } from "./communicateTheme";
import { alpha } from "@mui/material/styles";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, Grid, IconButton, InputAdornment, InputLabel, MenuItem, Select, Skeleton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, Alert, Snackbar } from "@mui/material";
import { Add, Refresh, Close, Search, Delete, Visibility, Edit, Assignment, CalendarToday, AttachFile, Class as ClassIcon } from "@mui/icons-material";
import { fetchCommunication, createCommunication, deleteCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { fetchClassesForDropdown } from "../../../state/academicModuleSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const ACCENT = "#f59e0b";
const emptyForm = { title: "", description: "", class: "", subject: "", homework_date: "", submission_date: "", attachment: "", status: "Active" };
const toInputDate = (v) => (v ? new Date(v).toISOString().split("T")[0] : "");
const fmtDate = (v) => (v ? new Date(v).toLocaleDateString() : "-");

// Sample subjects - ideally should come from API
const subjects = [
  { _id: "1", subject_name: "Mathematics" },
  { _id: "2", subject_name: "Science" },
  { _id: "3", subject_name: "English" },
  { _id: "4", subject_name: "Hindi" },
  { _id: "5", subject_name: "Social Studies" },
  { _id: "6", subject_name: "Computer" },
];

function DateCell({ value }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.6}>
      <CalendarToday sx={{ fontSize: 14, color: "#94a3b8" }} />
      <span>{fmtDate(value)}</span>
    </Stack>
  );
}

function Detail({ label, color, children }) {
  return (
    <Box sx={{ pl: 1.25, borderLeft: `3px solid ${color}`, animation: "cmFadeUp .5s cubic-bezier(.22,1,.36,1) backwards" }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{label}</Typography>
      <Box sx={{ mt: 0.2 }}>{children}</Box>
    </Box>
  );
}

export default function Homework() {
  useDocumentTitle("Homework");
  const dispatch = useDispatch();
  const { records, loading, saving, error, success } = useSelector((state) => state.communication);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const classes = dropdownData.classes || [];

  const [openDialog, setOpenDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState({ open: false, homework: null });
  const [editingId, setEditingId] = useState(null);
  const [filterClass, setFilterClass] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const setField = (key, value) => setFormData((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    dispatch(fetchCommunication("homework"));
    dispatch(fetchClassesForDropdown());
  }, [dispatch]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch]);

  const handleOpenDialog = () => {
    setFormData({ ...emptyForm, homework_date: new Date().toISOString().split("T")[0] });
    setEditingId(null);
    setOpenDialog(true);
  };

  const handleEdit = (homework) => {
    setFormData({
      title: homework.title || "",
      description: homework.description || "",
      class: homework.class?._id || "",
      subject: homework.subject?._id || "",
      homework_date: toInputDate(homework.homework_date),
      submission_date: toInputDate(homework.submission_date),
      attachment: homework.attachment || "",
      status: homework.status || "Active",
    });
    setEditingId(homework._id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => { setOpenDialog(false); setEditingId(null); };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.class || !formData.subject) {
      alert("Please fill all required fields");
      return;
    }
    if (formData.submission_date && formData.homework_date && new Date(formData.submission_date) < new Date(formData.homework_date)) {
      alert("Submission date cannot be before homework date");
      return;
    }
    const payload = {
      title: formData.title,
      description: formData.description,
      classId: formData.class,
      subjectId: formData.subject,
      homework_date: formData.homework_date,
      submission_date: formData.submission_date,
      attachment: formData.attachment,
      status: formData.status,
    };
    if (editingId) {
      // Update logic - would need updateCommunication action
      console.log("Update homework:", editingId, payload);
    } else {
      dispatch(createCommunication({ resource: "homework", data: payload })).then((result) => {
        if (result.type.includes("fulfilled")) {
          handleCloseDialog();
          dispatch(fetchCommunication("homework"));
        }
      });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this homework?")) {
      dispatch(deleteCommunication({ resource: "homework", id })).then(() => dispatch(fetchCommunication("homework")));
    }
  };

  const isExpired = (submissionDate) => new Date(submissionDate) < new Date();
  const getDaysRemaining = (submissionDate) => Math.ceil((new Date(submissionDate) - new Date()) / (1000 * 60 * 60 * 24));

  const filteredRecords = records.filter((record) => {
    if (filterClass && record.class?._id !== filterClass) return false;
    if (filterStatus !== "all" && record.status?.toLowerCase() !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        record.title?.toLowerCase().includes(q) ||
        record.description?.toLowerCase().includes(q) ||
        record.subject?.subject_name?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const stats = {
    total: records.length,
    active: records.filter((r) => r.status?.toLowerCase() === "active").length,
    completed: records.filter((r) => r.status?.toLowerCase() === "completed").length,
    expired: records.filter((r) => r.status?.toLowerCase() === "expired" || isExpired(r.submission_date)).length,
  };

  const hw = viewDialog.homework;

  return (
    <CommunicateShell accent={ACCENT}>
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
          <PageHeader
            title="Homework Management"
            subtitle="Create and manage homework assignments"
            accent={ACCENT}
            icon={Assignment}
            actions={<>
              <Button variant="outlined" color="secondary" startIcon={<Refresh />} onClick={() => dispatch(fetchCommunication("homework"))}>Refresh</Button>
              <Button variant="contained" color="warning" startIcon={<Add />} onClick={handleOpenDialog}>Add Homework</Button>
            </>}
          />
          <StatChips items={[{ label: "Total homework", value: stats.total, color: "#6366f1" }, { label: "Active", value: stats.active, color: "#14b8a6" }, { label: "Completed", value: stats.completed, color: "#8b5cf6" }, { label: "Expired", value: stats.expired, color: "#f4512c" }]} />
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: { xs: 1.5, md: 2 }, "&:last-child": { pb: { xs: 1.5, md: 2 } } }}>
          <FilterBar>
            <TextField size="small" placeholder="Search homework..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} sx={{ minWidth: 220, flex: 1 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#8b95b3" }} /></InputAdornment> }} />
            <FormControl size="small" sx={{ minWidth: 170 }}>
              <InputLabel>Filter by Class</InputLabel>
              <Select value={filterClass} label="Filter by Class" onChange={(e) => setFilterClass(e.target.value)}>
                <MenuItem value="">All Classes</MenuItem>
                {classes.map((cls) => <MenuItem key={cls._id} value={cls._id}>{cls.class_text}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Status</InputLabel>
              <Select value={filterStatus} label="Status" onChange={(e) => setFilterStatus(e.target.value)}>
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
              </Select>
            </FormControl>
            <Chip size="small" color="primary" variant="outlined" label={`${filteredRecords.length} of ${records.length}`} sx={{ ml: "auto !important" }} />
          </FilterBar>

          {loading ? (
            <Stack gap={1} sx={{ py: 1 }}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} variant="rectangular" height={36} sx={{ opacity: 1 - i * 0.16 }} />)}</Stack>
          ) : (
            <TableContainer sx={{ border: "1px solid #e8ebf4", borderRadius: "6px", bgcolor: "#fff", maxHeight: "60vh", animation: "cmFadeUp .65s cubic-bezier(.22,1,.36,1) .25s backwards" }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Class</TableCell><TableCell>Subject</TableCell><TableCell>Title</TableCell><TableCell>Description</TableCell>
                    <TableCell>Homework Date</TableCell><TableCell>Submission Date</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredRecords.length > 0 ? filteredRecords.map((homework, index) => {
                    const daysRemaining = getDaysRemaining(homework.submission_date);
                    const subjectName = homework.subject?.subject_name || "N/A";
                    const sc = accentFor(subjectName);
                    return (
                      <TableRow key={homework._id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" gap={0.6}>
                            <ClassIcon sx={{ fontSize: 15, color: colorAt(index) }} />
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{homework.class?.class_text || "-"}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell><Chip size="small" label={subjectName} sx={{ bgcolor: alpha(sc, 0.12), color: sc, border: `1px solid ${alpha(sc, 0.3)}` }} /></TableCell>
                        <TableCell sx={{ maxWidth: 200 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{homework.title}</Typography>
                          {homework.attachment && <Chip size="small" icon={<AttachFile sx={{ fontSize: 13 }} />} label="Attachment" color="info" variant="outlined" sx={{ mt: 0.5, height: 18 }} />}
                        </TableCell>
                        <TableCell sx={{ maxWidth: 240 }}>
                          <Typography variant="body2" noWrap title={homework.description}>{homework.description}</Typography>
                        </TableCell>
                        <TableCell><DateCell value={homework.homework_date} /></TableCell>
                        <TableCell>
                          <DateCell value={homework.submission_date} />
                          {daysRemaining > 0 && daysRemaining <= 3 && <Chip size="small" color="warning" variant="outlined" label={`${daysRemaining} days left`} sx={{ mt: 0.5, height: 18 }} />}
                          {daysRemaining < 0 && <Chip size="small" color="error" variant="outlined" label="Expired" sx={{ mt: 0.5, height: 18 }} />}
                        </TableCell>
                        <TableCell><StatusPill status={homework.status || "Active"} /></TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title="View"><IconButton size="small" aria-label="View" onClick={() => setViewDialog({ open: true, homework })} sx={{ color: "#0ea5e9", bgcolor: alpha("#0ea5e9", 0.1), "&:hover": { bgcolor: alpha("#0ea5e9", 0.2) } }}><Visibility fontSize="small" /></IconButton></Tooltip>
                            <Tooltip title="Edit"><IconButton size="small" aria-label="Edit" onClick={() => handleEdit(homework)} sx={{ color: "#059669", bgcolor: alpha("#14b8a6", 0.12), "&:hover": { bgcolor: alpha("#14b8a6", 0.22) } }}><Edit fontSize="small" /></IconButton></Tooltip>
                            <Tooltip title="Delete"><IconButton size="small" aria-label="Delete" onClick={() => handleDelete(homework._id)} sx={{ color: "#e11d48", bgcolor: alpha("#e11d48", 0.09), "&:hover": { bgcolor: alpha("#e11d48", 0.18) } }}><Delete fontSize="small" /></IconButton></Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  }) : (
                    <TableRow><TableCell colSpan={8} align="center" sx={{ borderBottom: 0 }}><EmptyState icon={Assignment} title="No homework found" hint="Add Homework dabake naya assignment banao ya filters change karo." /></TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="md">
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {editingId ? "Edit" : "Add"} Homework
          <IconButton size="small" onClick={handleCloseDialog} sx={{ color: "#fff" }} aria-label="Close"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Class</InputLabel>
                <Select value={formData.class} label="Class" onChange={(e) => setField("class", e.target.value)}>
                  {classes.map((cls) => <MenuItem key={cls._id} value={cls._id}>{cls.class_text}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth size="small" required>
                <InputLabel>Subject</InputLabel>
                <Select value={formData.subject} label="Subject" onChange={(e) => setField("subject", e.target.value)}>
                  {subjects.map((s) => <MenuItem key={s._id} value={s._id}>{s.subject_name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}><TextField fullWidth size="small" required label="Homework Title" value={formData.title} onChange={(e) => setField("title", e.target.value)} /></Grid>
            <Grid item xs={12}><TextField fullWidth size="small" required multiline rows={4} label="Description" value={formData.description} onChange={(e) => setField("description", e.target.value)} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth size="small" required type="date" label="Homework Date" InputLabelProps={{ shrink: true }} value={formData.homework_date} onChange={(e) => setField("homework_date", e.target.value)} /></Grid>
            <Grid item xs={12} md={6}><TextField fullWidth size="small" required type="date" label="Submission Date" InputLabelProps={{ shrink: true }} value={formData.submission_date} onChange={(e) => setField("submission_date", e.target.value)} /></Grid>
            <Grid item xs={12} md={8}><TextField fullWidth size="small" label="Attachment URL (Optional)" placeholder="https://example.com/file.pdf" value={formData.attachment} onChange={(e) => setField("attachment", e.target.value)} /></Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={formData.status} label="Status" onChange={(e) => setField("status", e.target.value)}>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Expired">Expired</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={saving}>{saving ? "Saving..." : editingId ? "Update" : "Create"} Homework</Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialog.open} onClose={() => setViewDialog({ open: false, homework: null })} fullWidth maxWidth="sm">
        <DialogTitle>Homework Details</DialogTitle>
        <DialogContent>
          {hw && (
            <Grid container spacing={2}>
              <Grid item xs={6}><Detail label="Class" color="#6366f1"><Typography variant="body1" sx={{ fontWeight: 600 }}>{hw.class?.class_text || "N/A"}</Typography></Detail></Grid>
              <Grid item xs={6}><Detail label="Subject" color={accentFor(hw.subject?.subject_name)}><Chip size="small" label={hw.subject?.subject_name || "N/A"} /></Detail></Grid>
              <Grid item xs={12}><Divider /></Grid>
              <Grid item xs={12}><Detail label="Title" color="#0ea5e9"><Typography variant="body1" sx={{ fontWeight: 600 }}>{hw.title}</Typography></Detail></Grid>
              <Grid item xs={12}><Detail label="Description" color="#14b8a6"><Typography variant="body1">{hw.description}</Typography></Detail></Grid>
              <Grid item xs={6}><Detail label="Homework Date" color="#f59e0b"><Typography variant="body1">{fmtDate(hw.homework_date)}</Typography></Detail></Grid>
              <Grid item xs={6}><Detail label="Submission Date" color="#ec4899"><Typography variant="body1">{fmtDate(hw.submission_date)}</Typography></Detail></Grid>
              {hw.attachment && <Grid item xs={12}><Detail label="Attachment" color="#8b5cf6"><Button size="small" startIcon={<AttachFile />} href={hw.attachment} target="_blank" rel="noreferrer">View Attachment</Button></Detail></Grid>}
              <Grid item xs={6}><Detail label="Status" color="#22c55e"><StatusPill status={hw.status || "Active"} /></Detail></Grid>
              {hw.teacher && <Grid item xs={6}><Detail label="Teacher" color="#f4512c"><Typography variant="body1">{hw.teacher.name || "N/A"}</Typography></Detail></Grid>}
            </Grid>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewDialog({ open: false, homework: null })}>Close</Button></DialogActions>
      </Dialog>

      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}>
        <Alert severity={error ? "error" : "success"} onClose={() => dispatch(clearCommunicationNotice())}>{error || success}</Alert>
      </Snackbar>
    </CommunicateShell>
  );
}
