import React, { useEffect, useState } from "react";
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, MenuItem, Snackbar, Alert, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography,
} from "@mui/material";
import { Add, Delete, Refresh, InboxOutlined } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStudentInfoNotice, createStudentInfo, deleteStudentInfo,
  fetchStudentInfo, fetchStudentDropdown, fetchClassDropdown,
} from "../../../state/studentInfoSlice";
import {
  R, toneAt, toneOf, hashIdx, fadeUp, popIn, gradientShift, shimmer, floatY,
  pageBg, fieldSx, menuProps, listboxProps, btnSx, ghostBtnSx, heroBtnSx,
  dialogPaperSx, dialogTitleSx, tableSx, tableWrapSx, tagSx,
} from "./studentInfoTheme";

export const stuLabel = (s) =>
  s ? `${s.firstName || ""} ${s.lastName || ""}`.trim() + ` (${s.admissionNo || s.rollNumber || ""})` : "";
export const pretty = (v) => String(v).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : "-");

/* re-export theme helpers so pages need only one import */
export * from "./studentInfoTheme";

/** Loads students + classes + records for a resource. Returns everything a page needs. */
export function useStudentInfo(resource) {
  const dispatch = useDispatch();
  const { records, loading, saving, error, success, students, classes } =
    useSelector((state) => state.studentInfo);

  useEffect(() => {
    dispatch(fetchStudentInfo(resource));
    dispatch(fetchStudentDropdown({ limit: 200 }));
    dispatch(fetchClassDropdown());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource]);

  return { records, loading, saving, error, success, students, classes, dispatch };
}

/* ------------------------------------------------------------------ */
/*  Small UI building blocks                                           */
/* ------------------------------------------------------------------ */

/** Coloured small label. Colour is derived from the text so same value = same colour. */
export function Tag({ text, tone }) {
  if (text === undefined || text === null || text === "" || text === "-") return <span>-</span>;
  const t = tone !== undefined ? toneAt(tone) : toneOf(text);
  return <Box component="span" sx={tagSx(t)}>{text}</Box>;
}

/** Page frame: gradient background, animated banner header, white body. */
export function PageFrame({ maxWidth = 1400, title, subtitle, actions, tone = 0, children }) {
  const grad = `linear-gradient(120deg, ${toneAt(tone).main}, ${toneAt(tone + 1).main}, ${toneAt(tone + 4).main})`;
  return (
    <Box sx={{ p: { xs: 1.5, md: 3 }, background: pageBg, minHeight: "calc(100vh - 64px)", ...fieldSx }}>
      <Box
        sx={{
          maxWidth, mx: "auto", background: "#fff", borderRadius: R, overflow: "hidden",
          boxShadow: "0 8px 28px rgba(79,70,229,.12)", animation: `${fadeUp} .5s ease both`,
        }}
      >
        <Box
          sx={{
            px: { xs: 2, md: 3 }, py: 2, color: "#fff", background: grad, backgroundSize: "200% 200%",
            animation: `${gradientShift} 9s ease infinite`,
            display: "flex", flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 17, fontWeight: 700, letterSpacing: 0.2 }}>{title}</Typography>
            {subtitle && <Typography sx={{ fontSize: 12, opacity: 0.92, mt: 0.25 }}>{subtitle}</Typography>}
          </Box>
          {actions && <Stack direction="row" gap={1} flexWrap="wrap">{actions}</Stack>}
        </Box>
        <Box sx={{ p: { xs: 1.5, md: 2.5 } }}>{children}</Box>
      </Box>
    </Box>
  );
}

/** Bordered section box with coloured top line. */
export function Panel({ title, tone = 0, children, sx }) {
  const t = toneAt(tone);
  return (
    <Box
      sx={{
        mb: 2, p: 1.75, border: `1px solid ${t.main}33`, borderTop: `3px solid ${t.main}`,
        borderRadius: R, background: `linear-gradient(180deg, ${t.soft}99, #fff 65%)`,
        animation: `${fadeUp} .5s .08s ease both`, transition: "box-shadow .25s",
        "&:hover": { boxShadow: `0 6px 18px ${t.main}22` }, ...sx,
      }}
    >
      {title && <Typography sx={{ fontSize: 13, fontWeight: 700, color: t.dark, mb: 1 }}>{title}</Typography>}
      {children}
    </Box>
  );
}

/** Small heading with a coloured bar. */
export function SectionTitle({ children, tone = 0 }) {
  const t = toneAt(tone);
  return (
    <Typography
      sx={{
        fontSize: 13, fontWeight: 700, color: t.dark, mb: 1, pl: 1,
        borderLeft: `3px solid ${t.main}`, animation: `${fadeUp} .4s ease both`,
      }}
    >
      {children}
    </Typography>
  );
}

/** Row of gradient stat cards. items: [{ label, value, tone? }] */
export function StatStrip({ items }) {
  return (
    <Box sx={{ display: "grid", gap: 1.25, mb: 2, gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))" }}>
      {items.map((it, i) => {
        const t = toneAt(it.tone !== undefined ? it.tone : i + 1);
        return (
          <Box
            key={it.label}
            sx={{
              p: 1.5, borderRadius: R, color: "#fff", background: t.grad,
              boxShadow: `0 6px 16px ${t.main}40`, animation: `${popIn} .45s ${i * 0.08}s ease both`,
              transition: "transform .25s, box-shadow .25s",
              "&:hover": { transform: "translateY(-3px)", boxShadow: `0 12px 24px ${t.main}55` },
            }}
          >
            <Typography sx={{ fontSize: 11.5, opacity: 0.92 }}>{it.label}</Typography>
            <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{it.value}</Typography>
          </Box>
        );
      })}
    </Box>
  );
}

/** Student autocomplete bound to the dropdown slice. */
export function StudentPicker({ students, value, onChange, label = "Select Student", sx }) {
  const [input, setInput] = useState("");
  return (
    <Autocomplete
      size="small" sx={{ ...fieldSx, ...sx }}
      options={students}
      getOptionLabel={stuLabel}
      value={value}
      inputValue={input}
      onInputChange={(_, v) => setInput(v)}
      onChange={(_, v) => onChange(v)}
      ListboxProps={listboxProps}
      renderInput={(params) => <TextField {...params} label={label} />}
    />
  );
}

/** Standard records table with student join columns + per-resource extra columns. */
export function RecordsTable({ records, loading, columns, onDelete, leadingCell, emptyText = "No records found" }) {
  if (loading) {
    return (
      <Box>
        {[...Array(6)].map((_, i) => (
          <Box
            key={i}
            sx={{
              height: 34, mb: 0.75, borderRadius: R,
              background: "linear-gradient(90deg,#eef2ff 25%,#fce7f3 50%,#e0f2fe 75%)",
              backgroundSize: "200% 100%", animation: `${shimmer} 1.6s linear infinite`,
              animationDelay: `${i * 0.08}s`,
            }}
          />
        ))}
      </Box>
    );
  }

  const colSpan = 9 + columns.length + (leadingCell ? 1 : 0);

  return (
    <Box sx={tableWrapSx}>
      <Table size="small" sx={tableSx}>
        <TableHead>
          <TableRow>
            {leadingCell && <TableCell padding="checkbox" />}
            <TableCell>S.No</TableCell>
            <TableCell>Admission No</TableCell>
            <TableCell>Roll</TableCell>
            <TableCell>Student Name</TableCell>
            <TableCell>Class</TableCell>
            <TableCell>Section</TableCell>
            <TableCell>Father</TableCell>
            <TableCell>Contact</TableCell>
            {columns.map((c) => <TableCell key={c.key || c}>{c.label || pretty(c.key || c)}</TableCell>)}
            <TableCell>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={colSpan} align="center" sx={{ py: 7, color: "text.secondary" }}>
                <InboxOutlined sx={{ fontSize: 44, color: "#a5b4fc", animation: `${floatY} 2.6s ease-in-out infinite` }} />
                <Typography sx={{ fontSize: 13, mt: 0.5 }}>{emptyText}</Typography>
              </TableCell>
            </TableRow>
          ) : records.map((r, i) => {
            const t = toneAt(i);
            return (
              <TableRow
                key={r._id}
                sx={{
                  animation: `${fadeUp} .4s ease both`, animationDelay: `${Math.min(i, 12) * 40}ms`,
                  transition: "background .2s, transform .2s",
                  "& td:first-of-type": { borderLeft: `3px solid ${t.main}` },
                  "&:hover": { background: t.soft, transform: "translateX(2px)" },
                  "&:hover .row-del": { opacity: 1 },
                }}
              >
                {leadingCell && <TableCell padding="checkbox">{leadingCell(r)}</TableCell>}
                <TableCell sx={{ color: t.dark, fontWeight: 600 }}>{i + 1}</TableCell>
                <TableCell>{r.admissionNo || "-"}</TableCell>
                <TableCell>{r.rollNo || "-"}</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#1e293b" }}>{r.studentName || r.data?.studentName || "-"}</TableCell>
                <TableCell><Tag text={r.className} /></TableCell>
                <TableCell><Tag text={r.section} /></TableCell>
                <TableCell>{r.fatherName || "-"}</TableCell>
                <TableCell>{r.contactNo || "-"}</TableCell>
                {columns.map((c) => {
                  const key = c.key || c;
                  const v = r.data?.[key] ?? r[key] ?? "-";
                  return <TableCell key={key}>{c.render ? c.render(v, r) : String(v)}</TableCell>;
                })}
                <TableCell>
                  <IconButton
                    className="row-del" size="small" onClick={() => onDelete(r)}
                    sx={{
                      color: "#ef4444", opacity: 0.75, transition: "all .2s",
                      "&:hover": { background: "#fee2e2", transform: "rotate(12deg) scale(1.12)" },
                    }}
                  >
                    <Delete sx={{ fontSize: 17 }} />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}

/** Page shell: banner title + refresh + optional add button + stats + snackbar + dialog. */
export function InfoPageShell({ title, subtitle, onRefresh, onAdd, addLabel = "Add", stats, tone = 0, children, dialog }) {
  const { error, success, dispatch } = useStudentInfoSafe();
  return (
    <>
      <PageFrame
        title={title} subtitle={subtitle} tone={tone}
        actions={
          <>
            {onAdd && <Button startIcon={<Add sx={{ fontSize: 17 }} />} onClick={onAdd} sx={heroBtnSx}>{addLabel}</Button>}
            {onRefresh && <Button startIcon={<Refresh sx={{ fontSize: 17 }} />} onClick={onRefresh} sx={heroBtnSx}>Refresh</Button>}
          </>
        }
      >
        {stats && <StatStrip items={stats} />}
        {children}
      </PageFrame>
      {dialog}
      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearStudentInfoNotice())}>
        <Alert severity={error ? "error" : "success"} variant="filled" sx={{ fontSize: 13, borderRadius: R, animation: `${popIn} .25s ease` }}>
          {error || success}
        </Alert>
      </Snackbar>
    </>
  );
}

// InfoPageShell needs the store slice without re-fetching; small helper hook
function useStudentInfoSafe() {
  const dispatch = useDispatch();
  const { error, success } = useSelector((s) => s.studentInfo);
  return { error, success, dispatch };
}

/** Generic add/edit dialog driven by field config. */
export function RecordDialog({ open, onClose, title, fields, form, setForm, onSubmit, saving, requireStudent, selectedStudent, setSelectedStudent, students }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: dialogPaperSx }}>
      <DialogTitle sx={dialogTitleSx}>{title}</DialogTitle>
      <DialogContent sx={{ ...fieldSx, pt: "16px !important" }}>
        {requireStudent && (
          <StudentPicker students={students} value={selectedStudent} onChange={setSelectedStudent}
            label="Select Student *" sx={{ mt: 1, mb: 1 }} />
        )}
        <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
          {fields.map((f, i) => (
            <Grid item xs={12} sm={f.wide ? 12 : 6} key={f.key} sx={{ animation: `${fadeUp} .4s ${i * 0.05}s ease both` }}>
              <TextField
                fullWidth size="small" label={f.label || pretty(f.key)}
                select={!!f.options}
                type={f.type || "text"}
                placeholder={f.placeholder}
                InputLabelProps={f.type === "date" ? { shrink: true } : undefined}
                SelectProps={f.options ? { MenuProps: menuProps } : undefined}
                multiline={f.multiline}
                minRows={f.multiline ? 2 : 1}
                value={form[f.key] || ""}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              >
                {f.options && f.options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 0.5 }}>
        <Button onClick={onClose} sx={ghostBtnSx(4)}>Cancel</Button>
        <Button disabled={saving || (requireStudent && !selectedStudent)} onClick={onSubmit} sx={btnSx(2)}>Submit</Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Factory: builds a complete dedicated page for a student-info resource.
 * config: { resource, title, subtitle, fields[], columns[], requireStudent, extraPanel }
 */
export function ResourcePage({ resource, title, subtitle, fields = [], columns = [], requireStudent = true, extraPanel }) {
  const { records, loading, saving, students, dispatch } = useStudentInfo(resource);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [student, setStudent] = useState(null);

  const save = () => {
    const data = { ...form };
    if (requireStudent && student?._id) data.student = student._id;
    dispatch(createStudentInfo({ resource, data }));
    setOpen(false); setForm({}); setStudent(null);
    dispatch(fetchStudentInfo(resource));
  };

  const uniqueStudents = new Set(
    records.map((r) => String(r.student?._id || r.student || r.admissionNo || r._id))
  ).size;
  const classCount = new Set(records.map((r) => r.className).filter(Boolean)).size;

  return (
    <InfoPageShell
      title={title} subtitle={subtitle} tone={hashIdx(resource)}
      stats={loading ? null : [
        { label: "Total Records", value: records.length, tone: 0 },
        { label: "Students", value: uniqueStudents, tone: 2 },
        { label: "Classes", value: classCount, tone: 4 },
      ]}
      onRefresh={() => dispatch(fetchStudentInfo(resource))}
      onAdd={fields.length ? () => { setForm({}); setStudent(null); setOpen(true); } : null}
      dialog={fields.length ? (
        <RecordDialog open={open} onClose={() => setOpen(false)} title={title}
          fields={fields} form={form} setForm={setForm} onSubmit={save} saving={saving}
          requireStudent={requireStudent} selectedStudent={student}
          setSelectedStudent={setStudent} students={students} />
      ) : null}
    >
      {extraPanel}
      <RecordsTable records={records} loading={loading} columns={columns}
        onDelete={(r) => dispatch(deleteStudentInfo({ resource, id: r._id }))} />
    </InfoPageShell>
  );
}
