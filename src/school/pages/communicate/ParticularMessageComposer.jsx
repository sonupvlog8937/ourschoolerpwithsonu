import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Avatar,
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
import {
  Close,
  EmailOutlined,
  Search,
  Send,
  SmsOutlined,
  UploadFileOutlined,
} from "@mui/icons-material";
import { CommunicateShell } from "./communicateTheme";
import {
  clearParticularStaffMessageNotice,
  clearParticularStudentMessageNotice,
  fetchParticularStaffOptions,
  fetchParticularStudentOptions,
  searchParticularStaff,
  searchParticularStudents,
  sendParticularStaffMessage,
  sendParticularStudentMessage,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const CHANNEL_COLORS = { sms: "#f4511e", email: "#2563eb" };
const TYPE_COLORS = { student: "#6366f1", staff: "#0d9488" };
const AVATAR_COLORS = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#ef4444"];
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EMPTY_LIST = [];
const MAX_RECIPIENTS = 50;
const STUDENT_FLOW = {
  clearNotice: clearParticularStudentMessageNotice,
  fetchOptions: fetchParticularStudentOptions,
  searchRecipients: searchParticularStudents,
  send: sendParticularStudentMessage,
};
const STAFF_FLOW = {
  clearNotice: clearParticularStaffMessageNotice,
  fetchOptions: fetchParticularStaffOptions,
  searchRecipients: searchParticularStaff,
  send: sendParticularStaffMessage,
};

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

const initialsOf = (name = "") => name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
const colorFor = (name = "") => AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length];

function ChannelChoice({ channel, selected, onClick }) {
  const isSms = channel === "sms";
  const Icon = isSms ? SmsOutlined : EmailOutlined;
  const color = CHANNEL_COLORS[channel];
  return (
    <Button
      type="button"
      onClick={onClick}
      variant="outlined"
      sx={{
        minHeight: 60,
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: 0.25,
        textTransform: "none",
        borderRadius: R,
        borderColor: selected ? color : alpha(color, 0.3),
        color: selected ? "#fff" : color,
        background: selected ? `linear-gradient(110deg, ${color}, ${alpha(color, 0.75)})` : alpha(color, 0.05),
        boxShadow: selected ? `0 6px 14px -6px ${alpha(color, 0.7)}` : "none",
        transition: `all .25s ${EASE}`,
        "&:hover": {
          borderColor: color,
          transform: "translateY(-1px)",
          background: selected ? `linear-gradient(110deg, ${color}, ${alpha(color, 0.75)})` : alpha(color, 0.1),
        },
      }}
    >
      <Icon sx={{ fontSize: 17 }} />
      <Typography fontSize={12} fontWeight={700} lineHeight={1.2}>{isSms ? "SMS" : "Email"}</Typography>
      <Typography fontSize={10} lineHeight={1.2} sx={{ opacity: 0.85 }}>
        {isSms ? "Text message" : "Email message"}
      </Typography>
    </Button>
  );
}

ChannelChoice.propTypes = {
  channel: PropTypes.oneOf(["sms", "email"]).isRequired,
  selected: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default function ParticularMessageComposer({ recipientType }) {
  const isStudent = recipientType === "student";
  const title = isStudent ? "Student Communication" : "Staff Communication";
  const searchPlaceholder = isStudent
    ? "Search by name, username, or class..."
    : "Search by name, role, or designation...";
  const flow = isStudent ? STUDENT_FLOW : STAFF_FLOW;
  const typeColor = TYPE_COLORS[recipientType];
  useDocumentTitle(isStudent ? "Particular Student Message" : "Particular Staff Message");
  const dispatch = useDispatch();
  const communication = useSelector((state) => state.communication);
  const options = isStudent ? communication.particularStudentOptions : communication.particularStaffOptions;
  const optionsLoading = isStudent ? communication.particularStudentOptionsLoading : communication.particularStaffOptionsLoading;
  const optionsError = isStudent ? communication.particularStudentOptionsError : communication.particularStaffOptionsError;
  const searchResults = isStudent ? communication.particularStudentStudents : communication.particularStaff;
  const searchLoading = isStudent ? communication.particularStudentSearchLoading : communication.particularStaffSearchLoading;
  const searchError = isStudent ? communication.particularStudentSearchError : communication.particularStaffSearchError;
  const sending = isStudent ? communication.particularStudentSending : communication.particularStaffSending;
  const sendError = isStudent ? communication.particularStudentMessageError : communication.particularStaffMessageError;
  const sendSuccess = isStudent ? communication.particularStudentMessageSuccess : communication.particularStaffMessageSuccess;

  const [channel, setChannel] = useState("sms");
  const [search, setSearch] = useState("");
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");

  const templates = options?.templates || EMPTY_LIST;
  const searchRecords = searchResults || EMPTY_LIST;
  const recipients = useMemo(() => {
    const byId = new Map();
    [...selectedRecipients, ...searchRecords].forEach((recipient) =>
      byId.set(String(recipient.id || recipient._id), recipient)
    );
    return [...byId.values()];
  }, [selectedRecipients, searchRecords]);
  const filteredTemplates = useMemo(() => {
    const query = templateSearch.trim().toLowerCase();
    return templates.filter((template) =>
      !query || `${template.name} ${template.content}`.toLowerCase().includes(query)
    );
  }, [templates, templateSearch]);
  const missingContacts = selectedRecipients.filter((recipient) =>
    channel === "email" ? !recipient.hasEmail : !recipient.hasPhone
  ).length;
  const smsLimitExceeded = channel === "sms" && message.length > 160;
  const canSend = selectedRecipients.length > 0
    && selectedRecipients.length <= MAX_RECIPIENTS
    && missingContacts === 0
    && Boolean(message.trim())
    && (channel !== "email" || Boolean(subject.trim()))
    && !smsLimitExceeded
    && !sending;
  const noticeError = sendError || searchError || optionsError;
  const chColor = CHANNEL_COLORS[channel];

  useEffect(() => {
    dispatch(flow.fetchOptions());
    return () => dispatch(flow.clearNotice());
  }, [dispatch, flow]);

  useEffect(() => {
    const timer = setTimeout(() => dispatch(flow.searchRecipients(search.trim())), 250);
    return () => clearTimeout(timer);
  }, [dispatch, flow, search]);

  const handleSend = () => {
    const recipientIds = selectedRecipients.map((recipient) => recipient.id || recipient._id);
    dispatch(flow.send({
      channel,
      ...(isStudent ? { studentIds: recipientIds } : { staffIds: recipientIds }),
      subject: channel === "email" ? subject.trim() : "",
      message: message.trim(),
    })).then((result) => {
      if (flow.send.fulfilled.match(result)) {
        setSubject("");
        setMessage("");
      }
    });
  };

  const closeNotice = () => dispatch(flow.clearNotice());
  const selectedIds = new Set(selectedRecipients.map((recipient) => String(recipient.id || recipient._id)));
  const selectedPct = Math.min((selectedRecipients.length / MAX_RECIPIENTS) * 100, 100);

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
            border: `1px solid ${alpha(chColor, 0.25)}`,
            borderTop: `3px solid ${chColor}`,
            borderRadius: R,
            bgcolor: "#fff",
            boxShadow: `0 6px 22px -12px ${alpha(chColor, 0.5)}`,
            transition: "border-color .3s, box-shadow .3s",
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
            sx={{ background: `linear-gradient(90deg, ${alpha(typeColor, 0.1)}, ${alpha(chColor, 0.04)})` }}
          >
            <Box sx={{ width: 4, height: 18, bgcolor: typeColor, borderRadius: "1px" }} />
            <Typography fontSize={13} fontWeight={700} color={typeColor}>{title}</Typography>
            <Chip
              size="small"
              label={`Max ${MAX_RECIPIENTS} ${isStudent ? "students" : "staff"}`}
              sx={{ height: 19, fontSize: 10, fontWeight: 600, borderRadius: R, color: typeColor, bgcolor: alpha(typeColor, 0.12) }}
            />
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(330px, 42%) 1px minmax(0, 1fr)" },
              px: { xs: 1.5, md: 2.5 },
              py: 3,
              minHeight: 300,
            }}
          >
            <Box sx={{ pr: { xs: 0, md: 2.5 }, pb: { xs: 2.5, md: 0 } }}>
              <Typography sx={{ ...labelSx(chColor), mb: 1 }}>
                How do you want to send?
              </Typography>
              <Stack direction="row" spacing={1.25} mb={2.5}>
                <ChannelChoice channel="sms" selected={channel === "sms"} onClick={() => setChannel("sms")} />
                <ChannelChoice channel="email" selected={channel === "email"} onClick={() => setChannel("email")} />
              </Stack>

              <Typography sx={{ ...labelSx(typeColor), mb: 0.9 }}>
                <Box component="span" color="error.main">*</Box> Select {isStudent ? "Students" : "Staff"}
              </Typography>
              <Autocomplete
                multiple
                disableCloseOnSelect
                filterSelectedOptions
                options={recipients}
                value={selectedRecipients}
                loading={searchLoading}
                inputValue={search}
                onInputChange={(_, value, reason) => {
                  if (reason === "input" || reason === "clear") setSearch(value);
                }}
                onChange={(_, value) => setSelectedRecipients(value.slice(0, MAX_RECIPIENTS))}
                getOptionLabel={(recipient) => recipient.name || ""}
                isOptionEqualToValue={(option, value) =>
                  String(option.id || option._id) === String(value.id || value._id)
                }
                getOptionDisabled={(recipient) => {
                  const hasContact = channel === "email" ? recipient.hasEmail : recipient.hasPhone;
                  const id = String(recipient.id || recipient._id);
                  return !hasContact || (selectedRecipients.length >= MAX_RECIPIENTS && !selectedIds.has(id));
                }}
                noOptionsText={search
                  ? `No ${isStudent ? "students" : "staff"} found`
                  : `No ${isStudent ? "students" : "staff"} available`}
                slotProps={{ paper: { sx: { borderRadius: R } } }}
                renderTags={(value, getTagProps) => value.map((recipient, index) => {
                  const { key, ...tagProps } = getTagProps({ index });
                  const c = colorFor(recipient.name);
                  const hasContact = channel === "email" ? recipient.hasEmail : recipient.hasPhone;
                  return (
                    <Chip
                      key={key}
                      {...tagProps}
                      size="small"
                      label={recipient.name}
                      sx={{
                        height: 22,
                        fontSize: 10.5,
                        fontWeight: 600,
                        borderRadius: R,
                        color: hasContact ? c : "#dc2626",
                        bgcolor: hasContact ? alpha(c, 0.12) : alpha("#ef4444", 0.1),
                        border: `1px solid ${alpha(hasContact ? c : "#ef4444", 0.35)}`,
                        "& .MuiChip-deleteIcon": { fontSize: 14, color: "inherit", opacity: 0.7 },
                      }}
                    />
                  );
                })}
                renderOption={(props, recipient) => {
                  const c = colorFor(recipient.name);
                  return (
                    <li {...props} key={recipient.id || recipient._id}>
                      <Box width="100%" display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 24, height: 24, fontSize: 10, fontWeight: 700, bgcolor: alpha(c, 0.15), color: c }}>{initialsOf(recipient.name)}</Avatar>
                        <Box minWidth={0}>
                          <Typography fontSize={11.5} fontWeight={600} noWrap>{recipient.name}</Typography>
                          <Typography fontSize={10} color="text.secondary" noWrap>
                            {(isStudent
                              ? [recipient.rollNumber, recipient.className, recipient.section]
                              : [recipient.role, recipient.designation]
                            ).filter(Boolean).join(" · ")}
                          </Typography>
                        </Box>
                      </Box>
                    </li>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={searchPlaceholder}
                    size="small"
                    sx={fieldSx(typeColor)}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start"><Search sx={{ fontSize: 15, color: typeColor }} /></InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                      endAdornment: (
                        <>
                          {searchLoading && <CircularProgress color="inherit" size={14} />}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />

              {/* Selection progress */}
              <Box sx={{ mt: 1, height: 3, borderRadius: R, bgcolor: alpha(typeColor, 0.12), overflow: "hidden" }}>
                <Box sx={{ height: "100%", width: `${selectedPct}%`, bgcolor: selectedPct >= 100 ? "#ef4444" : typeColor, transition: `width .4s ${EASE}` }} />
              </Box>
              <Stack direction="row" justifyContent="space-between" mt={0.6}>
                <Typography fontSize={10} fontWeight={600} color={typeColor}>
                  {selectedRecipients.length}/{MAX_RECIPIENTS} selected
                </Typography>
                {missingContacts > 0 && (
                  <Typography fontSize={10} color="error.main">
                    {missingContacts} selected {isStudent ? "student(s)" : "staff member(s)"} missing {channel === "email" ? "email" : "phone"}
                  </Typography>
                )}
              </Stack>
            </Box>

            <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", md: "block" }, borderColor: alpha(chColor, 0.25) }} />

            <Box sx={{ pl: { xs: 0, md: 2.5 }, pt: { xs: 2, md: 0 }, borderTop: { xs: "1px solid #e5e7eb", md: "none" } }}>
              {channel === "email" && (
                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Email Subject"
                  placeholder="e.g. Parent-Teacher Meeting on Monday"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  sx={{ ...fieldSx(chColor), mb: 2 }}
                />
              )}
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.8}>
                <Typography sx={labelSx(chColor)}>Message</Typography>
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
                minRows={6}
                placeholder="Type your message here..."
                value={message}
                onChange={(event) => setMessage(channel === "sms" ? event.target.value.slice(0, 160) : event.target.value)}
                sx={{
                  ...fieldSx(chColor),
                  "& .MuiOutlinedInput-root": { ...fieldSx(chColor)["& .MuiInputBase-root"], alignItems: "flex-start", minHeight: 138, bgcolor: alpha(chColor, 0.03) },
                  "& textarea": { fontSize: 12, lineHeight: 1.55 },
                }}
              />
              <Stack direction="row" justifyContent="space-between" alignItems="center" mt={0.8}>
                <Typography fontSize={10.5} fontWeight={600} color={smsLimitExceeded ? "error.main" : "#94a3b8"}>
                  {channel === "sms" ? `${message.length} / 160` : `${message.length} characters`}
                </Typography>
                <Button
                  variant="contained"
                  disabled={!canSend}
                  onClick={handleSend}
                  startIcon={sending ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 14 }} />}
                  sx={{
                    minWidth: 130,
                    mt: 1.25,
                    textTransform: "none",
                    fontSize: 11.5,
                    fontWeight: 700,
                    borderRadius: R,
                    color: "#fff !important", // white text on the send button
                    background: `linear-gradient(110deg, ${chColor}, ${alpha(chColor, 0.8)})`,
                    boxShadow: "none",
                    transition: `all .25s ${EASE}`,
                    "&:hover": { boxShadow: `0 6px 16px -4px ${alpha(chColor, 0.7)}`, filter: "brightness(1.07)", transform: "translateY(-1px)" },
                    "&.Mui-disabled": { background: alpha(chColor, 0.4), color: "#fff !important" },
                  }}
                >
                  {sending ? "Sending..." : `Send ${channel === "email" ? "Email" : "SMS"}`}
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
          <Typography fontSize={13.5} fontWeight={700} color="#7c3aed">Insert Template</Typography>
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
            {optionsLoading ? (
              <Box display="flex" justifyContent="center" py={4}><CircularProgress size={22} sx={{ color: ACCENT }} /></Box>
            ) : filteredTemplates.length ? filteredTemplates.map((template, index) => {
              const tc = AVATAR_COLORS[index % AVATAR_COLORS.length];
              return (
                <Button
                  key={template._id}
                  onClick={() => {
                    setMessage(channel === "sms" ? template.content.slice(0, 160) : template.content);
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
        open={Boolean(noticeError || sendSuccess)}
        autoHideDuration={5000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={noticeError ? "error" : "success"}
          variant="filled"
          onClose={closeNotice}
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {noticeError || sendSuccess}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}

ParticularMessageComposer.propTypes = {
  recipientType: PropTypes.oneOf(["student", "staff"]).isRequired,
};