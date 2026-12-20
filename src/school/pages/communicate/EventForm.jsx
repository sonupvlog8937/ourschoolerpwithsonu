import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { ArrowBack, CloudUploadOutlined, Image as ImageIcon } from "@mui/icons-material";
import { CommunicateShell, PageHeader } from "./communicateTheme";
import {
  clearEventNotice,
  createEvent,
  fetchEventById,
  updateEvent,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  name: "#6366f1",
  from: "#0ea5e9",
  to: "#14b8a6",
  days: "#f59e0b",
  desc: "#ec4899",
  image: "#8b5cf6",
  muted: "#64748b",
};
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const EMPTY_FORM = {
  eventName: "",
  eventImage: "",
  fromDate: "",
  toDate: "",
  noOfDays: "",
  description: "",
  status: "Active",
};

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

const calculateDays = (fromDate, toDate) => {
  if (!fromDate || !toDate || toDate < fromDate) return "";
  const start = Date.parse(`${fromDate}T00:00:00.000Z`);
  const end = Date.parse(`${toDate}T00:00:00.000Z`);
  return Number.isNaN(start) || Number.isNaN(end) ? "" : Math.floor((end - start) / 86400000) + 1;
};

const formFromRecord = (record) => {
  const data = record?.data || record || {};
  const fromDate = String(data.fromDate || "").slice(0, 10);
  const toDate = String(data.toDate || "").slice(0, 10);
  return {
    eventName: data.eventName || data.title || "",
    eventImage: data.eventImage || data.imageUrl || "",
    fromDate,
    toDate,
    noOfDays: calculateDays(fromDate, toDate),
    description: data.description || "",
    status: data.status || record?.status || "Active",
  };
};

export default function EventForm() {
  const { eventId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { eventSaving, eventError } = useSelector((state) => state.communication);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [localError, setLocalError] = useState("");
  const [dragging, setDragging] = useState(false);

  useDocumentTitle(eventId ? "Edit Event" : "Add Event");

  useEffect(() => {
    dispatch(clearEventNotice());
    setLocalError("");
    if (!eventId) {
      setForm(EMPTY_FORM);
      setImageFile(null);
      setPreviewUrl("");
      return undefined;
    }

    let active = true;
    const loadEvent = async () => {
      const selectedEvent = location.state?.event;
      if (selectedEvent) {
        const nextForm = formFromRecord(selectedEvent);
        setForm(nextForm);
        setPreviewUrl(nextForm.eventImage);
        return;
      }
      try {
        const record = await dispatch(fetchEventById(eventId)).unwrap();
        if (!active) return;
        const nextForm = formFromRecord(record);
        setForm(nextForm);
        setPreviewUrl(nextForm.eventImage);
      } catch {
        // The rejected thunk message is displayed in the page notification.
      }
    };
    loadEvent();
    return () => { active = false; };
  }, [dispatch, eventId, location.state]);

  useEffect(() => {
    if (!previewUrl.startsWith("blob:")) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const dateOrderError = Boolean(form.fromDate && form.toDate && form.toDate < form.fromDate);

  const updateField = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "fromDate" || key === "toDate") {
        next.noOfDays = calculateDays(next.fromDate, next.toDate);
      }
      return next;
    });
  };

  // Shared by file picker and drag & drop
  const acceptImage = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLocalError("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setLocalError("Event image must be 5MB or smaller.");
      return;
    }
    setLocalError("");
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    acceptImage(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    acceptImage(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    if (!form.eventName.trim() || !form.fromDate || !form.toDate) {
      setLocalError("Event Name, From Date and To Date are required.");
      return;
    }
    if (form.toDate < form.fromDate) {
      setLocalError("To Date cannot be before From Date.");
      return;
    }

    const formData = new FormData();
    formData.append("data", JSON.stringify({
      eventName: form.eventName.trim(),
      eventImage: form.eventImage,
      fromDate: form.fromDate,
      toDate: form.toDate,
      noOfDays: calculateDays(form.fromDate, form.toDate),
      description: form.description.trim(),
      status: form.status,
    }));
    if (imageFile) formData.append("eventImage", imageFile);

    try {
      if (eventId) await dispatch(updateEvent({ id: eventId, data: formData })).unwrap();
      else await dispatch(createEvent(formData)).unwrap();
      navigate("/school/communicate/events");
    } catch {
      // The rejected thunk message is displayed in the page notification.
    }
  };

  const closeNotice = () => {
    setLocalError("");
    dispatch(clearEventNotice());
  };

  const goBack = () => navigate("/school/communicate/events");

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1200, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#6366f1", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Tooltip title="Back to events">
                <IconButton
                  size="small"
                  aria-label="Back to events"
                  onClick={goBack}
                  sx={{ borderRadius: R, color: ACCENT, border: `1px solid ${alpha(ACCENT, 0.4)}`, "&:hover": { bgcolor: alpha(ACCENT, 0.1) } }}
                >
                  <ArrowBack sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
              <Box flex={1}>
                <PageHeader
                  title={eventId ? "Edit Event" : "Add Event"}
                  subtitle={eventId ? "Update the event details and image" : "Fill in the details to schedule a new event"}
                  accent={ACCENT}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="flex-start">
            {/* Details */}
            <Grid item xs={12} md={7}>
              <Card sx={cardSx("#6366f1")}>
                <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                  <Typography sx={{ color: "#4338ca", fontWeight: 700, fontSize: 13, mb: 1.75 }}>Event details</Typography>
                  <Grid container spacing={1.75}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Event Name"
                        placeholder="e.g. Annual Day"
                        value={form.eventName}
                        onChange={(event) => updateField("eventName", event.target.value)}
                        inputProps={{ maxLength: 150 }}
                        sx={fieldSx(COLORS.name)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        type="date"
                        label="From Date"
                        InputLabelProps={{ shrink: true }}
                        value={form.fromDate}
                        onChange={(event) => updateField("fromDate", event.target.value)}
                        sx={fieldSx(COLORS.from)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        type="date"
                        label="To Date"
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: form.fromDate }}
                        value={form.toDate}
                        onChange={(event) => updateField("toDate", event.target.value)}
                        error={dateOrderError}
                        helperText={dateOrderError ? "To Date cannot be before From Date." : ""}
                        sx={fieldSx(COLORS.to)}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="No. Of Days"
                        value={form.noOfDays}
                        helperText="Calculated automatically from the dates"
                        InputProps={{ readOnly: true }}
                        inputProps={{ min: 1 }}
                        sx={{ ...fieldSx(COLORS.days), "& .MuiOutlinedInput-root": { ...fieldSx(COLORS.days)["& .MuiOutlinedInput-root"], bgcolor: alpha(COLORS.days, 0.06) } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        size="small"
                        label="Description"
                        placeholder="Optional details about the event"
                        value={form.description}
                        onChange={(event) => updateField("description", event.target.value)}
                        inputProps={{ maxLength: 2000 }}
                        helperText={`${form.description.length}/2000`}
                        sx={fieldSx(COLORS.desc)}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Image */}
            <Grid item xs={12} md={5}>
              <Card sx={cardSx(COLORS.image)}>
                <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
                    <Typography sx={{ color: "#6d28d9", fontWeight: 700, fontSize: 13 }}>Event image</Typography>
                    <Chip size="small" label="Max 5MB" sx={tagSx(COLORS.image)} />
                  </Stack>
                  <Box
                    component="label"
                    onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    sx={{
                      display: "block",
                      cursor: "pointer",
                      borderRadius: R,
                      border: `1.5px dashed ${alpha(COLORS.image, dragging ? 0.9 : 0.5)}`,
                      bgcolor: alpha(COLORS.image, dragging ? 0.12 : 0.04),
                      transition: `all .25s ${EASE}`,
                      overflow: "hidden",
                      "&:hover": { bgcolor: alpha(COLORS.image, 0.09), borderColor: COLORS.image },
                    }}
                  >
                    <input hidden type="file" accept="image/*" onChange={handleImageChange} />
                    {previewUrl ? (
                      <Box
                        component="img"
                        src={previewUrl}
                        alt="Event preview"
                        sx={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
                      />
                    ) : (
                      <Stack alignItems="center" spacing={0.5} sx={{ py: 4, px: 2, textAlign: "center" }}>
                        <CloudUploadOutlined sx={{ fontSize: 34, color: COLORS.image }} />
                        <Typography fontSize={12} fontWeight={700} color="#6d28d9">Click to choose or drop an image here</Typography>
                        <Typography fontSize={10.5} color="text.secondary">Landscape image, 16:9 ratio (e.g. 1280x720)</Typography>
                      </Stack>
                    )}
                  </Box>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 1.25 }}>
                    <Typography fontSize={11} color="text.secondary" sx={{ overflowWrap: "anywhere" }}>
                      {imageFile?.name || (form.eventImage ? "Current image selected" : "No file chosen")}
                    </Typography>
                    <Button
                      component="label"
                      size="small"
                      variant="outlined"
                      startIcon={<ImageIcon sx={{ fontSize: 16 }} />}
                      sx={{ ...btnBase, flexShrink: 0, borderColor: alpha(COLORS.image, 0.5), color: "#6d28d9", "&:hover": { borderColor: COLORS.image, bgcolor: alpha(COLORS.image, 0.08) } }}
                    >
                      {previewUrl ? "Change image" : "Choose file"}
                      <input hidden type="file" accept="image/*" onChange={handleImageChange} />
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2, p: 1.5, borderRadius: R, border: `1px solid ${alpha(ACCENT, 0.25)}`, bgcolor: alpha(ACCENT, 0.04) }}>
            <Button size="small" onClick={goBack} disabled={eventSaving} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="small"
              variant="contained"
              disabled={eventSaving || !form.noOfDays || dateOrderError}
              sx={gradientBtn("#f4511e", "#f59e0b")}
            >
              {eventSaving ? "Saving..." : eventId ? "Update event" : "Save event"}
            </Button>
          </Stack>
        </Box>
      </Box>

      <Snackbar open={Boolean(localError || eventError)} autoHideDuration={4500} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity="error" variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>{localError || eventError}</Alert>
      </Snackbar>
    </CommunicateShell>
  );
}