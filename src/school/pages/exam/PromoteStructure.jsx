import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  GlobalStyles,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import EventNoteIcon from "@mui/icons-material/EventNote";
import GradingIcon from "@mui/icons-material/Grading";
import DateRangeIcon from "@mui/icons-material/DateRange";
import { ExamNotices } from "./examShared";
import {
  fetchExamOptions,
  promoteStructureExecute,
} from "../../../state/examSlice";

/* Design tokens: small fonts, minimal radius, multi-colour accents */
const RADIUS = "2px";
const RAINBOW = "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#f59e0b,#10b981,#06b6d4)";
const ease = "all .22s cubic-bezier(.4,0,.2,1)";

const COPY_ITEMS = [
  { label: "Exam systems", color: "#6366f1", Icon: EventNoteIcon },
  { label: "Grading systems", color: "#ec4899", Icon: GradingIcon },
  { label: "Terms", color: "#10b981", Icon: DateRangeIcon },
];

const globalStyles = {
  "@keyframes psFade": { from: { opacity: 0, transform: "translateY(6px)" }, to: { opacity: 1, transform: "none" } },
  "@keyframes psShine": { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "200% 50%" } },
  "@keyframes psNudge": { "0%,100%": { transform: "translateX(0)" }, "50%": { transform: "translateX(3px)" } },
  "@media (prefers-reduced-motion: reduce)": { "*": { animation: "none !important", transition: "none !important" } },
};

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: RADIUS,
    fontSize: 12.5,
    bgcolor: "#fff",
    transition: ease,
    "& fieldset": { borderColor: `${color}66` },
    "&:hover fieldset": { borderColor: color },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${color}24` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1.5 },
  },
});

export default function PromoteStructure() {
  const dispatch = useDispatch();
  const { saving, error, success, options } = useSelector((state) => state.exam);
  const [fromSession, setFromSession] = useState("");
  const [toSession, setToSession] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    dispatch(fetchExamOptions());
  }, [dispatch]);

  const sessions = options?.sessions || [];
  const toSessionOptions = sessions.filter((s) => s.value !== fromSession);

  const labelOf = (value) => sessions.find((s) => s.value === value)?.label || value;

  const handleFromChange = (value) => {
    setFromSession(value);
    setFormError("");
    if (value && value === toSession) setToSession("");
  };

  const handleSwap = () => {
    setFormError("");
    setFromSession(toSession);
    setToSession(fromSession);
  };

  const handlePromoteClick = () => {
    setFormError("");
    if (!fromSession || !toSession) {
      setFormError("Please select both From Session and To Session.");
      return;
    }
    if (fromSession === toSession) {
      setFormError("From Session and To Session must be different.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleExecute = () => {
    setConfirmOpen(false);
    dispatch(promoteStructureExecute({ fromSession, toSession }));
  };

  const ready = Boolean(fromSession && toSession);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        background: "linear-gradient(160deg,#eef2ff 0%,#f8fafc 45%,#fff7ed 100%)",
        p: { xs: 1.5, sm: 2, md: 2.5 },
      }}
    >
      <GlobalStyles styles={globalStyles} />

      <Card
        elevation={0}
        sx={{
          borderRadius: RADIUS,
          border: "1px solid #e6e8f5",
          boxShadow: "0 4px 20px rgba(99,102,241,0.08)",
          overflow: "hidden",
          maxWidth: 980,
          animation: "psFade .35s ease both",
        }}
      >
        <Box sx={{ height: 3, background: RAINBOW, backgroundSize: "200% 100%", animation: "psShine 6s linear infinite" }} />
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
            <Box
              sx={{
                width: 26, height: 26, display: "grid", placeItems: "center", color: "#fff", borderRadius: RADIUS,
                background: "linear-gradient(135deg,#f97316,#ec4899)",
              }}
            >
              <DriveFileMoveIcon sx={{ fontSize: 16 }} />
            </Box>
            <Typography
              sx={{
                background: "linear-gradient(90deg,#6366f1,#ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 800,
                fontSize: 13.5,
                letterSpacing: 0.3,
              }}
            >
              Promote Exam Structure
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: 11.5, color: "#64748b", mb: 2 }}>
            Copy the exam setup from one session into the next. Pick both sessions, then promote.
          </Typography>

          {/* What gets copied */}
          <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
            {COPY_ITEMS.map(({ label, color, Icon }) => (
              <Chip
                key={label}
                size="small"
                icon={<Icon sx={{ fontSize: 14, color: `${color} !important` }} />}
                label={label}
                sx={{
                  height: 22, fontSize: 10.5, fontWeight: 600, borderRadius: RADIUS, color,
                  background: `${color}14`, border: `1px solid ${color}44`,
                }}
              />
            ))}
          </Stack>

          {/* From -> To */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr auto 1fr auto" },
              gap: { xs: 1.2, sm: 1.2 },
              alignItems: "center",
              p: 1.5,
              borderRadius: RADIUS,
              border: "1px dashed #c7d2fe",
              background: "linear-gradient(90deg,#f5f3ff,#f0fdfa)",
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#4f46e5", mb: 0.4 }}>From session</Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={fromSession}
                onChange={(e) => handleFromChange(e.target.value)}
                SelectProps={{ displayEmpty: true }}
                sx={fieldSx("#6366f1")}
              >
                <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                  Select source session
                </MenuItem>
                {sessions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Stack direction="row" justifyContent="center" alignItems="center" sx={{ display: { xs: "none", sm: "flex" }, pt: 2 }}>
              <Button
                size="small"
                onClick={handleSwap}
                disabled={!fromSession && !toSession}
                title="Swap sessions"
                sx={{
                  minWidth: 0, p: 0.7, borderRadius: RADIUS, color: "#8b5cf6", border: "1px solid #ddd6fe", background: "#fff",
                  transition: ease, "&:hover": { background: "#f5f3ff", borderColor: "#8b5cf6" },
                }}
              >
                <SwapHorizIcon sx={{ fontSize: 17 }} />
              </Button>
            </Stack>

            <Box>
              <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: "#0d9488", mb: 0.4 }}>To session</Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={toSession}
                onChange={(e) => { setToSession(e.target.value); setFormError(""); }}
                SelectProps={{ displayEmpty: true }}
                sx={fieldSx("#14b8a6")}
              >
                <MenuItem value="" sx={{ fontSize: 12, color: "#94a3b8" }}>
                  Select target session
                </MenuItem>
                {toSessionOptions.map((s) => (
                  <MenuItem key={s.value} value={s.value} sx={{ fontSize: 12 }}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Button
              variant="contained"
              disableElevation
              startIcon={<DriveFileMoveIcon sx={{ fontSize: 16 }} />}
              disabled={saving}
              onClick={handlePromoteClick}
              sx={{
                alignSelf: { xs: "stretch", sm: "end" },
                background: "linear-gradient(90deg,#f97316,#f59e0b,#ec4899)",
                backgroundSize: "200% 100%",
                "&:hover": { backgroundPosition: "100% 0", transform: "translateY(-1px)", boxShadow: "0 6px 14px rgba(249,115,22,0.3)" },
                "&.Mui-disabled": { background: "#e2e8f0", color: "#94a3b8" },
                textTransform: "none",
                fontSize: 12.5,
                fontWeight: 700,
                height: 36,
                px: 2.6,
                borderRadius: RADIUS,
                transition: ease,
              }}
            >
              {saving ? "Promoting..." : "Promote"}
            </Button>
          </Box>

          {/* Live summary */}
          {ready ? (
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              sx={{ mt: 1.5, animation: "psFade .25s ease both" }}
            >
              <Chip size="small" label={labelOf(fromSession)} sx={{ height: 22, fontSize: 11, fontWeight: 700, borderRadius: RADIUS, color: "#fff", background: "#6366f1" }} />
              <ArrowForwardIcon sx={{ fontSize: 16, color: "#f59e0b", animation: "psNudge 1.4s ease-in-out infinite" }} />
              <Chip size="small" label={labelOf(toSession)} sx={{ height: 22, fontSize: 11, fontWeight: 700, borderRadius: RADIUS, color: "#fff", background: "#14b8a6" }} />
              <Typography sx={{ fontSize: 11, color: "#64748b" }}>Ready to promote</Typography>
            </Stack>
          ) : null}

          {formError ? (
            <Alert severity="error" sx={{ mt: 1.5, fontSize: 12, py: 0, borderRadius: RADIUS, animation: "psFade .25s ease both" }}>
              {formError}
            </Alert>
          ) : null}
        </CardContent>
      </Card>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: RADIUS, overflow: "hidden" } }}
      >
        <Box sx={{ height: 3, background: RAINBOW }} />
        <DialogTitle
          sx={{
            fontSize: 13.5, fontWeight: 700, color: "#312e81", py: 1.3,
            background: "linear-gradient(90deg,#eef2ff,#fdf2f8)",
          }}
        >
          Promote Exam Structure?
        </DialogTitle>
        <DialogContent sx={{ fontSize: 12, color: "#475569", pt: 2 }}>
          <Box sx={{ mt: 2 }}>
            This will copy exam systems, grading systems and terms from{" "}
            <Box component="b" sx={{ color: "#4f46e5" }}>{labelOf(fromSession)}</Box> to{" "}
            <Box component="b" sx={{ color: "#0d9488" }}>{labelOf(toSession)}</Box>. Existing records in the target session are kept.
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5, gap: 0.5 }}>
          <Button
            size="small"
            onClick={() => setConfirmOpen(false)}
            sx={{ textTransform: "none", fontSize: 12, color: "#64748b", borderRadius: RADIUS, transition: ease, "&:hover": { background: "#f1f5f9" } }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            disableElevation
            onClick={handleExecute}
            sx={{
              textTransform: "none",
              fontSize: 12,
              fontWeight: 700,
              borderRadius: RADIUS,
              background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
              backgroundSize: "200% 100%",
              transition: ease,
              "&:hover": { backgroundPosition: "100% 0", transform: "translateY(-1px)" },
            }}
          >
            Promote
          </Button>
        </DialogActions>
      </Dialog>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </Box>
  );
}