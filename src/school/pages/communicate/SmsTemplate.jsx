import { useEffect, useMemo, useState } from "react";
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
  IconButton,
  InputAdornment,
  Skeleton,
  Snackbar,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Add,
  DeleteOutline,
  EditOutlined,
  InfoOutlined,
  Search,
  SettingsSuggestOutlined,
  TextSnippetOutlined,
} from "@mui/icons-material";
import { CommunicateShell, EmptyState, PageHeader } from "./communicateTheme";
import {
  clearCommunicationSmsTemplateNotice,
  createCommunicationSmsTemplate,
  deleteCommunicationSmsTemplate,
  fetchCommunicationSmsTemplateWorkspace,
  updateCommunicationSmsTemplate,
  updateCommunicationSystemSmsTemplate,
} from "../../../state/communicationSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const R = "3px"; // single small radius used everywhere

// Table header: explicit gradient + white bold text so it stays readable over the shell theme
const headSx = (from, to, solid) => ({
  background: `linear-gradient(90deg,${from},${to})`,
  "& th": {
    fontWeight: 700,
    fontSize: 10.5,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    color: "#fff !important",
    background: solid ? `${solid} !important` : "transparent !important",
    borderBottom: "none",
    textShadow: "0 1px 2px rgba(0,0,0,.3)",
  },
});
const ACCENT = "#f4511e";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLORS = {
  system: "#6366f1",
  custom: "#14b8a6",
  category: "#8b5cf6",
  token: "#0ea5e9",
  dlt: "#10b981",
  warn: "#f59e0b",
  danger: "#ef4444",
  muted: "#64748b",
};
const EMPTY_LIST = [];

const fieldSx = (color = ACCENT) => ({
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

const previewContent = (content) => content.replace(/\{([^}]+)\}/g, (_, token) => `sample_${token}`);
const getSmsCredits = (length) => (length === 0 ? 0 : length <= 160 ? 1 : Math.ceil(length / 153));
const getTokens = (content) => [...new Set((String(content || "").match(/\{[^}]+\}/g) || []))];
const creditColor = (credits) => (credits <= 1 ? COLORS.dlt : credits <= 3 ? COLORS.warn : COLORS.danger);

const matchesQuery = (template, query) => {
  if (!query) return true;
  const text = `${template.name || ""} ${template.category || ""} ${template.content || ""} ${template.dltTemplateId || ""}`.toLowerCase();
  return text.includes(query.toLowerCase());
};

export default function SmsTemplate() {
  useDocumentTitle("SMS Templates");
  const dispatch = useDispatch();
  const {
    smsTemplateWorkspace,
    smsTemplateLoading,
    smsTemplateSaving,
    smsTemplateError,
    smsTemplateSuccess,
  } = useSelector((state) => state.communication);

  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const systemMessages = smsTemplateWorkspace?.systemMessages || EMPTY_LIST;
  const myTemplates = smsTemplateWorkspace?.myTemplates || EMPTY_LIST;
  const isSystemTab = tab === 0;
  const tabColor = isSystemTab ? COLORS.system : COLORS.custom;
  const visibleTemplates = useMemo(
    () => (isSystemTab ? systemMessages : myTemplates).filter((template) => matchesQuery(template, query.trim())),
    [isSystemTab, systemMessages, myTemplates, query]
  );
  const preview = useMemo(() => previewContent(editor?.content || ""), [editor?.content]);
  const previewCredits = getSmsCredits(preview.length);
  const editorTokens = useMemo(() => getTokens(editor?.content), [editor?.content]);
  const noticeMessage = notice?.message || smsTemplateError || smsTemplateSuccess;

  useEffect(() => {
    dispatch(clearCommunicationSmsTemplateNotice());
    dispatch(fetchCommunicationSmsTemplateWorkspace());
  }, [dispatch]);

  const openNewTemplate = () => {
    setTab(1);
    setEditor({ type: "custom", name: "", content: "", dltTemplateId: "" });
  };

  const openSystemEditor = (template) => {
    setEditor({
      type: "system",
      key: template.key,
      name: template.name,
      content: template.content,
      dltTemplateId: template.dltTemplateId || "",
    });
  };

  const openCustomEditor = (template) => {
    setEditor({
      type: "custom",
      id: template._id,
      name: template.name || "",
      content: template.content || "",
      dltTemplateId: template.dltTemplateId || "",
    });
  };

  const closeEditor = () => setEditor(null);

  const saveTemplate = async () => {
    const name = String(editor?.name || "").trim();
    const content = String(editor?.content || "").trim();
    const dltTemplateId = String(editor?.dltTemplateId || "").trim();
    if (!name || !content) {
      setNotice({ severity: "error", message: "Template name and message text are required." });
      return;
    }

    setActionLoading(true);
    try {
      if (editor.type === "system") {
        await dispatch(updateCommunicationSystemSmsTemplate({
          key: editor.key,
          data: { smsContent: content, dltTemplateId },
        })).unwrap();
      } else {
        const data = { name, content, dltTemplateId };
        if (editor.id) {
          await dispatch(updateCommunicationSmsTemplate({ id: editor.id, data })).unwrap();
        } else {
          await dispatch(createCommunicationSmsTemplate(data)).unwrap();
        }
      }

      await dispatch(fetchCommunicationSmsTemplateWorkspace()).unwrap();
      setNotice({
        severity: "success",
        message: editor.type === "system" ? "System SMS template updated." : "SMS template saved.",
      });
      closeEditor();
    } catch (error) {
      setNotice({ severity: "error", message: typeof error === "string" ? error : "Unable to save SMS template." });
    } finally {
      setActionLoading(false);
    }
  };

  const removeTemplate = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await dispatch(deleteCommunicationSmsTemplate(deleteTarget._id)).unwrap();
      await dispatch(fetchCommunicationSmsTemplateWorkspace()).unwrap();
      setNotice({ severity: "success", message: "SMS template deleted." });
      setDeleteTarget(null);
    } catch (error) {
      setNotice({ severity: "error", message: typeof error === "string" ? error : "Unable to delete SMS template." });
    } finally {
      setActionLoading(false);
    }
  };

  const closeNotice = () => {
    setNotice(null);
    dispatch(clearCommunicationSmsTemplateNotice());
  };

  const renderTemplateRows = (templates, isSystem) => templates.map((template) => {
    const tokens = getTokens(template.content);
    return (
      <TableRow
        key={template._id || template.key}
        hover
        sx={{
          transition: "background-color .15s",
          "&:nth-of-type(even)": { bgcolor: "#fafbfc" },
          "&:hover": { bgcolor: `${alpha(tabColor, 0.06)} !important` },
          "& td": { verticalAlign: "top" },
        }}
      >
        <TableCell sx={{ width: "18%", minWidth: 150 }}>
          <Typography fontSize={11.5} fontWeight={700} color="#334155">{template.name}</Typography>
          {template.category && (
            <Chip size="small" label={template.category} sx={{ ...tagSx(COLORS.category), mt: 0.5 }} />
          )}
        </TableCell>
        <TableCell sx={{ minWidth: 360 }}>
          <Typography fontSize={11} color="#475569" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.6 }}>
            {template.content}
          </Typography>
          {tokens.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={0.5} mt={0.75}>
              {tokens.map((token) => <Chip key={token} size="small" label={token} sx={tagSx(COLORS.token)} />)}
            </Stack>
          )}
        </TableCell>
        <TableCell sx={{ width: "16%", minWidth: 130 }}>
          {template.dltTemplateId ? (
            <Chip size="small" label={template.dltTemplateId} sx={{ ...tagSx(COLORS.dlt), maxWidth: "100%" }} />
          ) : (
            <Chip size="small" label="Not set" sx={tagSx(COLORS.muted)} />
          )}
        </TableCell>
        <TableCell align="right" sx={{ width: 100 }}>
          {isSystem ? (
            <Button
              size="small"
              variant="contained"
              startIcon={<EditOutlined sx={{ fontSize: 14 }} />}
              onClick={() => openSystemEditor(template)}
              sx={{ ...gradientBtn("#6366f1", "#0ea5e9"), fontSize: 10.5, py: 0.25, px: 1.25, minWidth: 0 }}
            >
              Edit
            </Button>
          ) : (
            <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
              <Tooltip title="Edit template">
                <IconButton
                  size="small"
                  aria-label={`Edit ${template.name}`}
                  onClick={() => openCustomEditor(template)}
                  sx={{ borderRadius: R, color: "#6366f1", "&:hover": { bgcolor: alpha("#6366f1", 0.12) } }}
                >
                  <EditOutlined sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete template">
                <IconButton
                  size="small"
                  aria-label={`Delete ${template.name}`}
                  onClick={() => setDeleteTarget(template)}
                  sx={{ borderRadius: R, color: COLORS.danger, "&:hover": { bgcolor: alpha(COLORS.danger, 0.12) } }}
                >
                  <DeleteOutline sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </TableCell>
      </TableRow>
    );
  });

  return (
    <CommunicateShell accent={ACCENT}>
      {/* Outer wrapper gives breathing room on the left and right */}
      <Box sx={{ px: { xs: 1, sm: 1.5, md: 2 }, py: { xs: 1, md: 2 }, maxWidth: 1400, mx: "auto" }}>
        <Card sx={{ mb: 2, ...cardSx(ACCENT), background: `linear-gradient(90deg, ${alpha(ACCENT, 0.1)}, ${alpha("#6366f1", 0.05)} 60%, #fff)` }}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <PageHeader
              title="SMS Templates"
              subtitle="Manage the exact text the ERP sends for each SMS"
              accent={ACCENT}
              actions={
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<Add sx={{ fontSize: 16 }} />}
                  onClick={openNewTemplate}
                  sx={gradientBtn("#f4511e", "#f59e0b")}
                >
                  New template
                </Button>
              }
            />
          </CardContent>
        </Card>

        <Card sx={cardSx(tabColor)}>
          <CardContent sx={{ p: { xs: 1.5, md: 2.25 }, "&:last-child": { pb: { xs: 1.5, md: 2.25 } } }}>
            <Alert
              icon={<InfoOutlined sx={{ fontSize: 18 }} />}
              severity="info"
              sx={{
                mb: 2,
                borderRadius: R,
                border: `1px solid ${alpha("#0ea5e9", 0.4)}`,
                bgcolor: alpha("#0ea5e9", 0.07),
                color: "#334155",
                py: 0.5,
                "& .MuiAlert-icon": { color: "#0284c7" },
                "& .MuiAlert-message": { fontSize: 11, lineHeight: 1.65 },
              }}
            >
              <Typography fontSize={11.5} fontWeight={700}>This is the exact text the ERP sends for each SMS.</Typography>
              <Typography fontSize={10.5} mt={0.25} color="#475569">
                If your school uses a DLT-registered sender, the message must match the approved template, including punctuation and line breaks.
                Values in {"{braces}"} are filled when an SMS is sent; {"{regards}"} is your school&apos;s SMS signature.
              </Typography>
            </Alert>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ md: "center" }} justifyContent="space-between" sx={{ mb: 1.5 }}>
              <Tabs
                value={tab}
                onChange={(_, value) => setTab(value)}
                sx={{
                  minHeight: 36,
                  "& .MuiTab-root": { minHeight: 36, px: 1.75, fontSize: 11.5, fontWeight: 600, textTransform: "none", color: COLORS.muted, borderRadius: `${R} ${R} 0 0` },
                  "& .MuiTabs-indicator": { bgcolor: tabColor, height: 3, borderRadius: R },
                }}
              >
                <Tab
                  icon={<SettingsSuggestOutlined sx={{ fontSize: 16 }} />}
                  iconPosition="start"
                  label={<Stack direction="row" spacing={0.75} alignItems="center"><span>System messages</span><Chip size="small" label={systemMessages.length} sx={tagSx(COLORS.system)} /></Stack>}
                  sx={{ "&.Mui-selected": { color: COLORS.system } }}
                />
                <Tab
                  icon={<TextSnippetOutlined sx={{ fontSize: 16 }} />}
                  iconPosition="start"
                  label={<Stack direction="row" spacing={0.75} alignItems="center"><span>My templates</span><Chip size="small" label={myTemplates.length} sx={tagSx(COLORS.custom)} /></Stack>}
                  sx={{ "&.Mui-selected": { color: COLORS.custom } }}
                />
              </Tabs>

              <TextField
                size="small"
                placeholder="Search name, text or DLT ID"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                sx={{ ...fieldSx(tabColor), width: { xs: "100%", md: 280 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start"><Search sx={{ fontSize: 17, color: tabColor }} /></InputAdornment>
                  ),
                }}
              />
            </Stack>

            {smsTemplateLoading ? (
              <Stack spacing={1}>{[0, 1, 2, 3].map((item) => <Skeleton key={item} variant="rounded" height={44} sx={{ borderRadius: R }} />)}</Stack>
            ) : (
              <TableContainer sx={{ border: `1px solid ${alpha(tabColor, 0.3)}`, borderRadius: R, overflowX: "auto" }}>
                <Table size="small" sx={{ minWidth: 760 }}>
                  <TableHead>
                    <TableRow sx={headSx(tabColor, "#0ea5e9")}
                    >
                      <TableCell>Message</TableCell>
                      <TableCell>Text sent</TableCell>
                      <TableCell>DLT Template ID</TableCell>
                      <TableCell align="right">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {visibleTemplates.length ? (
                      renderTemplateRows(visibleTemplates, isSystemTab)
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 5, borderBottom: 0 }}>
                          <EmptyState
                            title={query ? "No matching templates" : "No templates yet"}
                            hint={query ? "Try a different search word." : isSystemTab ? "System messages will appear here." : "Click “New template” to create your first one."}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box sx={{ pt: 1.25, textAlign: "right" }}>
              <Chip size="small" label={`${visibleTemplates.length} templates`} sx={tagSx(COLORS.muted)} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Create / edit dialog */}
      <Dialog
        open={Boolean(editor)}
        onClose={closeEditor}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${editor?.type === "system" ? COLORS.system : ACCENT}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, py: 1.25, color: editor?.type === "system" ? "#4338ca" : "#c2410c" }}>
          {editor?.type === "system" ? "Edit system SMS template" : editor?.id ? "Edit SMS template" : "New SMS template"}
        </DialogTitle>
        <DialogContent dividers sx={{ display: "grid", gap: 1.75, pt: "16px !important" }}>
          {editor?.type === "custom" && (
            <TextField
              fullWidth
              required
              size="small"
              label="Template name"
              placeholder="e.g. PTM notice"
              value={editor.name}
              onChange={(event) => setEditor((current) => ({ ...current, name: event.target.value }))}
              sx={fieldSx(COLORS.custom)}
            />
          )}
          {editor?.type === "system" && (
            <TextField fullWidth size="small" label="Template name" value={editor.name} InputProps={{ readOnly: true }} sx={fieldSx(COLORS.system)} />
          )}
          <Box>
            <TextField
              fullWidth
              required
              multiline
              minRows={4}
              label="Message text"
              value={editor?.content || ""}
              onChange={(event) => setEditor((current) => ({ ...current, content: event.target.value }))}
              sx={fieldSx("#6366f1")}
            />
            <Stack direction="row" justifyContent="space-between" alignItems="center" mt={0.75} gap={1} flexWrap="wrap">
              <Typography fontSize={10.5} color="#94a3b8">
                This text is inserted into the SMS box on manual SMS screens.
              </Typography>
              {editorTokens.length > 0 && (
                <Stack direction="row" flexWrap="wrap" gap={0.5}>
                  {editorTokens.map((token) => <Chip key={token} size="small" label={token} sx={tagSx(COLORS.token)} />)}
                </Stack>
              )}
            </Stack>
          </Box>
          <TextField
            fullWidth
            size="small"
            label="DLT Template ID (optional)"
            placeholder="Enter your registered DLT template ID"
            value={editor?.dltTemplateId || ""}
            onChange={(event) => setEditor((current) => ({ ...current, dltTemplateId: event.target.value }))}
            inputProps={{ maxLength: 100 }}
            sx={fieldSx(COLORS.dlt)}
          />
          <Box sx={{ p: 1.25, borderRadius: R, border: `1px dashed ${alpha("#8b5cf6", 0.5)}`, bgcolor: alpha("#8b5cf6", 0.05) }}>
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap mb={0.75}>
              <Typography fontSize={11} fontWeight={700} color="#6d28d9">Preview with sample values</Typography>
              <Chip size="small" label={`${preview.length} characters`} sx={tagSx(COLORS.category)} />
              <Chip size="small" label={`${previewCredits} SMS credit(s)`} sx={tagSx(creditColor(previewCredits))} />
            </Stack>
            <Typography fontSize={11} color="#475569" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.6 }}>
              {preview || "Template preview will appear here."}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button size="small" onClick={closeEditor} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={saveTemplate}
            disabled={actionLoading || smsTemplateSaving}
            sx={gradientBtn("#f4511e", "#f59e0b")}
          >
            {actionLoading || smsTemplateSaving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: R, borderTop: `3px solid ${COLORS.danger}` } }}
      >
        <DialogTitle sx={{ fontSize: 14, fontWeight: 700, color: "#dc2626" }}>Delete SMS template?</DialogTitle>
        <DialogContent>
          <Typography fontSize={12.5} color="#475569">
            “{deleteTarget?.name}” will be removed from My templates.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnBase, fontWeight: 600, color: COLORS.muted }}>Cancel</Button>
          <Button
            size="small"
            variant="contained"
            onClick={removeTemplate}
            disabled={actionLoading}
            sx={{ ...btnBase, color: "#fff !important", bgcolor: COLORS.danger, "&:hover": { bgcolor: "#dc2626", boxShadow: "none" }, "&.Mui-disabled": { bgcolor: alpha(COLORS.danger, 0.4) } }}
          >
            {actionLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(noticeMessage)} autoHideDuration={5000} onClose={closeNotice} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert
          severity={notice?.severity || (smsTemplateError ? "error" : "success")}
          variant="filled"
          onClose={closeNotice}
          sx={{ borderRadius: R, fontSize: 12.5 }}
        >
          {noticeMessage}
        </Alert>
      </Snackbar>
    </CommunicateShell>
  );
}