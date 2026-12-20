import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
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
  List,
  ListItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  AttachFile,
  CheckCircleOutline,
  Close,
  EmailOutlined,
  History,
  RadioButtonUnchecked,
  Send,
} from "@mui/icons-material";
import { CommunicateShell } from "./communicateTheme";
import {
  clearParticularEmailNotice,
  fetchParticularEmailLogs,
  sendParticularEmail,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e"; // brand accent passed to the shell
const EMAIL_COLOR = "#2563eb";
const SUBJECT_COLOR = "#7c3aed";
const MESSAGE_COLOR = "#0d9488";
const ATTACH_COLOR = "#f59e0b";
const FILE_COLORS = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899"];
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const MAX_RECIPIENTS = 50;
const MAX_SUBJECT_LENGTH = 200;
const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;
const PREVIEW_LIMIT = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldSx = (color) => ({
  "& .MuiOutlinedInput-root": {
    bgcolor: alpha(color, 0.04),
    borderRadius: R,
    fontSize: 12,
    transition: "box-shadow .2s, background-color .2s",
    "& fieldset": { borderColor: alpha(color, 0.25) },
    "&:hover fieldset": { borderColor: alpha(color, 0.6) },
    "&.Mui-focused": { bgcolor: "#fff", boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused fieldset": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputBase-input": { fontSize: 12 },
  "& textarea": { fontSize: 12, lineHeight: 1.55 },
});

const labelSx = (color) => ({
  display: "flex",
  alignItems: "center",
  gap: 0.75,
  fontSize: 11.5,
  fontWeight: 700,
  color,
  "&::before": { content: '""', width: 3, height: 12, bgcolor: color, borderRadius: "1px" },
});

const parseEmails = (value) => {
  const entries = value.split(/[,\n;]/).map((email) => email.trim()).filter(Boolean);
  const emails = [...new Set(entries.map((email) => email.toLowerCase()))];
  const invalidCount = emails.filter((email) => !EMAIL_PATTERN.test(email)).length;
  return { emails, invalidCount };
};

const formatBytes = (bytes) => {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
};

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
};

function ReadinessItem({ complete, label, value, color }) {
  const Icon = complete ? CheckCircleOutline : RadioButtonUnchecked;
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} py={0.8}>
      <Stack direction="row" alignItems="center" gap={0.75} minWidth={0}>
        <Icon sx={{ fontSize: 15, color: complete ? "#16a34a" : "#cbd5e1", transition: "color .25s" }} />
        <Typography fontSize={11} fontWeight={complete ? 600 : 400} color={complete ? color : "#64748b"}>{label}</Typography>
      </Stack>
      <Typography fontSize={10} fontWeight={complete ? 600 : 400} color={complete ? "#16a34a" : "#94a3b8"} textAlign="right">
        {value}
      </Typography>
    </Stack>
  );
}

ReadinessItem.propTypes = {
  complete: PropTypes.bool.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
};

export default function ParticularEmail() {
  useDocumentTitle("Particular Email Address");
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const {
    particularEmailSending,
    particularEmailError,
    particularEmailSuccess,
    particularEmailLogs,
    particularEmailLogsLoading,
    particularEmailLogsError,
  } = useSelector((state) => state.communication);

  const [recipientInput, setRecipientInput] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState("");
  const [logsOpen, setLogsOpen] = useState(false);
  const { emails, invalidCount } = useMemo(() => parseEmails(recipientInput), [recipientInput]);
  const totalAttachmentBytes = attachments.reduce((total, file) => total + file.size, 0);

  const recipientsReady = emails.length > 0 && emails.length <= MAX_RECIPIENTS && invalidCount === 0;
  const subjectReady = Boolean(subject.trim()) && subject.length <= MAX_SUBJECT_LENGTH;
  const messageReady = Boolean(message.trim());
  const canSend = recipientsReady && subjectReady && messageReady && !particularEmailSending;
  const noticeError = particularEmailError || particularEmailLogsError || attachmentError;
  const readyCount = [recipientsReady, subjectReady, messageReady].filter(Boolean).length;
  const readyPct = (readyCount / 3) * 100;

  useEffect(() => {
    dispatch(clearParticularEmailNotice());
    return () => dispatch(clearParticularEmailNotice());
  }, [dispatch]);

  const clearAll = () => {
    setRecipientInput("");
    setSubject("");
    setMessage("");
    setAttachments([]);
    setAttachmentError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addAttachments = (files) => {
    setAttachmentError("");
    const nextFiles = [...attachments];
    let rejected = false;

    Array.from(files).forEach((file) => {
      const alreadyAdded = nextFiles.some((existing) =>
        existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified
      );
      if (alreadyAdded) return;
      const currentSize = nextFiles.reduce((total, current) => total + current.size, 0);
      if (nextFiles.length >= MAX_ATTACHMENTS || currentSize + file.size > MAX_ATTACHMENT_BYTES) {
        rejected = true;
        return;
      }
      nextFiles.push(file);
    });

    setAttachments(nextFiles);
    if (rejected) setAttachmentError("Attachments are limited to 5 files and 7 MB total.");
  };

  const handleSend = () => {
    const formData = new FormData();
    formData.append("recipients", emails.join(","));
    formData.append("subject", subject.trim());
    formData.append("message", message.trim());
    attachments.forEach((file) => formData.append("attachments", file));

    dispatch(sendParticularEmail(formData)).then((result) => {
      if (sendParticularEmail.fulfilled.match(result)) clearAll();
    });
  };

  const openLogs = () => {
    setLogsOpen(true);
    dispatch(fetchParticularEmailLogs());
  };

  const closeNotice = () => {
    setAttachmentError("");
    dispatch(clearParticularEmailNotice());
  };

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 } }}>
        <Box
          sx={{
            maxWidth: 1320,
            mx: "auto",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 232px" },
            alignItems: "start",
            gap: 2,
          }}
        >
          {/* Compose card */}
          <Paper
            elevation={0}
            sx={{
              overflow: "hidden",
              border: `1px solid ${alpha(EMAIL_COLOR, 0.25)}`,
              borderTop: `3px solid ${EMAIL_COLOR}`,
              borderRadius: R,
              bgcolor: "#fff",
              boxShadow: `0 6px 22px -12px ${alpha(EMAIL_COLOR, 0.5)}`,
            }}
          >
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              gap={1}
              px={{ xs: 1.5, md: 2.5 }}
              py={1.4}
              borderBottom="1px solid #e8ebf1"
              sx={{ background: `linear-gradient(90deg, ${alpha(EMAIL_COLOR, 0.1)}, ${alpha(SUBJECT_COLOR, 0.05)})` }}
            >
              <Stack direction="row" alignItems="center" gap={1.25}>
                <Box sx={{ width: 26, height: 26, display: "grid", placeItems: "center", color: "#fff", background: `linear-gradient(135deg, ${EMAIL_COLOR}, ${SUBJECT_COLOR})`, borderRadius: R }}>
                  <EmailOutlined sx={{ fontSize: 16 }} />
                </Box>
                <Typography fontSize={13} fontWeight={700} color={EMAIL_COLOR}>Send Email</Typography>
                <Chip
                  size="small"
                  label={`Up to ${MAX_RECIPIENTS} recipients · ${MAX_ATTACHMENTS} attachments`}
                  sx={{ display: { xs: "none", sm: "inline-flex" }, height: 19, fontSize: 10, fontWeight: 600, borderRadius: R, color: EMAIL_COLOR, bgcolor: alpha(EMAIL_COLOR, 0.12) }}
                />
              </Stack>
              <Button
                size="small"
                variant="outlined"
                startIcon={<History sx={{ fontSize: 14 }} />}
                onClick={openLogs}
                sx={{ textTransform: "none", fontSize: 10.5, fontWeight: 600, borderRadius: R, borderColor: alpha(SUBJECT_COLOR, 0.45), color: SUBJECT_COLOR, "&:hover": { borderColor: SUBJECT_COLOR, bgcolor: alpha(SUBJECT_COLOR, 0.08) } }}
              >
                Sent log
              </Button>
            </Box>

            <Box px={{ xs: 1.5, md: 2.5 }} py={2.25}>
              {/* To */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.7}>
                <Typography sx={labelSx(EMAIL_COLOR)}>To</Typography>
                <Typography fontSize={10} fontWeight={700} color={emails.length > MAX_RECIPIENTS ? "error.main" : EMAIL_COLOR}>
                  {emails.length} / {MAX_RECIPIENTS}
                </Typography>
              </Stack>
              <TextField
                fullWidth
                multiline
                minRows={2}
                maxRows={4}
                placeholder="Emails separated by commas, or paste a column from Excel"
                value={recipientInput}
                onChange={(event) => setRecipientInput(event.target.value)}
                sx={fieldSx(EMAIL_COLOR)}
              />
              <Box sx={{ mt: 0.8, height: 3, borderRadius: R, bgcolor: alpha(EMAIL_COLOR, 0.12), overflow: "hidden" }}>
                <Box sx={{ height: "100%", width: `${Math.min((emails.length / MAX_RECIPIENTS) * 100, 100)}%`, bgcolor: emails.length > MAX_RECIPIENTS ? "#ef4444" : EMAIL_COLOR, transition: `width .4s ${EASE}` }} />
              </Box>
              {invalidCount > 0 && (
                <Typography fontSize={10} color="error.main" mt={0.5}>
                  {invalidCount} invalid email address(es).
                </Typography>
              )}
              {emails.length > 0 && (
                <Stack direction="row" flexWrap="wrap" gap={0.5} mt={1}>
                  {emails.slice(0, PREVIEW_LIMIT).map((email) => {
                    const valid = EMAIL_PATTERN.test(email);
                    const c = valid ? "#16a34a" : "#ef4444";
                    return (
                      <Chip
                        key={email}
                        size="small"
                        label={email}
                        sx={{ height: 20, fontSize: 10.5, fontWeight: 600, borderRadius: R, color: c, bgcolor: alpha(c, 0.1), border: `1px solid ${alpha(c, 0.3)}`, maxWidth: "100%" }}
                      />
                    );
                  })}
                  {emails.length > PREVIEW_LIMIT && (
                    <Chip size="small" label={`+${emails.length - PREVIEW_LIMIT} more`} sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: R, color: "#64748b", bgcolor: "#f1f5f9" }} />
                  )}
                </Stack>
              )}

              {/* Subject */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2} mb={0.7}>
                <Typography sx={labelSx(SUBJECT_COLOR)}>Subject</Typography>
                <Typography fontSize={10} fontWeight={600} color={subject.length > MAX_SUBJECT_LENGTH ? "error.main" : "#94a3b8"}>
                  {subject.length} / {MAX_SUBJECT_LENGTH}
                </Typography>
              </Stack>
              <TextField
                fullWidth
                value={subject}
                onChange={(event) => setSubject(event.target.value.slice(0, MAX_SUBJECT_LENGTH))}
                placeholder="e.g. Annual Day invitation"
                sx={fieldSx(SUBJECT_COLOR)}
              />

              {/* Message */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2} mb={0.7}>
                <Typography sx={labelSx(MESSAGE_COLOR)}>Message</Typography>
                <Typography fontSize={10} fontWeight={600} color="#94a3b8">{message.length} characters</Typography>
              </Stack>
              <TextField
                fullWidth
                multiline
                minRows={7}
                maxRows={14}
                placeholder="Write your message here..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                sx={fieldSx(MESSAGE_COLOR)}
              />

              <Divider sx={{ my: 1.75, borderStyle: "dashed" }} />

              {/* Attachments */}
              <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
                <input
                  ref={fileInputRef}
                  hidden
                  multiple
                  type="file"
                  onChange={(event) => {
                    addAttachments(event.target.files || []);
                    event.target.value = "";
                  }}
                />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AttachFile sx={{ fontSize: 14 }} />}
                  onClick={() => fileInputRef.current?.click()}
                  sx={{ textTransform: "none", fontSize: 10.5, fontWeight: 600, borderRadius: R, borderColor: alpha(ATTACH_COLOR, 0.55), color: "#b45309", "&:hover": { borderColor: ATTACH_COLOR, bgcolor: alpha(ATTACH_COLOR, 0.1) } }}
                >
                  Attach files
                </Button>
                <Typography fontSize={10} color="#94a3b8">
                  Optional · up to {MAX_ATTACHMENTS} files, {formatBytes(MAX_ATTACHMENT_BYTES)} total
                </Typography>
              </Stack>
              {attachments.length > 0 && (
                <Stack direction="row" flexWrap="wrap" gap={0.75} mt={1.25}>
                  {attachments.map((file, index) => {
                    const c = FILE_COLORS[index % FILE_COLORS.length];
                    return (
                      <Chip
                        key={`${file.name}-${file.lastModified}-${index}`}
                        size="small"
                        label={`${file.name} · ${formatBytes(file.size)}`}
                        onDelete={() => {
                          setAttachments((current) => current.filter((_, fileIndex) => fileIndex !== index));
                          setAttachmentError("");
                        }}
                        sx={{
                          maxWidth: "100%",
                          height: 22,
                          fontSize: 10.5,
                          fontWeight: 600,
                          borderRadius: R,
                          color: c,
                          bgcolor: alpha(c, 0.1),
                          border: `1px solid ${alpha(c, 0.35)}`,
                          "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
                          "& .MuiChip-deleteIcon": { fontSize: 14, color: "inherit", opacity: 0.7 },
                        }}
                      />
                    );
                  })}
                  <Typography fontSize={10} color="#94a3b8" alignSelf="center">
                    {formatBytes(totalAttachmentBytes)} total
                  </Typography>
                </Stack>
              )}
            </Box>
          </Paper>

          {/* Readiness card */}
          <Paper
            elevation={0}
            sx={{
              p: 1.75,
              position: { md: "sticky" },
              top: { md: 16 },
              border: `1px solid ${alpha("#16a34a", 0.25)}`,
              borderTop: "3px solid #16a34a",
              borderRadius: R,
              bgcolor: "#fff",
              boxShadow: "0 6px 22px -14px rgba(22,163,74,.5)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.75}>
              <Typography fontSize={12} fontWeight={700} color="#15803d">Ready to send</Typography>
              <Chip size="small" label={`${readyCount}/3`} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R, color: "#15803d", bgcolor: alpha("#16a34a", 0.12) }} />
            </Stack>
            <Box sx={{ mb: 0.75, height: 3, borderRadius: R, bgcolor: alpha("#16a34a", 0.12), overflow: "hidden" }}>
              <Box sx={{ height: "100%", width: `${readyPct}%`, background: "linear-gradient(90deg,#16a34a,#14b8a6)", transition: `width .4s ${EASE}` }} />
            </Box>
            <ReadinessItem complete={recipientsReady} label="Recipients" value={`${emails.length} added`} color={EMAIL_COLOR} />
            <Divider sx={{ borderStyle: "dashed" }} />
            <ReadinessItem complete={subjectReady} label="Subject" value={subjectReady ? "Ready" : "Missing"} color={SUBJECT_COLOR} />
            <Divider sx={{ borderStyle: "dashed" }} />
            <ReadinessItem complete={messageReady} label="Message" value={messageReady ? "Ready" : "Missing"} color={MESSAGE_COLOR} />
            <Divider sx={{ borderStyle: "dashed" }} />
            <ReadinessItem
              complete={attachments.length > 0}
              label="Attachments"
              value={attachments.length ? `${attachments.length} added` : "None"}
              color={ATTACH_COLOR}
            />
            <Button
              fullWidth
              variant="contained"
              disabled={!canSend}
              onClick={handleSend}
              startIcon={particularEmailSending ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 14 }} />}
              sx={{
                mt: 1.5,
                textTransform: "none",
                fontSize: 11.5,
                fontWeight: 700,
                borderRadius: R,
                color: "#fff !important", // white text on the send button
                background: `linear-gradient(110deg, ${EMAIL_COLOR}, ${alpha(EMAIL_COLOR, 0.8)})`,
                boxShadow: "none",
                transition: `all .25s ${EASE}`,
                "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(EMAIL_COLOR, 0.7)}`, filter: "brightness(1.07)", transform: "translateY(-1px)" },
                "&.Mui-disabled": { background: alpha(EMAIL_COLOR, 0.4), color: "#fff !important" },
              }}
            >
              {particularEmailSending ? "Sending..." : "Send Email"}
            </Button>
            <Button
              fullWidth
              size="small"
              disabled={particularEmailSending}
              onClick={clearAll}
              sx={{ mt: 0.5, textTransform: "none", fontSize: 10.5, fontWeight: 600, borderRadius: R, color: "#64748b", "&:hover": { bgcolor: alpha("#ef4444", 0.08), color: "#dc2626" } }}
            >
              Clear all
            </Button>
          </Paper>
        </Box>
      </Box>

      <Drawer
        anchor="right"
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 520 }, maxWidth: "100%", borderRadius: 0, borderTop: `3px solid ${SUBJECT_COLOR}` } }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" px={2.5} py={1.5} borderBottom="1px solid #e5e7eb" sx={{ bgcolor: alpha(SUBJECT_COLOR, 0.05) }}>
          <Box>
            <Typography fontSize={13.5} fontWeight={700} color={SUBJECT_COLOR}>Sent log</Typography>
            <Typography fontSize={10} color="#94a3b8">Latest {particularEmailLogs.length} email record(s)</Typography>
          </Box>
          <IconButton size="small" onClick={() => setLogsOpen(false)} aria-label="Close sent log" sx={{ borderRadius: R }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>
        {particularEmailLogsLoading ? (
          <Box display="flex" justifyContent="center" py={5}><CircularProgress size={24} sx={{ color: SUBJECT_COLOR }} /></Box>
        ) : particularEmailLogs.length ? (
          <List disablePadding>
            {particularEmailLogs.map((record, index) => {
              const statusColor = record.status === "Sent" ? "#16a34a" : record.status === "Failed" ? "#ef4444" : "#f59e0b";
              return (
                <Box key={record._id}>
                  {index > 0 && <Divider />}
                  <ListItem
                    alignItems="flex-start"
                    sx={{ px: 2.5, py: 1.5, borderLeft: `3px solid ${statusColor}`, transition: "background-color .2s", "&:hover": { bgcolor: alpha(statusColor, 0.05) } }}
                  >
                    <Box width="100%" minWidth={0}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                        <Typography fontSize={12} fontWeight={700} noWrap>{record.subject || "(No subject)"}</Typography>
                        <Chip
                          size="small"
                          label={record.status}
                          sx={{ height: 19, fontSize: 10, fontWeight: 700, borderRadius: R, color: statusColor, bgcolor: alpha(statusColor, 0.12), border: `1px solid ${alpha(statusColor, 0.35)}` }}
                        />
                      </Stack>
                      <Typography fontSize={10} color="#64748b" mt={0.5}>{formatDate(record.createdAt)}</Typography>
                      <Typography fontSize={10.5} color="#475569" mt={0.75} sx={{ overflowWrap: "anywhere" }}>
                        {(record.recipients || []).slice(0, 3).join(", ")}
                        {(record.recipients || []).length > 3 ? ` +${record.recipients.length - 3} more` : ""}
                      </Typography>
                      {record.attachments?.length > 0 && (
                        <Typography fontSize={10} color="#b45309" mt={0.5}>
                          {record.attachments.length} attachment(s)
                        </Typography>
                      )}
                    </Box>
                  </ListItem>
                </Box>
              );
            })}
          </List>
        ) : (
          <Box p={3} textAlign="center">
            <Typography fontSize={12} color="#64748b">No sent emails found.</Typography>
          </Box>
        )}
      </Drawer>

      <Snackbar
        open={Boolean(noticeError || particularEmailSuccess)}
        autoHideDuration={5000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={noticeError ? "error" : "success"} variant="filled" onClose={closeNotice} sx={{ borderRadius: R, fontSize: 12.5 }}>
          {noticeError || particularEmailSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}