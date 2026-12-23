import React, { useEffect, useMemo, useState } from "react";
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, InputAdornment, MenuItem, Snackbar, Stack, TextField, Typography,
} from "@mui/material";
import {
  Close as CloseIcon,
  InboxOutlined as InboxIcon,
  Search as SearchIcon,
  Videocam as VideoIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearOnlineClassNotice,
  createOnlineClass,
  fetchCourseOptions,
  fetchOnlineClass,
} from "../../../state/onlineClassSlice";

const ACCENT = "#7c3aed";
const RESOURCE = "my-classrooms";
const RADIUS = "4px";

// Har card ko alag colour milta hai
const PALETTE = [
  { main: "#2563eb", soft: "#eff6ff" },
  { main: "#7c3aed", soft: "#f5f3ff" },
  { main: "#059669", soft: "#ecfdf5" },
  { main: "#db2777", soft: "#fdf2f8" },
  { main: "#0284c7", soft: "#ecfeff" },
  { main: "#0891b2", soft: "#ecfeff" },
];

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: "12.5px",
    backgroundColor: "#fff",
    "&.Mui-focused fieldset": { borderColor: ACCENT },
  },
};

const buttonSx = {
  textTransform: "none",
  fontSize: "12px",
  fontWeight: 600,
  borderRadius: RADIUS,
  boxShadow: "none",
};

// Local date (toISOString UTC date deta hai, India me subah galat aa sakta hai)
const getTodayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

const formatCardDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
};

export default function MyClassrooms() {
  const dispatch = useDispatch();
  const {
    recordsByResource = {},
    options = { subjects: [], coordinators: [] },
    loading = false,
    saving = false,
    error = null,
    success = null,
  } = useSelector((state) => state.onlineClass || {});

  const classrooms = recordsByResource[RESOURCE] || [];
  const subjects = options.subjects || [];
  const coordinators = options.coordinators || [];

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [showAllDates, setShowAllDates] = useState(false);
  const [search, setSearch] = useState("");
  const [startTarget, setStartTarget] = useState(null);
  const [meetingLink, setMeetingLink] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [coordinatorId, setCoordinatorId] = useState("");
  const [durationMins, setDurationMins] = useState(45);

  useEffect(() => {
    dispatch(fetchOnlineClass(RESOURCE));
    dispatch(fetchCourseOptions());
  }, [dispatch]);

  const filteredClassrooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return classrooms;
    return classrooms.filter((item) =>
      `${item.title || ""} ${item.className || ""}`.toLowerCase().includes(q)
    );
  }, [classrooms, search]);

  const closeDialog = () => !saving && setStartTarget(null);
  const clearNotice = () => dispatch(clearOnlineClassNotice());

  const openStartDialog = (classroom) => {
    setStartTarget(classroom);
    setMeetingLink(classroom.activeSession?.data?.meetingLink || "https://meet.google.com/");
    setSubjectId(subjects[0]?._id || "");
    setCoordinatorId(coordinators[0]?._id || "");
    setDurationMins(45);
  };

  const handleLaunchClass = async (e) => {
    e.preventDefault();
    if (!startTarget) return;

    const now = new Date();
    const startDate = selectedDate
      ? new Date(`${selectedDate}T${now.toTimeString().slice(0, 5)}`)
      : now;
    const endDate = new Date(startDate.getTime() + (Number(durationMins) || 45) * 60000);
    const subject = subjects.find((s) => s._id === subjectId);
    const coordinator = coordinators.find((c) => c._id === coordinatorId);

    const result = await dispatch(
      createOnlineClass({
        resource: "live-class",
        data: {
          meetingName: startTarget.title,
          classType: "External link (Zoom / Google Meet)",
          meetingLink: meetingLink.trim() || "https://meet.google.com/",
          startDateTime: startDate.toISOString(),
          endDateTime: endDate.toISOString(),
          coordinatorIds: coordinatorId ? [coordinatorId] : ["default"],
          coordinatorNames: coordinator ? [coordinator.name || coordinator.label] : ["Teacher"],
          classId: startTarget.classId,
          className: startTarget.className,
          subjectId: subjectId || "default",
          subjectName: subject?.subject_name || "General",
          sectionIds: startTarget.sectionId ? [startTarget.sectionId] : ["default"],
          sectionNames: startTarget.sectionName ? [startTarget.sectionName] : [],
          isActive: true,
          status: "Active",
        },
      })
    );

    if (!result.error) {
      setStartTarget(null);
      dispatch(fetchOnlineClass(RESOURCE));
    }
  };

  const dateLabel = showAllDates ? "All Dates" : formatCardDate(selectedDate);

  return (
    <Box sx={{ p: { xs: 1.5, md: 2.5 }, bgcolor: "#f4f6fb", minHeight: "calc(100vh - 64px)" }}>
      {/* Colourful header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          p: 2,
          mb: 1.5,
          borderRadius: RADIUS,
          color: "#fff",
          background: "linear-gradient(100deg, #4f46e5, #7c3aed 55%, #db2777)",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>My Classrooms</Typography>
          <Typography sx={{ fontSize: "12px", opacity: 0.9 }}>
            Classroom choose karke class start karein
          </Typography>
        </Box>
        <Box sx={{ textAlign: "right" }}>
          <Typography sx={{ fontSize: "18px", fontWeight: 700 }}>{filteredClassrooms.length}</Typography>
          <Typography sx={{ fontSize: "11px", opacity: 0.9 }}>Classrooms</Typography>
        </Box>
      </Stack>

      {/* Filters */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={1}
        sx={{ p: 1.25, mb: 1.5, bgcolor: "#fff", border: "1px solid #e2e8f0", borderRadius: RADIUS }}
      >
        <Stack direction="row" spacing={1}>
          <TextField
            size="small"
            type="date"
            value={selectedDate}
            inputProps={{ "aria-label": "Class date" }}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setShowAllDates(false);
            }}
            sx={{ ...fieldSx, width: 160 }}
          />
          <Button
            variant={showAllDates ? "contained" : "outlined"}
            onClick={() => setShowAllDates((prev) => !prev)}
            sx={{
              ...buttonSx,
              borderColor: "#4f46e5",
              color: showAllDates ? "#fff" : "#4f46e5",
              bgcolor: showAllDates ? "#4f46e5" : "#eef2ff",
              "&:hover": {
                bgcolor: showAllDates ? "#4338ca" : "#e0e7ff",
                borderColor: "#4338ca",
                boxShadow: "none",
              },
            }}
          >
            Show all dates
          </Button>
        </Stack>
        <TextField
          size="small"
          placeholder="Find a classroom"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ ...fieldSx, width: { xs: "100%", sm: 250 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 17, color: "#db2777" }} />
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      {/* Classroom cards */}
      {loading ? (
        <Box sx={{ py: 8, display: "grid", placeItems: "center" }}>
          <CircularProgress size={28} sx={{ color: ACCENT }} />
        </Box>
      ) : filteredClassrooms.length === 0 ? (
        <Stack alignItems="center" spacing={1} sx={{ py: 8, color: "#64748b" }}>
          <InboxIcon sx={{ fontSize: 40, color: "#a5b4fc" }} />
          <Typography sx={{ fontSize: "12.5px" }}>
            {search ? "No match. Search badal kar dekhein." : "No classrooms found"}
          </Typography>
        </Stack>
      ) : (
        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          }}
        >
          {filteredClassrooms.map((classroom, index) => {
            const color = PALETTE[index % PALETTE.length];
            return (
              <Box
                key={classroom._id}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  p: 1.5,
                  bgcolor: color.soft,
                  border: `1px solid ${color.main}33`,
                  borderTop: `3px solid ${color.main}`,
                  borderRadius: RADIUS,
                  transition: "transform .18s, box-shadow .18s",
                  "&:hover": { transform: "translateY(-2px)", boxShadow: `0 6px 14px ${color.main}26` },
                  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <Box
                    sx={{
                      width: 32, height: 32, flexShrink: 0, display: "grid", placeItems: "center",
                      bgcolor: color.main, borderRadius: RADIUS,
                    }}
                  >
                    <VideoIcon sx={{ fontSize: 18, color: "#fff" }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography noWrap title={classroom.title} sx={{ fontSize: "12.5px", fontWeight: 700, color: "#1e293b" }}>
                      {classroom.title}
                    </Typography>
                    <Typography noWrap sx={{ fontSize: "11.5px", color: "#475569" }}>
                      {classroom.className}
                    </Typography>
                  </Box>
                </Stack>
                <Typography sx={{ fontSize: "11px", fontWeight: 600, color: color.main, mb: 1 }}>
                  {dateLabel}
                </Typography>
                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  onClick={() => openStartDialog(classroom)}
                  sx={{
                    ...buttonSx,
                    mt: "auto",
                    bgcolor: color.main,
                    "&:hover": { bgcolor: color.main, filter: "brightness(.9)", boxShadow: "none" },
                  }}
                >
                  Start Class
                </Button>
              </Box>
            );
          })}
        </Box>
      )}

      {/* Start class dialog */}
      <Dialog
        open={Boolean(startTarget)}
        onClose={closeDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS } }}
      >
        <form onSubmit={handleLaunchClass}>
          <DialogTitle
            sx={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              py: 1.25, mb: 2, fontSize: "14px", fontWeight: 700, color: "#fff",
              background: "linear-gradient(100deg, #4f46e5, #db2777)",
            }}
          >
            Start {startTarget?.title}
            <IconButton size="small" aria-label="Close" onClick={closeDialog} sx={{ color: "#fff" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                select fullWidth size="small" label="Subject" sx={fieldSx}
                value={subjectId} onChange={(e) => setSubjectId(e.target.value)}
                SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">General</MenuItem>
                {subjects.map((s) => (
                  <MenuItem key={s._id} value={s._id}>{s.subject_name}</MenuItem>
                ))}
              </TextField>

              <TextField
                select fullWidth size="small" label="Coordinator" sx={fieldSx}
                value={coordinatorId} onChange={(e) => setCoordinatorId(e.target.value)}
                SelectProps={{ displayEmpty: true }} InputLabelProps={{ shrink: true }}
              >
                <MenuItem value="">Default Teacher</MenuItem>
                {coordinators.map((c) => (
                  <MenuItem key={c._id} value={c._id}>{c.label}</MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth size="small" label="Meeting Link" sx={fieldSx}
                value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
              />

              {/* Quick duration buttons */}
              <Stack direction="row" spacing={0.75}>
                {[30, 45, 60, 90].map((mins) => (
                  <Button
                    key={mins}
                    fullWidth
                    size="small"
                    variant={Number(durationMins) === mins ? "contained" : "outlined"}
                    onClick={() => setDurationMins(mins)}
                    sx={buttonSx}
                  >
                    {mins} min
                  </Button>
                ))}
              </Stack>

              <TextField
                fullWidth size="small" type="number" label="Duration (minutes)" sx={fieldSx}
                inputProps={{ min: 10, max: 240 }}
                value={durationMins} onChange={(e) => setDurationMins(e.target.value)}
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={closeDialog} disabled={saving} sx={{ ...buttonSx, color: "#475569" }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{ ...buttonSx, backgroundImage: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)", "&:hover": { backgroundImage: "linear-gradient(135deg, #6d28d9 0%, #be185d 100%)", transform: "translateY(-1px)", boxShadow: "0 4px 12px rgba(124,58,237,0.3)" } }}
            >
              {saving ? "Starting..." : "Start Class"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {[
        { severity: "error", message: error, duration: 4000 },
        { severity: "success", message: success, duration: 3000 },
      ].map(({ severity, message, duration }) => (
        <Snackbar
          key={severity}
          open={Boolean(message)}
          autoHideDuration={duration}
          onClose={clearNotice}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert severity={severity} variant="filled" onClose={clearNotice} sx={{ borderRadius: RADIUS }}>
            {message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
}