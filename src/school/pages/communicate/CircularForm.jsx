import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { ArrowBack, Campaign, LinkOutlined } from "@mui/icons-material";
import {
  clearCircularNotice,
  createCircular,
  fetchCircularOptions,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";
import { CommunicateShell, PageHeader } from "./communicateTheme";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#0ea5e9";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  message: "#6366f1",
  from: "#0ea5e9",
  to: "#8b5cf6",
  class: "#0ea5e9",
  section: "#14b8a6",
  link: "#ec4899",
  student: "#6366f1",
  staff: "#14b8a6",
  muted: "#64748b",
};
const MAX_MESSAGE = 10000;
const emptyForm = {
  message: "",
  fromDate: "",
  toDate: "",
  classIds: [],
  sectionIds: [],
  attachmentUrl: "",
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

export default function CircularForm() {
  const { audience } = useParams();
  const validAudience = audience === "staff" ? "staff" : "student";
  const audienceLabel = validAudience === "student" ? "Student" : "Staff";
  const audienceColor = validAudience === "student" ? COLORS.student : COLORS.staff;
  useDocumentTitle(`Add ${audienceLabel} Circular`);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    circularOptions,
    circularOptionsLoading,
    circularSaving,
    circularError,
    circularSuccess,
  } = useSelector((state) => state.communication);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    dispatch(clearCircularNotice());
    dispatch(fetchCircularOptions());
  }, [dispatch]);

  const classes = circularOptions.classes || [];
  const selectedClasses = classes.filter((classItem) => form.classIds.includes(classItem._id));
  const sections = useMemo(
    () => [...new Map(
      selectedClasses.flatMap((classItem) => classItem.sections || []).map((section) => [section._id, section])
    ).values()],
    [selectedClasses]
  );
  const dateOrderError = Boolean(form.fromDate && form.toDate && form.toDate < form.fromDate);

  // Who will receive this circular, shown before submitting
  const audienceSummary = validAudience === "staff"
    ? "All staff"
    : selectedClasses.length
      ? `${selectedClasses.map((item) => item.name).join(", ")}${form.sectionIds.length ? ` - ${sections.filter((item) => form.sectionIds.includes(item._id)).map((item) => item.name).join(", ")}` : " (all sections)"}`
      : "All classes";

  const setField = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: event.target.value,
      ...(field === "classIds" ? { sectionIds: [] } : {}),
    }));
    setFormError("");
  };

  const backToList = () => navigate("/school/communicate/circular", { state: { tab: validAudience } });

  const submit = async (event) => {
    event.preventDefault();
    const message = form.message.trim();
    if (!message) {
      setFormError("Message is required.");
      return;
    }
    if (form.fromDate && form.toDate && form.toDate < form.fromDate) {
      setFormError("To Date cannot be before From Date.");
      return;
    }
    if (form.attachmentUrl.trim()) {
      try {
        const url = new URL(form.attachmentUrl.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
      } catch {
        setFormError("Enter a valid http or https link.");
        return;
      }
    }

    try {
      await dispatch(createCircular({
        ...form,
        message,
        audience: validAudience,
      })).unwrap();
      backToList();
    } catch {
      // The server message is shown in the notification below.
    }
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1200, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#8b5cf6", 0.06)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Tooltip title="Back to list">
                <IconButton
                  size="small"
                  aria-label="Back to list"
                  onClick={backToList}
                  sx={{ borderRadius: R, color: ACCENT, border: `1px solid ${alpha(ACCENT, 0.4)}`, "&:hover": { bgcolor: alpha(ACCENT, 0.1) } }}
                >
                  <ArrowBack sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
              <Box flex={1}>
                <PageHeader
                  title={`Add ${audienceLabel} Circular`}
                  subtitle={`Create a circular for ${validAudience === "student" ? "students" : "staff"}`}
                  accent={ACCENT}
                  icon={Campaign}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Box component="form" onSubmit={submit}>
          <Grid container spacing={2} alignItems="flex-start">
            {/* Message */}
            <Grid item xs={12} md={7}>
              <Card sx={cardSx(COLORS.message)}>
                <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
                    <Typography sx={{ color: "#4338ca", fontWeight: 700, fontSize: 13 }}>Message</Typography>
                    <Chip size="small" label={`${audienceLabel} circular`} sx={tagSx(audienceColor)} />
                  </Stack>
                  <TextField
                    fullWidth
                    required
                    multiline
                    minRows={8}
                    label="Message"
                    placeholder="Type the circular text here"
                    value={form.message}
                    onChange={setField("message")}
                    inputProps={{ maxLength: MAX_MESSAGE }}
                    helperText={`${form.message.length}/${MAX_MESSAGE} characters`}
                    sx={fieldSx(COLORS.message)}
                  />
                  <TextField
                    fullWidth
                    size="small"
                    label="Link (Optional)"
                    placeholder="https://drive.google.com/..."
                    value={form.attachmentUrl}
                    onChange={setField("attachmentUrl")}
                    inputProps={{ maxLength: 2048 }}
                    helperText="For large files, use a shareable Google Drive link."
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><LinkOutlined sx={{ fontSize: 18, color: COLORS.link }} /></InputAdornment>,
                    }}
                    sx={{ ...fieldSx(COLORS.link), mt: 2 }}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Audience and dates */}
            <Grid item xs={12} md={5}>
              <Card sx={cardSx(audienceColor)}>
                <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
                  <Typography sx={{ color: validAudience === "student" ? "#4338ca" : "#0f766e", fontWeight: 700, fontSize: 13, mb: 1.5 }}>
                    Audience and dates
                  </Typography>
                  <Grid container spacing={1.75}>
                    {validAudience === "student" && (
                      <>
                        <Grid item xs={12} sm={6} md={12} lg={6}>
                          <TextField
                            fullWidth
                            select
                            size="small"
                            label="Class"
                            value={form.classIds}
                            onChange={setField("classIds")}
                            disabled={circularOptionsLoading}
                            SelectProps={{
                              multiple: true,
                              renderValue: (selected) => classes.filter((item) => selected.includes(item._id)).map((item) => item.name).join(", ") || "All Classes",
                              MenuProps: { PaperProps: { sx: { borderRadius: R } } },
                            }}
                            sx={fieldSx(COLORS.class)}
                          >
                            {classes.map((classItem) => (
                              <MenuItem key={classItem._id} value={classItem._id} sx={{ fontSize: 12 }}>{classItem.name}</MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6} md={12} lg={6}>
                          <TextField
                            fullWidth
                            select
                            size="small"
                            label="Section"
                            value={form.sectionIds}
                            onChange={setField("sectionIds")}
                            disabled={!form.classIds.length}
                            SelectProps={{
                              multiple: true,
                              renderValue: (selected) => sections.filter((item) => selected.includes(item._id)).map((item) => item.name).join(", ") || "All Sections",
                              MenuProps: { PaperProps: { sx: { borderRadius: R } } },
                            }}
                            sx={fieldSx(COLORS.section)}
                          >
                            {sections.map((section) => (
                              <MenuItem key={section._id} value={section._id} sx={{ fontSize: 12 }}>{section.name}</MenuItem>
                            ))}
                          </TextField>
                        </Grid>
                      </>
                    )}
                    <Grid item xs={12} sm={6} md={12} lg={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label="From Date"
                        value={form.fromDate}
                        onChange={setField("fromDate")}
                        InputLabelProps={{ shrink: true }}
                        sx={fieldSx(COLORS.from)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={12} lg={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label="To Date"
                        value={form.toDate}
                        onChange={setField("toDate")}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{ min: form.fromDate || undefined }}
                        error={dateOrderError}
                        helperText={dateOrderError ? "To Date cannot be before From Date." : ""}
                        sx={fieldSx(COLORS.to)}
                      />
                    </Grid>
                  </Grid>

                  {/* Summary of who receives this circular */}
                  <Box sx={{ mt: 2, p: 1.25, borderRadius: R, border: `1px dashed ${alpha(audienceColor, 0.5)}`, bgcolor: alpha(audienceColor, 0.05) }}>
                    <Typography fontSize={10.5} color="text.secondary" sx={{ mb: 0.5 }}>This circular will be sent to</Typography>
                    <Stack direction="row" flexWrap="wrap" gap={0.5}>
                      <Chip size="small" label={audienceSummary} sx={tagSx(audienceColor)} />
                      {(form.fromDate || form.toDate) && (
                        <Chip
                          size="small"
                          label={`${form.fromDate || "Any"} to ${form.toDate || "Any"}`}
                          sx={tagSx(COLORS.to)}
                        />
                      )}
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {formError && (
            <Alert severity="error" variant="outlined" sx={{ mt: 2, borderRadius: R, fontSize: 12 }}>{formError}</Alert>
          )}

          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 2, p: 1.5, borderRadius: R, border: `1px solid ${alpha(ACCENT, 0.25)}`, bgcolor: alpha(ACCENT, 0.04) }}>
            <Button size="small" onClick={backToList} disabled={circularSaving} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="small"
              variant="contained"
              disabled={circularSaving || dateOrderError}
              sx={gradientBtn("#6366f1", "#0ea5e9")}
            >
              {circularSaving ? "Submitting..." : "Submit circular"}
            </Button>
          </Stack>
        </Box>
      </Box>

      <Snackbar
        open={Boolean(circularError || circularSuccess)}
        autoHideDuration={4500}
        onClose={() => dispatch(clearCircularNotice())}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={circularError ? "error" : "success"} variant="filled" onClose={() => dispatch(clearCircularNotice())} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {circularError || circularSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}