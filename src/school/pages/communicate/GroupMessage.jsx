import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Close,
  DescriptionOutlined,
  EmailOutlined,
  Search,
  Send,
  SmsOutlined,
  UploadFileOutlined,
} from "@mui/icons-material";
import { CommunicateShell } from "./communicateTheme";
import {
  clearGroupMessageNotice,
  fetchGroupMessageOptions,
  sendGroupMessage,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere
const ACCENT = "#f4511e";
const CHANNEL_COLORS = { sms: "#f4511e", email: "#2563eb" };
const ROLE_COLORS = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e", "#8b5cf6", "#ef4444"];
const EMPTY_LIST = [];
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const fieldSx = (color = ACCENT) => ({
  "& .MuiInputBase-root": {
    borderRadius: R,
    fontSize: 12.5,
    bgcolor: "#fff",
    transition: "box-shadow .2s",
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: alpha(color, 0.6) },
    "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(color, 0.12)}` },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: color, borderWidth: 1 },
  },
  "& .MuiInputLabel-root": { fontSize: 12.5 },
  "& .MuiInputLabel-root.Mui-focused": { color },
});

const linkBtnSx = (color = ACCENT) => ({
  minWidth: 0,
  px: 0.75,
  py: 0.1,
  fontSize: 10.5,
  fontWeight: 600,
  textTransform: "none",
  color,
  borderRadius: R,
  "&:hover": { bgcolor: alpha(color, 0.1) },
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

const getId = (value) => String(value?._id || value || "");

function ChannelChoice({ channel, selected, onClick }) {
  const isSms = channel === "sms";
  const Icon = isSms ? SmsOutlined : EmailOutlined;
  const title = isSms ? "SMS" : "Email";
  const subtitle = isSms ? "Text message" : "Email message";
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
      <Typography fontSize={12} fontWeight={700} lineHeight={1.2}>{title}</Typography>
      <Typography fontSize={10} lineHeight={1.2} sx={{ opacity: 0.85 }}>{subtitle}</Typography>
    </Button>
  );
}

ChannelChoice.propTypes = {
  channel: PropTypes.oneOf(["sms", "email"]).isRequired,
  selected: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default function GroupMessage() {
  useDocumentTitle("Group Message");
  const dispatch = useDispatch();
  const {
    groupMessageOptions,
    groupMessageOptionsLoading,
    groupMessageSending,
    groupMessageError,
    groupMessageSuccess,
  } = useSelector((state) => state.communication);

  const [messageType, setMessageType] = useState("group");
  const [channel, setChannel] = useState("sms");
  const [selectedRoleKeys, setSelectedRoleKeys] = useState([]);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [selectedSectionIds, setSelectedSectionIds] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");

  const roles = groupMessageOptions?.roles || EMPTY_LIST;
  const classes = groupMessageOptions?.classes || EMPTY_LIST;
  const sections = groupMessageOptions?.sections || EMPTY_LIST;
  const templates = groupMessageOptions?.templates || EMPTY_LIST;
  const selectedClasses = useMemo(
    () => classes.filter((item) => selectedClassIds.includes(getId(item))),
    [classes, selectedClassIds]
  );
  const availableSections = useMemo(() => {
    const sectionIds = new Set(
      selectedClasses.map((item) => getId(item.section)).filter(Boolean)
    );
    return sections.filter((item) => sectionIds.has(getId(item)));
  }, [sections, selectedClasses]);
  const selectedSections = useMemo(
    () => availableSections.filter((item) => selectedSectionIds.includes(getId(item))),
    [availableSections, selectedSectionIds]
  );
  const filteredTemplates = useMemo(() => {
    const query = templateSearch.trim().toLowerCase();
    return templates.filter((item) =>
      !query || `${item.name} ${item.content}`.toLowerCase().includes(query)
    );
  }, [templates, templateSearch]);
  const smsLimitExceeded = channel === "sms" && message.length > 160;
  const hasRecipients = messageType === "group"
    ? selectedRoleKeys.length > 0
    : selectedClassIds.length > 0;
  const canSend = hasRecipients
    && Boolean(message.trim())
    && (channel !== "email" || Boolean(subject.trim()))
    && !smsLimitExceeded
    && !groupMessageSending;
  const chColor = CHANNEL_COLORS[channel];
  const recipientCount = messageType === "group" ? selectedRoleKeys.length : selectedClassIds.length;

  useEffect(() => {
    dispatch(fetchGroupMessageOptions());
    return () => dispatch(clearGroupMessageNotice());
  }, [dispatch]);

  const toggleAllRoles = () => {
    setSelectedRoleKeys((current) =>
      current.length === roles.length ? [] : roles.map((item) => item.key)
    );
  };

  const toggleAllClasses = () => {
    setSelectedClassIds((current) =>
      current.length === classes.length ? [] : classes.map((item) => getId(item))
    );
    setSelectedSectionIds([]);
  };

  const toggleAllSections = () => {
    setSelectedSectionIds((current) =>
      current.length === availableSections.length
        ? []
        : availableSections.map((item) => getId(item))
    );
  };

  const handleClassChange = (nextClasses) => {
    const nextClassIds = nextClasses.map((item) => getId(item));
    const nextSectionIds = new Set(
      nextClasses.map((item) => getId(item.section)).filter(Boolean)
    );
    setSelectedClassIds(nextClassIds);
    setSelectedSectionIds((current) => current.filter((id) => nextSectionIds.has(id)));
  };

  const handleSend = () => {
    const payload = {
      channel,
      messageType,
      subject: channel === "email" ? subject.trim() : "",
      message: message.trim(),
      roleKeys: messageType === "group" ? selectedRoleKeys : [],
      classIds: messageType === "class" ? selectedClassIds : [],
      sectionIds: messageType === "class" ? selectedSectionIds : [],
    };
    dispatch(sendGroupMessage(payload)).then((result) => {
      if (sendGroupMessage.fulfilled.match(result)) {
        setSubject("");
        setMessage("");
      }
    });
  };

  const closeNotice = () => dispatch(clearGroupMessageNotice());

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 } }}>
        <Paper
          elevation={0}
          sx={{
            maxWidth: 1360,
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
          <Tabs
            value={messageType}
            onChange={(_, value) => setMessageType(value)}
            sx={{
              px: { xs: 1.5, md: 3 },
              minHeight: 44,
              bgcolor: alpha(chColor, 0.04),
              borderBottom: "1px solid #e5e7eb",
              "& .MuiTab-root": { minHeight: 44, textTransform: "none", fontSize: 12, fontWeight: 600, color: "#64748b", borderRadius: R },
              "& .Mui-selected": { color: `${chColor} !important` },
              "& .MuiTabs-indicator": { backgroundColor: chColor, height: 2 },
            }}
          >
            <Tab value="group" icon={<SmsOutlined sx={{ fontSize: 14 }} />} iconPosition="start" label="Group Message" />
            <Tab value="class" icon={<DescriptionOutlined sx={{ fontSize: 14 }} />} iconPosition="start" label="Class Message" />
          </Tabs>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(330px, 40%) 1px minmax(0, 1fr)" },
              px: { xs: 1.5, md: 2.5 },
              py: 3,
              minHeight: 420,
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

              {messageType === "group" ? (
                <>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography sx={labelSx("#6366f1")}>Who should receive this?</Typography>
                      {selectedRoleKeys.length > 0 && (
                        <Chip size="small" label={`${selectedRoleKeys.length} selected`} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R, color: "#4f46e5", bgcolor: alpha("#6366f1", 0.12) }} />
                      )}
                    </Stack>
                    <Button
                      size="small"
                      onClick={toggleAllRoles}
                      disabled={groupMessageOptionsLoading || roles.length === 0}
                      sx={linkBtnSx("#6366f1")}
                    >
                      {selectedRoleKeys.length === roles.length && roles.length ? "Clear All" : "Select All"}
                    </Button>
                  </Box>
                  {groupMessageOptionsLoading ? (
                    <Box display="flex" justifyContent="center" py={4}><CircularProgress size={22} sx={{ color: ACCENT }} /></Box>
                  ) : roles.length ? (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gap: 1,
                        maxHeight: 300,
                        overflowY: "auto",
                        pr: 0.75,
                      }}
                    >
                      {roles.map((role, index) => {
                        const rc = ROLE_COLORS[index % ROLE_COLORS.length];
                        const checked = selectedRoleKeys.includes(role.key);
                        return (
                          <FormControlLabel
                            key={role.key}
                            control={
                              <Checkbox
                                size="small"
                                checked={checked}
                                onChange={(event) => setSelectedRoleKeys((current) =>
                                  event.target.checked
                                    ? [...current, role.key]
                                    : current.filter((key) => key !== role.key)
                                )}
                                sx={{ p: 0.6, color: alpha(rc, 0.5), "&.Mui-checked": { color: rc } }}
                              />
                            }
                            label={
                              <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" gap={0.5}>
                                <Typography fontSize={10.5} fontWeight={checked ? 700 : 500} color={checked ? rc : "#64748b"}>{role.label}</Typography>
                                <Typography fontSize={9.5} fontWeight={700} sx={{ px: 0.6, borderRadius: R, color: rc, bgcolor: alpha(rc, 0.12) }}>{role.count}</Typography>
                              </Box>
                            }
                            sx={{
                              m: 0,
                              minWidth: 0,
                              px: 0.9,
                              py: 0.25,
                              border: `1px solid ${checked ? rc : "#e8ebf1"}`,
                              borderLeft: `3px solid ${rc}`,
                              borderRadius: R,
                              bgcolor: checked ? alpha(rc, 0.07) : "#fafbfc",
                              transition: `all .2s ${EASE}`,
                              "&:hover": { bgcolor: alpha(rc, 0.07), transform: "translateY(-1px)" },
                              "& .MuiFormControlLabel-label": { width: "100%" },
                            }}
                          />
                        );
                      })}
                    </Box>
                  ) : (
                    <Typography color="text.secondary" fontSize={11} py={2}>
                      No active recipient groups are available.
                    </Typography>
                  )}
                </>
              ) : (
                <Stack spacing={2.25}>
                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.7}>
                      <Typography sx={labelSx("#0ea5e9")}>Select Class</Typography>
                      <Button size="small" onClick={toggleAllClasses} disabled={!classes.length} sx={linkBtnSx("#0ea5e9")}>
                        {selectedClassIds.length === classes.length && classes.length ? "Clear All" : "Select All"}
                      </Button>
                    </Box>
                    <Autocomplete
                      multiple
                      disableCloseOnSelect
                      options={classes}
                      value={selectedClasses}
                      loading={groupMessageOptionsLoading}
                      onChange={(_, value) => handleClassChange(value)}
                      getOptionLabel={(item) => item.class_text || ""}
                      isOptionEqualToValue={(option, value) => getId(option) === getId(value)}
                      slotProps={{ paper: { sx: { borderRadius: R } } }}
                      renderTags={(value, getTagProps) => value.map((option, index) => {
                        const { key, ...tagProps } = getTagProps({ index });
                        return <Chip key={key} {...tagProps} size="small" label={option.class_text} sx={{ height: 20, fontSize: 10.5, borderRadius: R, color: "#0369a1", bgcolor: alpha("#0ea5e9", 0.12) }} />;
                      })}
                      renderOption={(props, option, { selected }) => (
                        <li {...props} key={getId(option)}>
                          <Checkbox checked={selected} size="small" sx={{ p: 0.5, mr: 0.75, color: "#0ea5e9", "&.Mui-checked": { color: "#0ea5e9" } }} />
                          <Typography fontSize={12}>{option.class_text}</Typography>
                        </li>
                      )}
                      renderInput={(params) => <TextField {...params} placeholder="Search & select classes..." size="small" sx={fieldSx("#0ea5e9")} />}
                    />
                  </Box>
                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.7}>
                      <Typography sx={labelSx("#14b8a6")}>Select Section</Typography>
                      <Button size="small" onClick={toggleAllSections} disabled={!availableSections.length} sx={linkBtnSx("#14b8a6")}>
                        {selectedSectionIds.length === availableSections.length && availableSections.length ? "Clear All" : "Select All"}
                      </Button>
                    </Box>
                    <Autocomplete
                      multiple
                      disableCloseOnSelect
                      options={availableSections}
                      value={selectedSections}
                      disabled={!selectedClasses.length}
                      onChange={(_, value) => setSelectedSectionIds(value.map((item) => getId(item)))}
                      getOptionLabel={(item) => item.name || ""}
                      isOptionEqualToValue={(option, value) => getId(option) === getId(value)}
                      slotProps={{ paper: { sx: { borderRadius: R } } }}
                      renderTags={(value, getTagProps) => value.map((option, index) => {
                        const { key, ...tagProps } = getTagProps({ index });
                        return <Chip key={key} {...tagProps} size="small" label={option.name} sx={{ height: 20, fontSize: 10.5, borderRadius: R, color: "#0f766e", bgcolor: alpha("#14b8a6", 0.14) }} />;
                      })}
                      renderOption={(props, option, { selected }) => (
                        <li {...props} key={getId(option)}>
                          <Checkbox checked={selected} size="small" sx={{ p: 0.5, mr: 0.75, color: "#14b8a6", "&.Mui-checked": { color: "#14b8a6" } }} />
                          <Typography fontSize={12}>{option.name}</Typography>
                        </li>
                      )}
                      renderInput={(params) => <TextField {...params} placeholder="Search & select sections..." size="small" sx={fieldSx("#14b8a6")} />}
                    />
                  </Box>
                </Stack>
              )}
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
                onChange={(event) => setMessage(event.target.value)}
                inputProps={channel === "sms" ? { maxLength: 160 } : undefined}
                sx={{
                  ...fieldSx(chColor),
                  "& .MuiOutlinedInput-root": { ...fieldSx(chColor)["& .MuiInputBase-root"], alignItems: "flex-start", minHeight: 138, bgcolor: alpha(chColor, 0.03) },
                  "& textarea": { fontSize: 12, lineHeight: 1.55 },
                }}
              />
              <Stack direction="row" justifyContent="space-between" alignItems="center" mt={0.8}>
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <Typography fontSize={10.5} fontWeight={600} color={smsLimitExceeded ? "error.main" : "#94a3b8"}>
                    {channel === "sms" ? `${message.length} / 160` : `${message.length} characters`}
                  </Typography>
                  {recipientCount > 0 && (
                    <Chip size="small" label={`${recipientCount} ${messageType === "group" ? "group" : "class"}${recipientCount === 1 ? "" : messageType === "group" ? "s" : "es"} selected`} sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: R, color: chColor, bgcolor: alpha(chColor, 0.1) }} />
                  )}
                </Stack>
                <Button
                  variant="contained"
                  disabled={!canSend}
                  onClick={handleSend}
                  startIcon={groupMessageSending ? <CircularProgress size={14} color="inherit" /> : <Send sx={{ fontSize: 14 }} />}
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
                  {groupMessageSending ? "Sending..." : `Send ${channel.toUpperCase()}`}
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
            {groupMessageOptionsLoading ? (
              <Box display="flex" justifyContent="center" py={4}><CircularProgress size={22} sx={{ color: ACCENT }} /></Box>
            ) : filteredTemplates.length ? filteredTemplates.map((template, index) => {
              const tc = ROLE_COLORS[index % ROLE_COLORS.length];
              return (
                <Button
                  key={template._id}
                  onClick={() => {
                    setMessage(template.content);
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
        open={Boolean(groupMessageError || groupMessageSuccess)}
        autoHideDuration={5000}
        onClose={closeNotice}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={groupMessageError ? "error" : "success"}
          variant="filled"
          onClose={closeNotice}
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {groupMessageError || groupMessageSuccess}
        </Alert>
      </Snackbar>

    </CommunicateShell>
  );
}