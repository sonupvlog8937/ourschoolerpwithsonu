import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  InputAdornment,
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
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Cake, CheckCircleOutline, PhoneDisabledOutlined, Search, Send } from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";
import {
  clearBirthdayNotice,
  fetchBirthdayStudents,
  sendBirthdayMessage,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  class: "#0ea5e9",
  section: "#14b8a6",
  roll: "#8b5cf6",
  dob: "#ec4899",
  contact: "#10b981",
  admission: "#f59e0b",
  danger: "#ef4444",
  muted: "#64748b",
};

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

const formatDate = (value) => {
  if (!value) return "-";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day).toLocaleDateString() : "-";
};

// Age the student turns today, when the year of birth is available
const turningAge = (value) => {
  const year = Number(String(value || "").slice(0, 4));
  const age = year ? new Date().getFullYear() - year : 0;
  return age > 0 && age < 100 ? age : null;
};

const Tag = ({ value, color }) => (value ? <Chip size="small" label={value} sx={tagSx(color)} /> : "-");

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

export default function Birthday() {
  useDocumentTitle("Student Birthday List");
  const dispatch = useDispatch();
  const {
    birthdayStudents,
    birthdayLoading,
    birthdaySending,
    birthdayError,
    birthdaySuccess,
  } = useSelector((state) => state.communication);
  const [selectedIds, setSelectedIds] = useState([]);
  const [query, setQuery] = useState("");
  const today = new Date();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  useEffect(() => {
    dispatch(fetchBirthdayStudents({ month, day }));
  }, [dispatch, month, day]);

  useEffect(() => {
    setSelectedIds([]);
  }, [birthdayStudents]);

  const selectableIds = useMemo(
    () => birthdayStudents.filter((student) => student.contact).map((student) => String(student._id)),
    [birthdayStudents]
  );
  const visibleStudents = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return birthdayStudents;
    return birthdayStudents.filter((student) => (
      `${student.name || ""} ${student.username || ""} ${student.admissionNo || ""} ${student.className || ""} ${student.section || ""} ${student.contact || ""}`
        .toLowerCase()
        .includes(text)
    ));
  }, [birthdayStudents, query]);
  const visibleSelectableIds = useMemo(
    () => visibleStudents.filter((student) => student.contact).map((student) => String(student._id)),
    [visibleStudents]
  );

  const allSelected = visibleSelectableIds.length > 0 && visibleSelectableIds.every((id) => selectedIds.includes(id));
  const partiallySelected = visibleSelectableIds.some((id) => selectedIds.includes(id)) && !allSelected;
  const withoutContact = birthdayStudents.length - selectableIds.length;

  const selectAll = (event) => {
    setSelectedIds((current) => (
      event.target.checked
        ? [...new Set([...current, ...visibleSelectableIds])]
        : current.filter((id) => !visibleSelectableIds.includes(id))
    ));
  };

  const selectStudent = (studentId, checked) => {
    setSelectedIds((current) => checked
      ? [...new Set([...current, String(studentId)])]
      : current.filter((id) => id !== String(studentId)));
  };

  const handleSend = async () => {
    if (!selectedIds.length) return;
    try {
      await dispatch(sendBirthdayMessage(selectedIds)).unwrap();
      setSelectedIds([]);
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const closeNotice = () => dispatch(clearBirthdayNotice());

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1500, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#ec4899", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="Student Birthday List"
              subtitle={`Birthdays today, ${today.toLocaleDateString(undefined, { day: "numeric", month: "long" })}. Select students and send wishes.`}
              accent={ACCENT}
              icon={Cake}
              actions={
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Send sx={{ fontSize: 16 }} />}
                  onClick={handleSend}
                  disabled={birthdaySending || selectedIds.length === 0}
                  sx={gradientBtn("#ec4899", "#f4511e")}
                >
                  {birthdaySending ? "Sending..." : "Send Birthday Message"}
                  {selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
                </Button>
              }
            />
            <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 1.75 }}>
              <StatBox icon={<Cake sx={{ fontSize: 20 }} />} label="Birthdays today" value={birthdayStudents.length} color={COLORS.dob} />
              <StatBox icon={<CheckCircleOutline sx={{ fontSize: 20 }} />} label="Selected" value={selectedIds.length} color={COLORS.contact} />
              <StatBox icon={<PhoneDisabledOutlined sx={{ fontSize: 20 }} />} label="No contact number" value={withoutContact} color={COLORS.danger} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={cardSx("#8b5cf6")}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} alignItems={{ sm: "center" }} justifyContent="space-between" sx={{ mb: 1.75 }}>
              <Typography sx={{ fontSize: 11.5, color: COLORS.muted }}>
                {withoutContact > 0
                  ? "Students without a contact number cannot be selected."
                  : "Tick students to send them a birthday message."}
              </Typography>
              <TextField
                size="small"
                placeholder="Search name, class or contact"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                sx={{ ...fieldSx("#8b5cf6"), width: { xs: "100%", sm: 270 } }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#8b5cf6" }} /></InputAdornment>,
                }}
              />
            </Stack>

            {birthdayLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((row) => <Skeleton key={row} variant="rounded" height={40} sx={{ borderRadius: R }} />)}
              </Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha("#8b5cf6", 0.3)}`, borderRadius: R, overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 1050 }}>
                  <TableHead>
                    <TableRow sx={headSx("#8b5cf6", "#ec4899")}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={allSelected}
                          indeterminate={partiallySelected}
                          onChange={selectAll}
                          disabled={!visibleSelectableIds.length || birthdaySending}
                          inputProps={{ "aria-label": "Select all students with contact numbers" }}
                          sx={{ color: "rgba(255,255,255,.85)", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "#fff" }, "&.Mui-disabled": { color: "rgba(255,255,255,.45)" } }}
                        />
                      </TableCell>
                      <TableCell>Username</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Admission No.</TableCell>
                      <TableCell>Class</TableCell>
                      <TableCell>Section</TableCell>
                      <TableCell>Roll No</TableCell>
                      <TableCell>Date of Birth</TableCell>
                      <TableCell>Contact</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleStudents.length ? visibleStudents.map((student) => {
                      const id = String(student._id);
                      const age = turningAge(student.dateOfBirth);
                      return (
                        <TableRow
                          key={id}
                          hover
                          selected={selectedIds.includes(id)}
                          sx={{
                            transition: "background-color .15s",
                            "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
                            "&:hover": { bgcolor: `${alpha("#8b5cf6", 0.06)} !important` },
                            "&.Mui-selected": { bgcolor: `${alpha(COLORS.dob, 0.1)} !important` },
                            "& td": { fontSize: 11.5, color: "#334155" },
                          }}
                        >
                          <TableCell padding="checkbox">
                            <Checkbox
                              size="small"
                              checked={selectedIds.includes(id)}
                              onChange={(event) => selectStudent(id, event.target.checked)}
                              disabled={!student.contact || birthdaySending}
                              inputProps={{ "aria-label": `Select ${student.name}` }}
                              sx={{ color: alpha(COLORS.dob, 0.6), "&.Mui-checked": { color: COLORS.dob } }}
                            />
                          </TableCell>
                          <TableCell>{student.username || "-"}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Typography fontSize={12} fontWeight={700} color="#1e293b">{student.name || "-"}</Typography>
                          </TableCell>
                          <TableCell>{student.admissionNo ? <Chip size="small" label={student.admissionNo} sx={tagSx(COLORS.admission)} /> : "-"}</TableCell>
                          <TableCell><Tag value={student.className} color={COLORS.class} /></TableCell>
                          <TableCell><Tag value={student.section} color={COLORS.section} /></TableCell>
                          <TableCell><Tag value={student.rollNumber} color={COLORS.roll} /></TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              <Chip size="small" icon={<Cake sx={{ fontSize: "13px !important", color: `${COLORS.dob} !important` }} />} label={formatDate(student.dateOfBirth)} sx={tagSx(COLORS.dob)} />
                              {age && <Chip size="small" label={`Turns ${age}`} sx={tagSx(COLORS.contact)} />}
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {student.contact
                              ? <Chip size="small" label={student.contact} sx={tagSx(COLORS.contact)} />
                              : <Chip size="small" label="No contact" sx={tagSx(COLORS.danger)} />}
                          </TableCell>
                        </TableRow>
                      );
                    }) : (
                      <TableRow>
                        <TableCell colSpan={9} align="center" sx={{ py: 5, borderBottom: 0 }}>
                          <EmptyState
                            icon={Cake}
                            title={query ? "No matching students" : "No student birthdays today"}
                            hint={query ? "Try a different search word." : "Students with a birthday today will appear here."}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box sx={{ pt: 1.25, textAlign: "right" }}>
              <Chip size="small" label={`${visibleStudents.length} students`} sx={tagSx(COLORS.muted)} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Snackbar open={Boolean(birthdayError || birthdaySuccess)} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={birthdayError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {birthdayError || birthdaySuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}