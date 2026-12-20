import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Delete,
  GroupsOutlined,
  PeopleOutline,
  PowerSettingsNew,
  Search,
  WidgetsOutlined,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader, StatusPill } from "./communicateTheme";
import {
  clearHobbyGroupNotice,
  createHobbyGroupMember,
  deleteHobbyGroupMember,
  fetchHobbyGroupMembers,
  fetchHobbyGroupOptions,
  searchHobbyGroupStudents,
  updateHobbyGroupMemberStatus,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const PALETTE = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6"];
const COLORS = { student: "#6366f1", group: "#14b8a6", ok: "#10b981", danger: "#ef4444", warn: "#f59e0b", muted: "#64748b" };
const EMPTY_FORM = { groupId: "" };

// Same group name always gets the same color
const groupColor = (name) => {
  const text = String(name || "");
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) % 997;
  return PALETTE[hash % PALETTE.length];
};

const studentLabel = (student) => {
  if (!student) return "";
  return student.username ? `${student.username} - ${student.name}` : student.name || "";
};
const getData = (record) => record?.data || record || {};

// Table header: explicit gradient + white bold text so it stays readable over the shell theme
const headSx = (from, to) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "& fieldset": { borderColor: alpha(color, 0.35) },
    "&:hover fieldset": { borderColor: alpha(color, 0.7) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
  "& .MuiFormHelperText-root": { fontSize: 10.5, mx: 0.5 },
});

const tagSx = (color) => ({
  height: 19,
  fontSize: 10.5,
  fontWeight: 600,
  borderRadius: R,
  color,
  bgcolor: alpha(color, 0.12),
  border: `1px solid ${alpha(color, 0.3)}`,
});

const cardSx = (color) => ({
  borderRadius: R,
  border: `1px solid ${alpha(color, 0.25)}`,
  borderTop: `3px solid ${color}`,
  boxShadow: `0 6px 22px -14px ${alpha(color, 0.6)}`,
});

const btnBase = {
  textTransform: "none",
  fontSize: 11.5,
  fontWeight: 700,
  borderRadius: R,
  boxShadow: "none",
  transition: `all .25s ${EASE}`,
};

const gradientBtn = (from, to) => ({
  ...btnBase,
  color: "#fff !important",
  background: `linear-gradient(110deg,${from},${to})`,
  "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(to, 0.7)}`, filter: "brightness(1.06)", transform: "translateY(-1px)" },
  "&.Mui-disabled": { background: alpha(from, 0.4), color: "#fff !important" },
});

const StatBox = ({ icon, label, value, color }) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    sx={{ px: 1.25, py: 0.75, borderRadius: R, border: `1px solid ${alpha(color, 0.3)}`, bgcolor: alpha(color, 0.07), minWidth: 120 }}
  >
    <Box sx={{ color, display: "flex" }}>{icon}</Box>
    <Box>
      <Typography fontSize={15} fontWeight={800} color={color} lineHeight={1.1}>{value}</Typography>
      <Typography fontSize={10} color="#64748b">{label}</Typography>
    </Box>
  </Stack>
);

export default function HobbyGroupMembers() {
  useDocumentTitle("Hobby Group Members");
  const dispatch = useDispatch();
  const {
    hobbyGroupOptions,
    hobbyGroupOptionsLoading,
    hobbyGroupStudents,
    hobbyGroupStudentSearchLoading,
    hobbyGroupMembers,
    hobbyGroupMembersLoading,
    hobbyGroupMemberSaving,
    hobbyGroupMemberDeletingId,
    hobbyGroupError,
    hobbyGroupSuccess,
  } = useSelector((state) => state.communication);
  const [statusView, setStatusView] = useState("Active");
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [localError, setLocalError] = useState("");
  const [query, setQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("");

  useEffect(() => {
    dispatch(fetchHobbyGroupOptions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchHobbyGroupMembers(statusView));
  }, [dispatch, statusView]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(searchHobbyGroupStudents(studentSearch.trim()));
    }, 250);
    return () => clearTimeout(timer);
  }, [dispatch, studentSearch]);

  const groups = hobbyGroupOptions.groups || [];
  const studentOptions = useMemo(() => {
    if (!selectedStudent || hobbyGroupStudents.some((student) => student._id === selectedStudent._id)) {
      return hobbyGroupStudents;
    }
    return [selectedStudent, ...hobbyGroupStudents];
  }, [hobbyGroupStudents, selectedStudent]);

  // Group names that actually appear in the loaded list (for the filter)
  const listedGroupNames = useMemo(
    () => [...new Set(hobbyGroupMembers.map((record) => getData(record).groupName).filter(Boolean))].sort(),
    [hobbyGroupMembers]
  );

  const visibleMembers = useMemo(() => {
    const text = query.trim().toLowerCase();
    return hobbyGroupMembers.filter((record) => {
      const data = getData(record);
      if (groupFilter && data.groupName !== groupFilter) return false;
      if (!text) return true;
      return `${data.username || ""} ${data.studentName || data.name || ""} ${data.groupName || ""}`.toLowerCase().includes(text);
    });
  }, [hobbyGroupMembers, query, groupFilter]);

  const selectedGroupName = groups.find((group) => group._id === form.groupId)?.name;

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setSelectedStudent(null);
    setStudentSearch("");
    setLocalError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    if (!selectedStudent?._id || !form.groupId) {
      setLocalError("Select a student and a hobby group.");
      return;
    }
    try {
      await dispatch(createHobbyGroupMember({
        studentId: selectedStudent._id,
        groupId: form.groupId,
      })).unwrap();
      resetForm();
      await dispatch(fetchHobbyGroupMembers(statusView)).unwrap();
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const handleStatusToggle = async (record) => {
    const currentStatus = getData(record).status || record.status || "Active";
    const status = currentStatus === "Active" ? "Inactive" : "Active";
    try {
      await dispatch(updateHobbyGroupMemberStatus({ id: record._id, status })).unwrap();
      await dispatch(fetchHobbyGroupMembers(statusView)).unwrap();
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dispatch(deleteHobbyGroupMember(deleteTarget._id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // Keep the dialog open so the failed action can be retried.
    }
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearHobbyGroupNotice());
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#14b8a6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Student Hobby Groups"
              subtitle="Add students to hobby groups and manage their status"
              accent={ACCENT}
              icon={GroupsOutlined}
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<PeopleOutline sx={{ fontSize: 20 }} />} label={`${statusView} members`} value={hobbyGroupMembers.length} color={COLORS.student} />
              <StatBox icon={<GroupsOutlined sx={{ fontSize: 20 }} />} label="Groups in list" value={listedGroupNames.length} color={COLORS.group} />
              <StatBox icon={<WidgetsOutlined sx={{ fontSize: 20 }} />} label="Groups available" value={groups.length} color={COLORS.warn} />
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={2} alignItems="flex-start">
          {/* Form */}
          <Grid item xs={12} md={4} lg={3.5}>
            <Card sx={{ ...cardSx(ACCENT), position: { md: "sticky" }, top: { md: 12 } }}>
              <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                <Typography sx={{ color: "#c2410c", fontWeight: 700, fontSize: 13, mb: 1.75 }}>Add student to group</Typography>
                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={1.75}>
                    <Autocomplete
                      size="small"
                      options={studentOptions}
                      value={selectedStudent}
                      inputValue={studentSearch}
                      loading={hobbyGroupStudentSearchLoading}
                      getOptionLabel={studentLabel}
                      filterOptions={(options) => options}
                      isOptionEqualToValue={(option, value) => option._id === value._id}
                      noOptionsText={studentSearch.trim() ? "No students found" : "Type to search students"}
                      onChange={(_, student) => {
                        setSelectedStudent(student);
                        setStudentSearch(studentLabel(student));
                      }}
                      onInputChange={(_, value, reason) => {
                        setStudentSearch(value);
                        if (reason === "input" || reason === "clear") setSelectedStudent(null);
                      }}
                      slotProps={{ paper: { sx: { borderRadius: R, border: `1px solid ${alpha(COLORS.student, 0.3)}` } } }}
                      renderOption={(props, student) => {
                        const { key, ...optionProps } = props;
                        return (
                          <Box component="li" key={student._id || key} {...optionProps} sx={{ fontSize: 12 }}>
                            <Stack>
                              <Typography fontSize={12} fontWeight={700} color="#1e293b">{student.name}</Typography>
                              <Typography fontSize={10.5} color="text.secondary">
                                {[student.username, student.admissionNo].filter(Boolean).join(" · ")}
                              </Typography>
                            </Stack>
                          </Box>
                        );
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          required
                          label="Select Student"
                          placeholder="Search student by name or username"
                          sx={fieldSx(COLORS.student)}
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                              <>
                                <InputAdornment position="start"><Search sx={{ fontSize: 17, color: COLORS.student }} /></InputAdornment>
                                {params.InputProps.startAdornment}
                              </>
                            ),
                            endAdornment: (
                              <>
                                {hobbyGroupStudentSearchLoading ? <CircularProgress size={14} sx={{ color: COLORS.student }} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                    <TextField
                      fullWidth
                      select
                      required
                      size="small"
                      label="Group Name"
                      value={form.groupId}
                      onChange={(event) => setForm({ groupId: event.target.value })}
                      disabled={hobbyGroupOptionsLoading}
                      helperText={!hobbyGroupOptionsLoading && groups.length === 0 ? "No active hobby groups configured." : ""}
                      SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                      sx={fieldSx(COLORS.group)}
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}><em>Select Group</em></MenuItem>
                      {groups.map((group) => (
                        <MenuItem key={group._id} value={group._id} sx={{ fontSize: 12 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: "2px", bgcolor: groupColor(group.name), mr: 1 }} />
                          {group.name}
                        </MenuItem>
                      ))}
                    </TextField>

                    {/* Summary of what will be saved */}
                    {(selectedStudent || selectedGroupName) && (
                      <Box sx={{ p: 1, borderRadius: R, border: `1px dashed ${alpha(COLORS.student, 0.5)}`, bgcolor: alpha(COLORS.student, 0.05) }}>
                        <Typography fontSize={10.5} color="text.secondary" sx={{ mb: 0.5 }}>Will be added</Typography>
                        <Stack direction="row" flexWrap="wrap" gap={0.5}>
                          {selectedStudent && <Chip size="small" label={selectedStudent.name} sx={tagSx(COLORS.student)} />}
                          {selectedGroupName && <Chip size="small" label={selectedGroupName} sx={tagSx(groupColor(selectedGroupName))} />}
                        </Stack>
                      </Box>
                    )}

                    <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 1.25, borderTop: `1px dashed ${alpha(ACCENT, 0.4)}` }}>
                      {(selectedStudent || form.groupId) && (
                        <Button size="small" onClick={resetForm} disabled={hobbyGroupMemberSaving} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>
                          Clear
                        </Button>
                      )}
                      <Button
                        type="submit"
                        variant="contained"
                        size="small"
                        disabled={hobbyGroupMemberSaving || !selectedStudent || !form.groupId}
                        sx={gradientBtn("#f4511e", "#f59e0b")}
                      >
                        {hobbyGroupMemberSaving ? "Saving..." : "Add to group"}
                      </Button>
                    </Stack>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* List */}
          <Grid item xs={12} md={8} lg={8.5}>
            <Card sx={cardSx("#6366f1")}>
              <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} alignItems={{ md: "center" }} justifyContent="space-between" sx={{ mb: 1.75 }}>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={statusView}
                    onChange={(_, value) => value && setStatusView(value)}
                    sx={{
                      "& .MuiToggleButton-root": {
                        textTransform: "none",
                        fontSize: 11.5,
                        fontWeight: 700,
                        px: 1.75,
                        py: 0.5,
                        borderRadius: R,
                        color: COLORS.muted,
                        borderColor: alpha("#6366f1", 0.3),
                        transition: `all .2s ${EASE}`,
                      },
                      "& .MuiToggleButton-root.Mui-selected": { color: "#fff", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                      "& .MuiToggleButton-root.Mui-selected:hover": { filter: "brightness(1.06)", bgcolor: statusView === "Active" ? COLORS.ok : COLORS.danger },
                    }}
                  >
                    <ToggleButton value="Active">Active</ToggleButton>
                    <ToggleButton value="Inactive">Inactive</ToggleButton>
                  </ToggleButtonGroup>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                    <TextField
                      select
                      size="small"
                      label="Group"
                      value={groupFilter}
                      onChange={(event) => setGroupFilter(event.target.value)}
                      SelectProps={{ MenuProps: { PaperProps: { sx: { borderRadius: R } } } }}
                      sx={{ ...fieldSx(COLORS.group), minWidth: 160 }}
                    >
                      <MenuItem value="" sx={{ fontSize: 12 }}>All groups</MenuItem>
                      {listedGroupNames.map((name) => <MenuItem key={name} value={name} sx={{ fontSize: 12 }}>{name}</MenuItem>)}
                    </TextField>
                    <TextField
                      size="small"
                      placeholder="Search student or group"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      sx={{ ...fieldSx("#6366f1"), width: { xs: "100%", sm: 230 } }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#6366f1" }} /></InputAdornment>,
                      }}
                    />
                  </Stack>
                </Stack>

                {hobbyGroupMembersLoading ? (
                  <Stack spacing={1}>{[0, 1, 2, 3].map((row) => <Skeleton key={row} variant="rounded" height={42} sx={{ borderRadius: R }} />)}</Stack>
                ) : (
                  <TableContainer sx={{ border: `1px solid ${alpha("#6366f1", 0.3)}`, borderRadius: R, minHeight: 168, overflowX: "auto" }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={headSx("#6366f1", "#14b8a6")}>
                          <TableCell>Username</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Group Name</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell align="center">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {visibleMembers.length ? visibleMembers.map((record) => {
                          const data = getData(record);
                          const status = data.status || record.status || "Active";
                          const name = data.studentName || data.name || "-";
                          const color = groupColor(data.groupName);
                          return (
                            <TableRow
                              key={record._id}
                              hover
                              sx={{
                                transition: "background-color .15s",
                                "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                                "&:hover": { bgcolor: `${alpha("#6366f1", 0.06)} !important` },
                                "& td": { fontSize: 11.5, color: "#334155" },
                              }}
                            >
                              <TableCell>{data.username ? <Chip size="small" label={data.username} sx={tagSx(COLORS.student)} /> : "-"}</TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Avatar variant="rounded" sx={{ width: 24, height: 24, borderRadius: R, fontSize: 11, fontWeight: 700, bgcolor: alpha(color, 0.15), color }}>
                                    {String(name).charAt(0).toUpperCase()}
                                  </Avatar>
                                  <Typography fontSize={12} fontWeight={700} color="#1e293b">{name}</Typography>
                                </Stack>
                              </TableCell>
                              <TableCell>{data.groupName ? <Chip size="small" label={data.groupName} sx={tagSx(color)} /> : "-"}</TableCell>
                              <TableCell><StatusPill status={status} /></TableCell>
                              <TableCell align="center">
                                <Stack direction="row" justifyContent="center" spacing={0.5}>
                                  <Tooltip title={status === "Active" ? "Deactivate assignment" : "Activate assignment"}>
                                    <span>
                                      <IconButton
                                        size="small"
                                        aria-label={status === "Active" ? "Deactivate assignment" : "Activate assignment"}
                                        onClick={() => handleStatusToggle(record)}
                                        disabled={hobbyGroupMemberSaving}
                                        sx={{
                                          borderRadius: R,
                                          color: status === "Active" ? COLORS.warn : COLORS.ok,
                                          "&:hover": { bgcolor: alpha(status === "Active" ? COLORS.warn : COLORS.ok, 0.14) },
                                        }}
                                      >
                                        <PowerSettingsNew sx={{ fontSize: 17 }} />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                  <Tooltip title="Remove assignment">
                                    <span>
                                      <IconButton
                                        size="small"
                                        aria-label="Remove assignment"
                                        onClick={() => setDeleteTarget(record)}
                                        disabled={hobbyGroupMemberDeletingId === record._id}
                                        sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}
                                      >
                                        <Delete sx={{ fontSize: 17 }} />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          );
                        }) : (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 4, borderBottom: 0 }}>
                              <EmptyState
                                title="No Data"
                                hint={query || groupFilter ? "No member matches your search or group filter." : `No ${statusView.toLowerCase()} group members found.`}
                              />
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
                <Box sx={{ pt: 1.25, textAlign: "right" }}>
                  <Chip size="small" label={`${visibleMembers.length} members`} sx={tagSx(COLORS.muted)} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Remove from hobby group?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 12.5, color: "#475569" }}>
            Remove {getData(deleteTarget).studentName || "this student"} from {getData(deleteTarget).groupName || "the group"}?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleDelete}
            disabled={Boolean(hobbyGroupMemberDeletingId)}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(localError || hobbyGroupError || hobbyGroupSuccess)}
        autoHideDuration={4500}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={localError || hobbyGroupError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {localError || hobbyGroupError || hobbyGroupSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}