import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  FormControlLabel,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import EventBusyRoundedIcon from "@mui/icons-material/EventBusyRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { markAbsentUserStatus } from "../../../state/academicModuleSlice";

const RADIUS = "3px";

const pad = (n) => String(n).padStart(2, "0");

const getLocalDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const createInitialForm = () => ({ date: getLocalDate(), sendMessage: false });

const statusCards = [
  {
    key: "student",
    title: "Mark Absent Student Status",
    subtitle: "Select a date to mark all unmarked students as absent.",
    icon: SchoolRoundedIcon,
    main: "#4f46e5",
    dark: "#4338ca",
    light: "#eef2ff",
    border: "#c7d2fe",
  },
  {
    key: "staff",
    title: "Mark Absent Staff Status",
    subtitle: "Select a date to mark all unmarked staff as absent.",
    icon: BadgeRoundedIcon,
    main: "#0d9488",
    dark: "#0f766e",
    light: "#f0fdfa",
    border: "#99f6e4",
  },
];

const quickDates = [
  { label: "Today", offset: 0 },
  { label: "Yesterday", offset: -1 },
  { label: "2 days ago", offset: -2 },
];

export default function MarkAbsentUserStatus() {
  const dispatch = useDispatch();
  const [forms, setForms] = useState({
    student: createInitialForm(),
    staff: createInitialForm(),
  });
  const [saving, setSaving] = useState({ student: false, staff: false });
  const [feedback, setFeedback] = useState(null);

  const handleChange = (userType, field, value) => {
    setForms((previous) => ({
      ...previous,
      [userType]: { ...previous[userType], [field]: value },
    }));
  };

  const handleSubmit = async (userType) => {
    const form = forms[userType];
    if (!form.date) {
      setFeedback({ severity: "error", message: "Please select a date." });
      return;
    }

    setFeedback(null);
    setSaving((previous) => ({ ...previous, [userType]: true }));
    try {
      const response = await dispatch(
        markAbsentUserStatus({ userType, date: form.date, sendMessage: form.sendMessage })
      ).unwrap();
      const data = response.data || {};
      const messageDetails = data.messageWarning
        ? ` ${data.messageWarning}`
        : form.sendMessage
          ? ` Message queued for ${data.messageQueuedCount || 0} contact(s).`
          : "";

      setFeedback({
        severity: data.messageWarning ? "warning" : "success",
        message: `${response.message || "Absent status updated."}${messageDetails}`,
      });
    } catch (error) {
      setFeedback({
        severity: "error",
        message: typeof error === "string" ? error : "Unable to update absent status.",
      });
    } finally {
      setSaving((previous) => ({ ...previous, [userType]: false }));
    }
  };

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 130px)",
        p: { xs: 2, md: 3 },
        background: "linear-gradient(135deg, #eef2ff 0%, #f0fdfa 50%, #fff7ed 100%)",
      }}
    >
      {/* Page header */}
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: RADIUS,
            display: "grid",
            placeItems: "center",
            color: "#fff",
            background: "linear-gradient(135deg, #f97316, #ef4444)",
          }}
        >
          <EventBusyRoundedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: "#1e293b", lineHeight: 1.2 }}>
            Absent Status
          </Typography>
          <Typography sx={{ fontSize: 11, color: "#64748b" }}>
            Mark absentees for a day and optionally notify their contacts.
          </Typography>
        </Box>
      </Stack>

      <Collapse in={Boolean(feedback)} unmountOnExit>
        {feedback && (
          <Alert
            severity={feedback.severity}
            variant="filled"
            onClose={() => setFeedback(null)}
            sx={{ mb: 2, borderRadius: RADIUS, fontSize: 12.5, py: 0.25 }}
          >
            {feedback.message}
          </Alert>
        )}
      </Collapse>

      <Grid container spacing={2.5}>
        {statusCards.map(({ key, title, subtitle, icon: Icon, main, dark, light, border }) => {
          const form = forms[key];
          return (
            <Grid item xs={12} md={6} key={key}>
              <Card
                sx={{
                  height: "100%",
                  borderRadius: RADIUS,
                  bgcolor: "#fff",
                  border: `1px solid ${border}`,
                  borderTop: `3px solid ${main}`,
                  boxShadow: "0 1px 3px rgba(15,23,42,0.06)",
                  transition: "box-shadow .2s ease, transform .2s ease",
                  "&:hover": {
                    boxShadow: `0 6px 18px ${main}22`,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 2.5 }, "&:last-child": { pb: { xs: 2, md: 2.5 } } }}>
                  {/* Card heading */}
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: RADIUS,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: light,
                        color: main,
                      }}
                    >
                      <Icon sx={{ fontSize: 19 }} />
                    </Box>
                    <Box>
                      <Typography sx={{ color: dark, fontWeight: 700, fontSize: 13, lineHeight: 1.25 }}>
                        {title}
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: "#64748b" }}>{subtitle}</Typography>
                    </Box>
                  </Stack>

                  {/* Quick date chips */}
                  <Stack direction="row" spacing={0.75} sx={{ mb: 1.5, flexWrap: "wrap", rowGap: 0.75 }}>
                    {quickDates.map(({ label, offset }) => {
                      const value = getLocalDate(offset);
                      const active = form.date === value;
                      return (
                        <Chip
                          key={label}
                          label={label}
                          size="small"
                          clickable
                          onClick={() => handleChange(key, "date", value)}
                          sx={{
                            height: 22,
                            fontSize: 10.5,
                            borderRadius: RADIUS,
                            fontWeight: 600,
                            color: active ? "#fff" : main,
                            bgcolor: active ? main : light,
                            border: `1px solid ${active ? main : border}`,
                            transition: "all .15s ease",
                            "&:hover": { bgcolor: active ? dark : border },
                          }}
                        />
                      );
                    })}
                  </Stack>

                  <Grid container spacing={1.5} alignItems="center">
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        size="small"
                        type="date"
                        label="Date"
                        InputLabelProps={{ shrink: true }}
                        value={form.date}
                        onChange={(event) => handleChange(key, "date", event.target.value)}
                        inputProps={{ "aria-label": `${title} date`, style: { fontSize: 12.5 } }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: RADIUS,
                            bgcolor: "#fff",
                            "& fieldset": { borderColor: border },
                            "&:hover fieldset": { borderColor: main },
                            "&.Mui-focused fieldset": { borderColor: main },
                          },
                          "& .MuiInputLabel-root": { fontSize: 12 },
                          "& .MuiInputLabel-root.Mui-focused": { color: main },
                        }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={form.sendMessage}
                            onChange={(event) => handleChange(key, "sendMessage", event.target.checked)}
                            sx={{ color: "#cbd5e1", "&.Mui-checked": { color: main } }}
                          />
                        }
                        label={
                          <Typography
                            sx={{
                              fontSize: 11.5,
                              fontWeight: form.sendMessage ? 600 : 400,
                              color: form.sendMessage ? dark : "#64748b",
                            }}
                          >
                            Send Message
                          </Typography>
                        }
                        sx={{ m: 0, whiteSpace: "nowrap" }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <Stack direction="row" justifyContent={{ xs: "flex-end", md: "center" }}>
                        <Button
                          variant="contained"
                          fullWidth
                          onClick={() => handleSubmit(key)}
                          disabled={saving[key]}
                          endIcon={!saving[key] && <SendRoundedIcon sx={{ fontSize: "13px !important" }} />}
                          sx={{
                            minWidth: 80,
                            height: 32,
                            borderRadius: RADIUS,
                            textTransform: "none",
                            fontSize: 11.5,
                            fontWeight: 600,
                            boxShadow: "none",
                            background: `linear-gradient(135deg, ${main}, ${dark})`,
                            transition: "all .2s ease",
                            "&:hover": { boxShadow: `0 4px 10px ${main}55`, filter: "brightness(1.08)" },
                            "&.Mui-disabled": { color: "#fff", opacity: 0.7 },
                          }}
                        >
                          {saving[key] ? <CircularProgress size={15} sx={{ color: "#fff" }} /> : "Submit"}
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>

                  <Collapse in={form.sendMessage}>
                    <Typography
                      sx={{
                        mt: 1.5,
                        px: 1,
                        py: 0.5,
                        fontSize: 10.5,
                        color: dark,
                        bgcolor: light,
                        borderLeft: `3px solid ${main}`,
                        borderRadius: RADIUS,
                      }}
                    >
                      A message will be sent to the contacts of everyone marked absent.
                    </Typography>
                  </Collapse>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}