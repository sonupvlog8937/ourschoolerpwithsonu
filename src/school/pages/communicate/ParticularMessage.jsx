import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { CommunicateShell, PageHeader, ColorAvatar, EmptyState } from "./communicateTheme";
import { alpha } from "@mui/material/styles";
import { Alert, Button, Card, CardContent, Checkbox, Chip, Divider, Grid, InputAdornment, LinearProgress, List, ListItemAvatar, ListItemButton, ListItemText, MenuItem, Snackbar, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import { Email, Groups, Person, Search, Send, Sms } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { sendCommunication, clearCommunicationNotice } from "../../../state/communicationSlice";
import { fetchClassesForDropdown, fetchSectionsForDropdown, fetchTeachersForDropdown } from "../../../state/academicModuleSlice";
import { fetchProfileStudents } from "../../../state/studentProfileSlice";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle";

const kinds = {
  "particular-student": { title: "Particular Student Message", type: "students", max: 50, channelResource: "particular-student", accent: "#6366f1", icon: Person },
  "particular-staff": { title: "Particular Staff Message", type: "staff", max: 50, channelResource: "particular-staff", accent: "#0ea5e9", icon: Groups },
  "particular-number-sms": { title: "Send SMS to Numbers", type: "numbers", max: 100, channelResource: "particular-number-sms", accent: "#14b8a6", icon: Sms },
  "particular-email": { title: "Send Email to Addresses", type: "emails", max: 50, channelResource: "particular-email", accent: "#ec4899", icon: Email },
};

export default function ParticularMessage({ resource }) {
  const cfg = kinds[resource];
  const dispatch = useDispatch();
  const { saving, error, success } = useSelector((state) => state.communication);
  const students = useSelector((state) => state.studentProfile?.students || []);
  const { dropdownData } = useSelector((state) => state.academicModule);
  const [tab, setTab] = useState("sms");
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [selected, setSelected] = useState([]);
  const [textList, setTextList] = useState("");
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [search, setSearch] = useState("");
  useDocumentTitle(cfg?.title || "Message");

  useEffect(() => {
    dispatch(fetchProfileStudents());
    dispatch(fetchClassesForDropdown());
    dispatch(fetchSectionsForDropdown(classId || undefined));
    dispatch(fetchTeachersForDropdown());
  }, [dispatch, classId]);
  useEffect(() => () => dispatch(clearCommunicationNotice()), [dispatch]);

  const isEmail = tab === "email";
  const isList = cfg?.type === "numbers" || cfg?.type === "emails";
  const accent = cfg?.accent || "#6366f1";

  const people = useMemo(() => {
    let list = cfg?.type === "students" ? students : (dropdownData.teachers || []);
    if (cfg?.type === "students" && classId) list = list.filter((s) => String(s.classId) === String(classId));
    if (cfg?.type === "students" && section) list = list.filter((s) => (s.section || "") === section);
    if (search) list = list.filter((p) => (p.name || p.teacherName || "").toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [cfg, students, dropdownData.teachers, classId, section, search]);

  const parsedList = useMemo(() => textList.split(/[,\n]/).map((v) => v.trim()).filter(Boolean).slice(0, cfg?.max || 100), [textList, cfg]);
  const recipientCount = isList ? parsedList.length : selected.length;
  const overLimit = recipientCount > (cfg?.max || 50);
  const canSend = message.trim() && recipientCount > 0 && !overLimit && !saving;
  const limit = isEmail ? 2000 : 160;

  const toggle = (id) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const allSelected = people.length > 0 && people.every((p) => selected.includes(p.id || p._id));
  const toggleAll = () => setSelected(allSelected ? [] : people.map((p) => p.id || p._id).slice(0, cfg?.max || 50));

  const send = () => {
    let recipients = [];
    if (isList) recipients = parsedList;
    else if (cfg?.type === "students") {
      recipients = selected.map((id) => { const s = students.find((x) => String(x.id) === String(id)); return s?.mobileNumber || s?.contact || s?.phone || ""; }).filter(Boolean);
    } else recipients = selected.map((id) => { const t = (dropdownData.teachers || []).find((x) => String(x._id || x.id) === String(id)); return t?.mobileNumber || t?.phone || t?.contact || ""; }).filter(Boolean);
    dispatch(sendCommunication({ resource: cfg?.channelResource || resource, channel: isEmail ? "email" : "sms", recipients, message, subject: isEmail ? subject : "", title: cfg?.title }));
    setMessage(""); setSubject(""); setSelected([]); setTextList("");
  };

  if (!cfg) return null;
  const unit = cfg.type === "students" ? "students" : cfg.type === "staff" ? "staff" : cfg.type === "numbers" ? "numbers" : "addresses";

  return (
    <CommunicateShell accent={accent}>
      <Card sx={{ maxWidth: 1100, mx: "auto" }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <PageHeader title={cfg.title} subtitle={`Max ${cfg.max} ${unit}`} accent={accent} icon={cfg.icon}
            actions={<Chip size="small" variant="outlined" color={overLimit ? "error" : "primary"} label={`${recipientCount}/${cfg.max} recipients`} />} />
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
            <Tab icon={<Sms fontSize="small" />} iconPosition="start" label="SMS" value="sms" />
            <Tab icon={<Email fontSize="small" />} iconPosition="start" label="Email" value="email" />
          </Tabs>
          <Grid container spacing={2}>
            <Grid item xs={12} md={isList ? 12 : 7}>
              {isList ? (
                <TextField fullWidth multiline minRows={4} label={cfg.type === "numbers" ? "Phone numbers" : "Email addresses"} placeholder={cfg.type === "numbers" ? "9876543210, 9123456789" : "a@x.com, b@y.com"} value={textList} onChange={(e) => setTextList(e.target.value)} helperText={`Comma separated · ${parsedList.length}/${cfg.max}`} />
              ) : (
                <Card variant="outlined" sx={{ borderColor: alpha(accent, 0.3), background: `linear-gradient(160deg,${alpha(accent, 0.06)},transparent 60%)` }}>
                  <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                      <TextField placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ flex: 1 }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: "#8b95b3" }} /></InputAdornment> }} />
                      <Button size="small" onClick={toggleAll}>{allSelected ? "Clear" : "Select All"}</Button>
                      <Chip size="small" label={`${selected.length} selected`} color="primary" variant="outlined" />
                    </Stack>
                    {cfg.type === "students" && (
                      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                        <TextField select label="Class" value={classId} onChange={(e) => { setClassId(e.target.value); setSection(""); }} sx={{ flex: 1 }}>
                          <MenuItem value="">All</MenuItem>
                          {(dropdownData.classes || []).map((c) => <MenuItem key={c._id || c.class_text} value={c._id || c.class_text}>{c.class_text || c.name}</MenuItem>)}
                        </TextField>
                        <TextField select label="Section" value={section} onChange={(e) => setSection(e.target.value)} sx={{ flex: 1 }}>
                          <MenuItem value="">All</MenuItem>
                          {(dropdownData.sections || []).map((s) => <MenuItem key={s._id || s.name} value={s.name || s.section}>{s.name || s.section}</MenuItem>)}
                        </TextField>
                      </Stack>
                    )}
                    <List dense sx={{ maxHeight: 300, overflow: "auto", border: "1px solid #eef1f6", borderRadius: "4px", bgcolor: "#fff", p: 0 }}>
                      {people.map((p) => {
                        const id = p.id || p._id; const name = p.name || p.teacherName || p.firstName || "-"; const on = selected.includes(id);
                        return (
                          <ListItemButton key={id} dense selected={on} onClick={() => toggle(id)} sx={{ transition: "background-color .2s", "&.Mui-selected": { bgcolor: alpha(accent, 0.1) }, "&.Mui-selected:hover": { bgcolor: alpha(accent, 0.16) } }}>
                            <Checkbox size="small" checked={on} tabIndex={-1} disableRipple />
                            <ListItemAvatar sx={{ minWidth: 40 }}><ColorAvatar name={name} /></ListItemAvatar>
                            <ListItemText primary={name} primaryTypographyProps={{ fontWeight: on ? 700 : 500 }} secondary={[p.className, p.section, p.mobileNumber || p.phone].filter(Boolean).join(" · ")} />
                          </ListItemButton>
                        );
                      })}
                      {!people.length && <EmptyState icon={Person} title="No people found" hint="Search ya filter change karo." />}
                    </List>
                  </CardContent>
                </Card>
              )}
            </Grid>
            <Grid item xs={12} md={isList ? 12 : 5}>
              {isEmail && <TextField fullWidth label="Email Subject" placeholder="e.g. Parent-Teacher Meeting" value={subject} onChange={(e) => setSubject(e.target.value)} sx={{ mb: 1 }} />}
              <TextField fullWidth multiline minRows={6} label="Message" placeholder="Type your message..." value={message} onChange={(e) => setMessage(e.target.value.slice(0, limit))} helperText={isEmail ? `${message.length} chars` : `${message.length}/160`} />
              <LinearProgress variant="determinate" value={Math.min(100, (message.length / limit) * 100)} sx={{ mt: 0.5, height: 3 }} />
              <Divider sx={{ my: 2 }} />
              <Button fullWidth variant="contained" startIcon={<Send />} disabled={!canSend} onClick={send}>{saving ? "Sending..." : isEmail ? "Send Email" : "Send SMS"}</Button>
              {overLimit && <Typography variant="caption" color="error" sx={{ display: "block", mt: 1 }}>Max {cfg.max} recipients allowed</Typography>}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCommunicationNotice())}><Alert severity={error ? "error" : "success"}>{error || success}</Alert></Snackbar>
    </CommunicateShell>
  );
}
ParticularMessage.propTypes = { resource: PropTypes.string.isRequired };
