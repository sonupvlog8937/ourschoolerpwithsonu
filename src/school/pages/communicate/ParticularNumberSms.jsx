import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Close, PhoneOutlined, Search, Send, UploadFileOutlined } from "@mui/icons-material";
import { CommunicateShell } from "./communicateTheme";
import {
  clearParticularNumberSmsNotice,
  fetchParticularNumberSmsOptions,
  sendParticularNumberSms,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const PHONE_COLOR = "#0d9488";
const CHIP_COLORS = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6"];
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MAX_NUMBERS = 100;
const MAX_MESSAGE_LENGTH = 160;
const PREVIEW_LIMIT = 12;
const EMPTY_LIST = [];

const fieldSx = (color = ACCENT) => ({
  "& .MuiInputBase-root": {
    borderRadius: R,
    fontSize: 12,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: alpha(color, 0.6) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const labelSx = (color = ACCENT) => ({
  display: "flex",
  alignItems: "center",
  gap: 0.75,
  fontSize: 11.5,
  fontWeight: 700,
  color,
  "&::before": { content: '""', width: 3, height: 12, bgcolor: color, borderRadius: "1px" },
});

const parseNumbers = (value) => {
  const entries = value.split(/[,\n;]/).map((number) => number.trim()).filter(Boolean);
  const numbers = new Set();
  let invalidCount = 0;

  entries.forEach((entry) => {
    const normalized = entry.replace(/[^\d+]/g, "");
    if (!/^\+?\d{7,15}$/.test(normalized)) {
      invalidCount += 1;
    } else {
      numbers.add(normalized);
    }
  });

  return { numbers: [...numbers], invalidCount };
};

export default function ParticularNumberSms() {
  useDocumentTitle("Particular Number SMS");
  const dispatch = useDispatch();
  const {
    particularNumberSmsTemplates,
    particularNumberSmsOptionsLoading,
    particularNumberSmsOptionsError,
    particularNumberSmsSending,
    particularNumberSmsError,
    particularNumberSmsSuccess,
  } = useSelector((state) => state.communication);

  const [numberInput, setNumberInput] = useState("");
  const [message, setMessage] = useState("");
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const { numbers, invalidCount } = useMemo(() => parseNumbers(numberInput), [numberInput]);
  const templates = particularNumberSmsTemplates || EMPTY_LIST;
  const filteredTemplates = useMemo(() => {
    const query = templateSearch.trim().toLowerCase();
    return templates.filter((template) =>
      !query || `${template.name} ${template.content}`.toLowerCase().includes(query)
    );
  }, [templates, templateSearch]);

  const errorMessage = particularNumberSmsError || particularNumberSmsOptionsError;
  const canSend = numbers.length > 0
    && numbers.length <= MAX_NUMBERS
    && invalidCount === 0
    && Boolean(message.trim())
    && !particularNumberSmsSending;
  const numberPct = Math.min((numbers.length / MAX_NUMBERS) * 100, 100);
  const messagePct = Math.min((message.length / MAX_MESSAGE_LENGTH) * 100, 100);

  useEffect(() => {
    dispatch(fetchParticularNumberSmsOptions());
    return () => dispatch(clearParticularNumberSmsNotice());
  }, [dispatch]);

  const handleSend = () => {
    dispatch(sendParticularNumberSms({ numbers, message: message.trim() })).then((result) => {
      if (sendParticularNumberSms.fulfilled.match(result)) {
        setNumberInput("");
        setMessage("");
      }
    });
  };

  const closeNotice = () => dispatch(clearParticularNumberSmsNotice());

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 } }}>
        <Paper
          elevation={0}
          sx={{
            maxWidth: 1320,
            mx: "auto",
            overflow: "hidden",
            border: `1px solid ${alpha(ACCENT, 0.25)}`,
            borderTop: `3px solid ${ACCENT}`,
            borderRadius: R,
            bgcolor: "#fff",
            boxShadow: `0 6px 22px -12px ${alpha(ACCENT, 0.5)}`,
          }}
        >
          {/* Header */}
          <Box
            display="flex"
            alignItems="center"
            gap={1.25}
            px={{ xs: 1.5, md: 2.5 }}
            py={1.4}
            borderBottom="1px solid #e5e7eb"
            sx={{ background: `linear-gradient(90deg, ${alpha(PHONE_COLOR, 0.1)}, ${alpha(ACCENT, 0.05)})` }}
          >
            <Box sx={{ width: 26, height: 26, borderRadius: R, display: "grid", placeItems: "center", color: "#fff", background: `linear-gradient(135deg, ${PHONE_COLOR}, #14b8a6)` }}>
              <PhoneOutlined sx={{ fontSize: 15 }} />
            </Box>
            <Typography fontSize={13} fontWeight={700} color={PHONE_COLOR}>Send SMS to Numbers</Typography>
            <Chip
              size="small"
              label={`Max ${MAX_NUMBERS} numbers`}
              sx={{ height: 19, fontSize: 10, fontWeight: 600, borderRadius: R, color: PHONE_COLOR, bgcolor: alpha(PHONE_COLOR, 0.12) }}
            />
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 1px minmax(0, 1.2fr)" },
              px: { xs: 1.5, md: 2.5 },
              py: 3,
              minHeight: 318,
            }}
          >
            {/* Numbers column */}
            <Box sx={{ pr: { xs: 0, md: 2.5 }, pb: { xs: 2.5, md: 0 } }}>
              <Typography sx={{ ...labelSx(PHONE_COLOR), mb: 0.9 }}>
                <Box component="span" color="error.main">*</Box> Phone Numbers
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={9}
                placeholder="8969737537, 7061127075, ..."
                value={numberInput}
                onChange={(event) => setNumberInput(event.target.value)}
                sx={{
                  ...fieldSx(PHONE_COLOR),
                  "& .MuiOutlinedInput-root": { ...fieldSx(PHONE_COLOR)["& .MuiInputBase-root"], alignItems: "flex-start", minHeight: 213, bgcolor: alpha(PHONE_COLOR, 0.03) },
                  "& textarea": { fontSize: 12, lineHeight: 1.55 },
                }}
              />

              {/* Count progress */}
              <Box sx={{ mt: 1, height: 3, borderRadius: R, bgcolor: alpha(PHONE_COLOR, 0.12), overflow: "hidden" }}>
                <Box sx={{ height: "100%", width: `${numberPct}%`, bgcolor: numbers.length > MAX_NUMBERS ? "#ef4444" : PHONE_COLOR, transition: `width .4s ${EASE}` }} />
              </Box>
              <Stack direction="row" justifyContent="space-between" mt={0.6} gap={1} flexWrap="wrap">
                <Typography fontSize={10} color="#94a3b8">
                  Enter comma separated numbers e.g. 8969737537, 7061127075
                </Typography>
                <Typography fontSize={10} fontWeight={700} color={numbers.length > MAX_NUMBERS ? "error.main" : PHONE_COLOR}>
                  {numbers.length}/{MAX_NUMBERS}
                </Typography>
              </Stack>
              {invalidCount > 0 && (
                <Typography fontSize={10} color="error.main" mt={0.4}>
                  {invalidCount} invalid phone number(s); enter 7 to 15 digits.
                </Typography>
              )}

              {/* Live preview of valid numbers */}
              {numbers.length > 0 && (
                <Box sx={{ mt: 1.25, p: 1, borderRadius: R, border: `1px dashed ${alpha(PHONE_COLOR, 0.4)}`, bgcolor: alpha(PHONE_COLOR, 0.04) }}>
                  <Typography fontSize={10} fontWeight={700} color={PHONE_COLOR} mb={0.6}>
                    Valid numbers ({numbers.length})
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                    {numbers.slice(0, PREVIEW_LIMIT).map((number, index) => {
                      const c = CHIP_COLORS[index % CHIP_COLORS.length];
                      return (
                        <Chip
                          key={number}
                          size="small"
                          label={number}
                          sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: R, color: c, bgcolor: alpha(c, 0.12), border: `1px solid ${alpha(c, 0.3)}` }}
                        />
                      );
                    })}
                    {numbers.length > PREVIEW_LIMIT && (
                      <Chip size="small" label={`+${numbers.length - PREVIEW_LIMIT} more`} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: R, color: "#64748b", bgcolor: "#f1f5f9" }} />
                    )}
                  </Stack>
                </Box>
              )}
            </Box>

            <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" }, borderColor: alpha(ACCENT, 0.25) }} />

            {/* Message column */}
            <Box sx={{ pl: { xs: 0, md: 2.5 }, pt: { xs: 2, md: 0 }, borderTop: { xs: "1px solid #e5e7eb", md: "none" } }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.8}>
                <Typography sx={labelSx(ACCENT)}>Message</Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<UploadFileOutlined sx={{ fontSize: 14 }} />}
                  onClick={() => setTemplatesOpen(true)}
                  sx={{ textTransform: "none", fontSize: 10.5, fontWeight: 600, borderRadius: R, borderColor: alpha("#8b5cf6", 0.45), color: "#7c3aed", py: 0.25, "&:hover": { borderColor: "#7c3aed", bgcolor: alpha("#8b5cf6", 0.08) } }}
                >
                  Insert Template
                </Button>
              </Box>
              <TextField
                fullWidth
                multiline
                minRows={8}
                placeholder="Type your message here..."
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                sx={{
                  ...fieldSx(ACCENT),
                  "& .MuiOutlinedInput-root": { ...fieldSx(ACCENT)["& .MuiInputBase-root"], alignItems: "flex-start", minHeight: 180, bgcolor: alpha(ACCENT, 0.03) },
                  "& textarea": { fontSize: 12, lineHeight: 1.55 },
                }}
              />

              {/* Character progress */}
              <Box sx={{ mt: 1, height: 3, borderRadius: R, bgcolor: alpha(ACCENT, 0.12), overflow: "hidden" }}>
                <Box sx={{ height: "100%", width: `${messagePct}%`, bgcolor: message.length >= MAX_MESSAGE_LENGTH ? "#ef4444" : ACCENT, transition: `width .3s ${EASE}` }} />
              </Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mt={0.6}>
                <Typography fontSize={10.5} fontWeight={600} color={message.length >= MAX_MESSAGE_LENGTH ? "error.main" : "#94a3b8"}>
                  {message.length} / {MAX_MESSAGE_LENGTH}
                </Typography>
                <Button
                  variant="contained"
                  disabled={!canSend}
                  onClick={handleSend}
                  startIcon={particularNumberSmsSending
                    ? <CircularProgress size={14} color="inherit" />
                    : <Send sx={{ fontSize: 14 }} />}
                  sx={{
                    minWidth: 130,
                    mt: 1.25,
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: R,
                    color: "#fff !important", // white text on the send button
                    background: `linear-gradient(110deg, ${ACCENT}, ${alpha(ACCENT, 0.8)})`,
                    boxShadow: "none",
                    transition: `all .25s ${EASE}`,
                    "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(ACCENT, 0.7)}`, filter: "brightness(1.07)", transform: "translateY(-1px)" },
                    "&.Mui-disabled": { background: alpha(ACCENT, 0.4), color: "#fff !important" },
                  }}
                >
                  {particularNumberSmsSending ? "Sending..." : "Send SMS"}
                </Button>
              </Stack>
            </Box>
          </Box>
        </Paper>
      </Box>

      <Drawer
        anchor="right"
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 370 }, maxWidth: "100%", borderRadius: 0, borderTop: "3px solid #8b5cf6" } }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" px={2.5} py={1.5} borderBottom="1px solid #e5e7eb" sx={{ bgcolor: alpha("#8b5cf6", 0.05) }}>
          <Box display="flex" alignItems="center" gap={0.75}>
            <UploadFileOutlined sx={{ fontSize: 16, color: "#7c3aed" }} />
            <Typography fontSize={13.5} fontWeight={700} color="#7c3aed">Insert Template</Typography>
          </Box>
          <IconButton size="small" onClick={() => setTemplatesOpen(false)} aria-label="Close templates" sx={{ borderRadius: R }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        <Box p={2.5}>
          <TextField
            fullWidth
            size="small"
            value={templateSearch}
            onChange={(event) => setTemplateSearch(event.target.value)}
            placeholder="Search templates..."
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={fieldSx("#8b5cf6")}
          />
          <Stack spacing={1} mt={2}>
            {particularNumberSmsOptionsLoading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress size={22} sx={{ color: ACCENT }} />
              </Box>
            ) : filteredTemplates.length ? filteredTemplates.map((template, index) => {
              const tc = CHIP_COLORS[index % CHIP_COLORS.length];
              return (
                <Button
                  key={template._id}
                  onClick={() => {
                    setMessage(template.content.slice(0, MAX_MESSAGE_LENGTH));
                    setTemplatesOpen(false);
                  }}
                  sx={{
                    display: "block",
                    textAlign: "left",
                    textTransform: "none",
                    color: "#334155",
                    border: "1px solid #e8ebf1",
                    borderLeft: `3px solid ${tc}`,
                    borderRadius: R,
                    p: 1.25,
                    transition: `all .2s ${EASE}`,
                    "&:hover": { borderColor: tc, bgcolor: alpha(tc, 0.06), transform: "translateX(2px)" },
                  }}
                >
                  <Typography fontSize={12} fontWeight={700} color={tc}>{template.name}</Typography>
                  <Typography fontSize={10.5} color="text.secondary" mt={0.4} sx={{ whiteSpace: "pre-wrap" }}>
                    {template.content}
                  </Typography>
                </Button>
              );
            }) : (
              <Typography color="text.secondary" fontSize={12} textAlign="center" py={5}>
                No templates found
              </Typography>
            )}
          </Stack>
        </Box>
      </Drawer>

      <Snackbar
        open={Boolean(errorMessage || particularNumberSmsSuccess)}
        autoHideDuration={5000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={errorMessage ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {errorMessage || particularNumberSmsSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}