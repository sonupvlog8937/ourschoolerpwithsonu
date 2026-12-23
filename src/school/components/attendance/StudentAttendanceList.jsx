import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import { AuthContext } from '../../../context/AuthContext';
import MyAttendanceView from './MyAttendanceView';
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, FormControlLabel,
  IconButton, LinearProgress, Paper, Radio, Slide, Snackbar, Stack, Table, TableBody,
  TableCell, TableHead, TableRow, TableSortLabel, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  ContentCopy as CopyIcon,
  InboxOutlined as EmptyIcon,
  KeyboardArrowDown,
  PictureAsPdf as PdfIcon,
  Refresh as RefreshIcon,
  Restore as DiscardIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';

/* ───────────── Design Tokens ───────────── */
const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)';
const FONT = '11.5px';

const inputSx = (accent = '#4f46e5') => ({
  '& .MuiInputBase-root': { fontSize: FONT, borderRadius: R, bgcolor: '#fff', minHeight: 33, transition: 'all .16s ease' },
  '& .MuiInputBase-input': { fontSize: FONT, py: '6px !important', px: '9px !important' },
  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': { py: '1px' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dbe2ea' },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: `${accent}aa` },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent, borderWidth: 1.5 },
  '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 2.5px ${accent}1c` },
});

const btnSx = {
  textTransform: 'none', fontSize: '11px', fontWeight: 700, borderRadius: R,
  px: 1.5, py: 0.55, whiteSpace: 'nowrap', transition: 'all .18s ease',
};

const ATTENDANCE_OPTIONS = [
  { value: 'Present', label: 'Present', color: '#059669', soft: '#ecfdf5', bd: '#86efac' },
  { value: 'Absent', label: 'Absent', color: '#e11d48', soft: '#fff1f2', bd: '#fda4af' },
  { value: 'Half Day', label: 'Half Day', color: '#d97706', soft: '#fffbeb', bd: '#fcd34d' },
  { value: 'Late', label: 'Late', color: '#7c3aed', soft: '#f5f3ff', bd: '#c4b5fd' },
  { value: 'Holiday', label: 'Holiday', color: '#0284c7', soft: '#f0f9ff', bd: '#7dd3fc' },
];

const MARK_ALL_OPTIONS = [
  { value: 'Present', label: 'Present' },
  { value: 'Absent', label: 'Absent' },
  { value: 'Half Day', label: 'Halfday' },
  { value: 'Late', label: 'Late' },
  { value: 'Holiday', label: 'Holiday' },
];

const MutedDash = () => (
  <Typography component="span" sx={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 500 }}>—</Typography>
);

const todayYmd = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* ───────────── Printable A4 Attendance PDF ───────────── */
function exportAttendancePdf({ date, className, section, school, students, drafts, counts }) {
  const schoolAddress = school?.schoolInfoAddress ?? school?.address ?? '';
  const badgeColor = (st) => {
    if (st === 'Present') return 'background:#dcfce7;color:#15803d;border:1px solid #86efac;';
    if (st === 'Absent') return 'background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;';
    if (st === 'Half Day') return 'background:#fef3c7;color:#b45309;border:1px solid #fcd34d;';
    if (st === 'Late') return 'background:#ede9fe;color:#6d28d9;border:1px solid #c4b5fd;';
    if (st === 'Holiday') return 'background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;';
    return 'background:#f1f5f9;color:#64748b;border:1px solid #cbd5e1;';
  };

  const rowsHtml = students.map((st, idx) => {
    const status = drafts[st._id] ?? st.status ?? '';
    return `<tr>
      <td style="text-align:center;">${idx + 1}</td>
      <td>${esc(st.username || '-')}</td>
      <td><b>${esc(st.admissionNo || '-')}</b></td>
      <td style="text-align:center;">${esc(st.rollNumber || '-')}</td>
      <td><b>${esc(st.name)}</b></td>
      <td>${esc(st.contact || '-')}</td>
      <td style="text-align:center;"><span class="pill" style="${badgeColor(status)}">${esc(status || 'Unmarked')}</span></td>
    </tr>`;
  }).join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Student Attendance - ${esc(className)} ${esc(section)} (${esc(date)})</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 0; font-size: 11px; }
    .hdr { text-align: center; border-bottom: 2px solid #4338ca; padding-bottom: 8px; margin-bottom: 10px; }
    .hdr h1 { margin: 0; font-size: 18px; color: #1e1b4b; text-transform: uppercase; }
    .hdr p { margin: 2px 0; font-size: 10.5px; color: #475569; }
    .meta { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #dbe2ea; padding: 7px 10px; border-radius: 4px; margin-bottom: 10px; }
    .stats { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
    .stat { padding: 4px 8px; border-radius: 4px; font-weight: 700; font-size: 10.5px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #3730a3; color: #fff; padding: 6px; font-size: 10px; text-transform: uppercase; border: 1px solid #312e81; text-align: left; }
    td { padding: 5.5px 6px; border: 1px solid #e2e8f0; font-size: 10.5px; }
    tr:nth-child(even) td { background: #f8fafc; }
    .pill { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 9.5px; font-weight: 700; }
    .sign { display: flex; justify-content: space-between; margin-top: 38px; padding: 0 24px; font-size: 11px; font-weight: 700; }
    .sign div { border-top: 1px solid #475569; padding-top: 4px; min-width: 140px; text-align: center; }
  </style>
</head>
<body>
  <div class="hdr">
    <h1>${esc(school?.name || 'SCHOOL ATTENDANCE SHEET')}</h1>
    ${schoolAddress ? `<p>${esc(schoolAddress)}</p>` : ''}
    ${school?.phone || school?.email ? `<p>${[school?.phone ? `Ph: ${school.phone}` : '', school?.email ? `Email: ${school.email}` : ''].filter(Boolean).join(' · ')}</p>` : ''}
  </div>
  <div class="meta">
    <div><b>STUDENT ATTENDANCE REPORT</b></div>
    <div><b>Class:</b> ${esc(className || '-')}${section ? ` · <b>Section:</b> ${esc(section)}` : ''} &nbsp;|&nbsp; <b>Date:</b> ${esc(date)}</div>
  </div>
  <div class="stats">
    <span class="stat" style="background:#eef2ff;color:#4338ca;">Total: ${counts.total}</span>
    <span class="stat" style="background:#dcfce7;color:#15803d;">Present: ${counts.Present}</span>
    <span class="stat" style="background:#fee2e2;color:#b91c1c;">Absent: ${counts.Absent}</span>
    <span class="stat" style="background:#fef3c7;color:#b45309;">Half Day: ${counts['Half Day']}</span>
    <span class="stat" style="background:#ede9fe;color:#6d28d9;">Late: ${counts.Late}</span>
    <span class="stat" style="background:#e0f2fe;color:#0369a1;">Holiday: ${counts.Holiday}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:36px;text-align:center;">S.No</th>
        <th>User Name</th>
        <th>Admission No</th>
        <th style="width:55px;text-align:center;">Roll No</th>
        <th>Student Name</th>
        <th>Contact Number</th>
        <th style="width:95px;text-align:center;">Attendance</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="sign">
    <div>Class Teacher Signature</div>
    <div>Principal Signature</div>
  </div>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=940,height=740');
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

/* ───────────── Compact Searchable Dropdown ───────────── */
function CompactSelect({ options = [], value = '', onChange, placeholder, accent = '#4f46e5' }) {
  const norm = useMemo(() => (options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o)), [options]);
  const selected = useMemo(() => norm.find((o) => String(o.value) === String(value)) || null, [norm, value]);
  return (
    <Autocomplete
      size="small"
      fullWidth
      options={norm}
      value={selected}
      popupIcon={<KeyboardArrowDown sx={{ fontSize: 16, color: accent }} />}
      getOptionLabel={(o) => o?.label || ''}
      isOptionEqualToValue={(o, v) => String(o?.value) === String(v?.value)}
      onChange={(_, val) => onChange(val ? val.value : '')}
      noOptionsText={<Typography sx={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', py: 0.8 }}>No Data</Typography>}
      slotProps={{
        paper: {
          elevation: 4,
          sx: {
            borderRadius: R, mt: 0.3, border: `1px solid ${accent}33`,
            '& .MuiAutocomplete-option': {
              fontSize: FONT, py: 0.55, minHeight: 28,
              '&[aria-selected="true"]': { bgcolor: `${accent}14 !important`, color: accent, fontWeight: 700 },
            },
          },
        },
      }}
      renderInput={(params) => <TextField {...params} placeholder={placeholder} sx={inputSx(accent)} />}
    />
  );
}
CompactSelect.propTypes = {
  options: PropTypes.array, value: PropTypes.any, onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string, accent: PropTypes.string,
};

function AdminStudentAttendanceList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});

  const [selectedDate, setSelectedDate] = useState(todayYmd);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [sheetMeta, setSheetMeta] = useState({ date: '', className: '', section: '', school: null });
  const [students, setStudents] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [markAllType, setMarkAllType] = useState('');
  const [sortOrder, setSortOrder] = useState('none'); // 'none' | 'asc' | 'desc'
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, severity = 'success') => setNotice({ message, severity }), []);

  useEffect(() => {
    dispatch(fetchDropdownOptions());
  }, [dispatch]);

  const classOptions = useMemo(
    () => (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })),
    [dropdownOptions.classes]
  );
  const sectionOptions = useMemo(
    () => (dropdownOptions.sections || []).map((s) => s.name),
    [dropdownOptions.sections]
  );

  const fetchSheet = useCallback(async (dateVal, classId, sectionVal) => {
    if (!classId) {
      notify('Please select a class first.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const params = { date: dateVal || todayYmd(), classId };
      if (sectionVal) params.section = sectionVal;
      const res = await axios.get('/api/attendance/sheet', { params });
      const data = res.data?.data || {};
      const list = data.students || [];
      setStudents(list);
      setSheetMeta({
        date: data.date || params.date,
        className: data.classInfo?.name || '',
        section: data.section || '',
        school: data.school || dropdownOptions.school || null,
      });
      const initial = {};
      list.forEach((st) => { initial[st._id] = st.status || ''; });
      setDrafts(initial);
      setMarkAllType('');
      setHasSearched(true);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load attendance sheet', 'error');
    } finally {
      setLoading(false);
    }
  }, [dropdownOptions.school, notify]);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    fetchSheet(selectedDate, selectedClass, selectedSection);
  };

  // Optional Admission No sort matching reference header icon
  const displayStudents = useMemo(() => {
    if (sortOrder === 'none') return students;
    const dir = sortOrder === 'asc' ? 1 : -1;
    return [...students].sort((a, b) => (
      String(a.admissionNo || '').localeCompare(String(b.admissionNo || ''), undefined, { numeric: true }) * dir
    ));
  }, [students, sortOrder]);

  const dirtyStudents = useMemo(
    () => students.filter((st) => (drafts[st._id] ?? '') !== (st.status || '')),
    [students, drafts]
  );
  const dirtyIdSet = useMemo(() => new Set(dirtyStudents.map((s) => s._id)), [dirtyStudents]);

  const counts = useMemo(() => {
    const c = { total: students.length, Present: 0, Absent: 0, 'Half Day': 0, Late: 0, Holiday: 0, Unmarked: 0 };
    students.forEach((st) => {
      const v = drafts[st._id] ?? '';
      if (v && c[v] !== undefined) c[v] += 1;
      else c.Unmarked += 1;
    });
    return c;
  }, [students, drafts]);

  const allPresentChecked = students.length > 0 && students.every((st) => (drafts[st._id] ?? '') === 'Present');

  const handleToggleMarkAllPresent = (checked) => {
    const val = checked ? 'Present' : '';
    const next = {};
    students.forEach((st) => { next[st._id] = val; });
    setDrafts(next);
    setMarkAllType(val);
  };

  const handleSelectMarkAllType = (typeVal) => {
    setMarkAllType(typeVal);
    if (!typeVal) return;
    const next = {};
    students.forEach((st) => { next[st._id] = typeVal; });
    setDrafts(next);
  };

  const handleRowStatus = (studentId, statusVal) => {
    setDrafts((prev) => ({ ...prev, [studentId]: statusVal }));
  };

  const handleDiscard = () => {
    const reset = {};
    students.forEach((st) => { reset[st._id] = st.status || ''; });
    setDrafts(reset);
    setMarkAllType('');
    notify('Unsaved attendance changes discarded.', 'info');
  };

  const handleSaveAttendance = async () => {
    if (!dirtyStudents.length) return;
    setSaving(true);
    try {
      const records = dirtyStudents.map((st) => ({
        studentAdmissionId: st._id,
        status: drafts[st._id] ?? '',
      }));
      const res = await axios.post('/api/attendance/sheet/save', {
        date: sheetMeta.date || selectedDate,
        classId: selectedClass,
        section: selectedSection,
        records,
      });
      setStudents((prev) => prev.map((st) => (
        dirtyIdSet.has(st._id) ? { ...st, status: drafts[st._id] ?? '' } : st
      )));
      notify(res.data?.message || `Attendance saved for ${records.length} student(s).`);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = () => {
    if (!displayStudents.length) return;
    exportAttendancePdf({
      date: sheetMeta.date || selectedDate,
      className: sheetMeta.className,
      section: sheetMeta.section,
      school: sheetMeta.school || dropdownOptions.school,
      students: displayStudents,
      drafts,
      counts,
    });
  };

  const handleCopy = async (val, label) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      notify(`Copied ${label}: ${val}`);
    } catch {
      // ignore
    }
  };

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.0, px: 0.9,
    whiteSpace: 'nowrap', letterSpacing: 0.4, textTransform: 'uppercase',
    borderBottom: '2px solid #818cf8',
    borderRight: '1px solid rgba(255,255,255,0.09)',
    background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
    '&:last-of-type': { borderRight: 0 },
    '& .MuiTableSortLabel-root': { color: '#f8fafc !important', '&:hover': { color: '#fde047 !important' } },
    '& .MuiTableSortLabel-root.Mui-active': { color: '#fde047 !important' },
    '& .MuiTableSortLabel-icon': { color: 'rgba(255,255,255,0.75) !important', fontSize: 13 },
  };
  const tdSx = {
    fontSize: FONT, py: 0.55, px: 0.9, borderColor: '#edf2f7',
    color: '#1e293b', verticalAlign: 'middle',
  };

  return (
    <Box sx={{
      p: { xs: 1.2, sm: 2 }, minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)',
    }}>
      <Paper elevation={0} sx={{
        maxWidth: 1480, mx: 'auto', borderRadius: R, overflow: 'hidden',
        border: '1px solid #e2e8f0', boxShadow: '0 8px 30px rgba(79,70,229,0.08)', bgcolor: '#fff',
      }}>
        {/* Rainbow Top Accent */}
        <Box sx={{ height: 4, background: RAINBOW }} />

        {/* ═══════════ HEADER ═══════════ */}
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }}
          spacing={1.2} sx={{ px: 2.2, py: 1.4, background: 'linear-gradient(90deg, #fff7ed 0%, #fdf2f8 48%, #eef2ff 100%)', borderBottom: '1px solid #e2e8f0' }}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 5, height: 32, borderRadius: R, background: 'linear-gradient(180deg, #f97316, #ec4899, #6366f1)' }} />
            <Box>
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography sx={{
                  fontSize: '14px', fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase',
                  background: 'linear-gradient(90deg, #ea580c, #db2777, #4f46e5)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  ATTENDANCE
                </Typography>
                {hasSearched && sheetMeta.className ? (
                  <Chip size="small" label={`${sheetMeta.className}${sheetMeta.section ? ` · Sec ${sheetMeta.section}` : ''} · ${sheetMeta.date}`}
                    sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }} />
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Mark daily student attendance (Present, Absent, Half Day, Late, Holiday), bulk mark by type &amp; export printable PDF sheet
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center">
            {hasSearched ? (
              <Tooltip title="Reload attendance sheet">
                <IconButton size="small" onClick={() => fetchSheet(selectedDate, selectedClass, selectedSection)}
                  sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                  <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
                </IconButton>
              </Tooltip>
            ) : null}
            <Button
              size="small"
              variant="contained"
              disableElevation
              disabled={!displayStudents.length}
              startIcon={<PdfIcon sx={{ fontSize: 14 }} />}
              onClick={handleExportPdf}
              sx={{
                ...btnSx,
                ...(displayStudents.length
                  ? {
                    background: 'linear-gradient(135deg, #f97316, #ea580c)',
                    color: '#fff',
                    boxShadow: '0 3px 10px rgba(234,88,12,0.26)',
                    '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                  }
                  : { bgcolor: '#f1f5f9', color: '#94a3b8' }),
              }}
            >
              Export PDF
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ FILTER ROW (DATE + CLASS + SECTION + SEARCH) ═══════════ */}
          <Box component="form" onSubmit={handleSearch} sx={{
            p: 1.3, mb: 1.3, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #f97316',
          }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.1} alignItems={{ sm: 'center' }} flexWrap="wrap" useFlexGap>
              <Box sx={{ width: { xs: '100%', sm: 175 } }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  sx={inputSx('#6366f1')}
                  InputProps={{
                    startAdornment: <CalendarIcon sx={{ fontSize: 14, color: '#6366f1', mr: 0.6 }} />,
                  }}
                />
              </Box>
              <Box sx={{ width: { xs: '100%', sm: 195 } }}>
                <CompactSelect options={classOptions} value={selectedClass} onChange={setSelectedClass}
                  placeholder="Select Class" accent="#0284c7" />
              </Box>
              <Box sx={{ width: { xs: '100%', sm: 170 } }}>
                <CompactSelect options={sectionOptions} value={selectedSection} onChange={setSelectedSection}
                  placeholder="Select Section" accent="#0d9488" />
              </Box>
              <Button type="submit" size="small" variant="contained" disableElevation disabled={loading}
                startIcon={loading ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <SearchIcon sx={{ fontSize: 14 }} />}
                sx={{
                  ...btnSx, height: 33, px: 2.2,
                  background: 'linear-gradient(135deg, #f97316, #ea580c)',
                  boxShadow: '0 3px 10px rgba(234,88,12,0.25)',
                  '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                }}>
                Search
              </Button>
            </Stack>
          </Box>

          {/* ═══════════ MARK ALL STRIP + LIVE COUNTS + SAVE (APPEARS AFTER SEARCH) ═══════════ */}
          {hasSearched && students.length > 0 ? (
            <Stack
              direction={{ xs: 'column', lg: 'row' }}
              justifyContent="space-between"
              alignItems={{ lg: 'center' }}
              spacing={1}
              sx={{
                mb: 1.3, px: 1.4, py: 0.9, borderRadius: R,
                background: 'linear-gradient(90deg, #eef2ff 0%, #f0f9ff 50%, #ecfdf5 100%)',
                border: `1px solid ${dirtyStudents.length ? '#6ee7b7' : '#c7d2fe'}`,
                borderLeft: `3.5px solid ${dirtyStudents.length ? '#059669' : '#6366f1'}`,
              }}
            >
              <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={
                    <Checkbox
                      size="small"
                      checked={allPresentChecked}
                      onChange={(e) => handleToggleMarkAllPresent(e.target.checked)}
                      sx={{ p: 0.3, mr: 0.4, color: '#64748b', '&.Mui-checked': { color: '#059669' } }}
                    />
                  }
                  label={<Typography sx={{ fontSize: FONT, fontWeight: 700, color: '#1e293b' }}>Mark All present</Typography>}
                />

                <Box sx={{ width: 195 }}>
                  <CompactSelect
                    options={MARK_ALL_OPTIONS}
                    value={markAllType}
                    onChange={handleSelectMarkAllType}
                    placeholder="Select Mark All type"
                    accent="#ea580c"
                  />
                </Box>

                {/* Live Status Summary Badges */}
                <Stack direction="row" spacing={0.55} flexWrap="wrap" useFlexGap>
                  {ATTENDANCE_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.value}
                      size="small"
                      label={`${opt.label}: ${counts[opt.value]}`}
                      sx={{
                        height: 21, fontSize: '10px', fontWeight: 800, borderRadius: '999px',
                        bgcolor: opt.soft, color: opt.color, border: `1px solid ${opt.bd}`,
                      }}
                    />
                  ))}
                  {counts.Unmarked > 0 ? (
                    <Chip size="small" label={`Unmarked: ${counts.Unmarked}`}
                      sx={{ height: 21, fontSize: '10px', fontWeight: 700, borderRadius: '999px', bgcolor: '#f8fafc', color: '#64748b', border: '1px solid #cbd5e1' }} />
                  ) : null}
                </Stack>
              </Stack>

              <Stack direction="row" spacing={0.75} alignItems="center" flexShrink={0}>
                {dirtyStudents.length > 0 ? (
                  <Tooltip title="Discard unsaved changes">
                    <IconButton size="small" onClick={handleDiscard} disabled={saving}
                      sx={{ border: '1px solid #cbd5e1', borderRadius: R, bgcolor: '#fff', color: '#64748b' }}>
                      <DiscardIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                ) : null}
                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  disabled={!dirtyStudents.length || saving}
                  startIcon={saving ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <SaveIcon sx={{ fontSize: 14 }} />}
                  onClick={handleSaveAttendance}
                  sx={{
                    ...btnSx, height: 32, px: 1.8,
                    ...(dirtyStudents.length
                      ? {
                        background: 'linear-gradient(135deg, #059669, #10b981)',
                        color: '#fff',
                        boxShadow: '0 3px 10px rgba(5,150,105,0.28)',
                        '&:hover': { background: 'linear-gradient(135deg, #047857, #059669)' },
                      }
                      : { bgcolor: '#f1f5f9', color: '#94a3b8' }),
                  }}
                >
                  {dirtyStudents.length ? `Save Attendance (${dirtyStudents.length})` : 'Save Attendance'}
                </Button>
              </Stack>
            </Stack>
          ) : null}

          {/* ═══════════ 7-COLUMN ATTENDANCE TABLE (NO PAGINATION) ═══════════ */}
          <Box sx={{
            borderRadius: R, border: '1px solid #dbe2ea', overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(15,23,42,0.05)', bgcolor: '#fff',
          }}>
            <Box sx={{
              overflow: 'auto', maxHeight: '64vh', position: 'relative',
              '&::-webkit-scrollbar': { width: 7, height: 7 },
              '&::-webkit-scrollbar-track': { bgcolor: '#f1f5f9' },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: 4, '&:hover': { bgcolor: '#6366f1' } },
            }}>
              {loading ? <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 6, height: 3 }} /> : null}
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: 940 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ ...thSx, width: 46, textAlign: 'center' }}>S.no</TableCell>
                    <TableCell sx={thSx}>User Name</TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel
                        active={sortOrder !== 'none'}
                        direction={sortOrder === 'desc' ? 'desc' : 'asc'}
                        onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                      >
                        Admission No
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ ...thSx, width: 70, textAlign: 'center' }}>Roll No</TableCell>
                    <TableCell sx={thSx}>Name</TableCell>
                    <TableCell sx={thSx}>Contact Number</TableCell>
                    <TableCell sx={{ ...thSx, minWidth: 375 }}>Attendance</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {displayStudents.length ? displayStudents.map((st, idx) => {
                    const currentVal = drafts[st._id] ?? '';
                    const isDirty = dirtyIdSet.has(st._id);
                    const waDigits = String(st.whatsappNumber || st.contact || '').replace(/\D/g, '');
                    const waHref = waDigits ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}` : '';
                    const rowBg = isDirty ? '#f0fdf4' : idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <TableRow key={st._id} hover sx={{
                        bgcolor: rowBg,
                        transition: 'background .15s ease, box-shadow .15s ease',
                        boxShadow: isDirty ? 'inset 3px 0 0 #10b981' : 'none',
                        '&:hover': { bgcolor: isDirty ? '#dcfce7 !important' : '#eef2ff !important', boxShadow: isDirty ? 'inset 3px 0 0 #059669' : 'inset 3px 0 0 #4f46e5' },
                      }}>
                        <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                          <Box component="span" sx={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            minWidth: 22, height: 20, px: 0.5, borderRadius: '4px',
                            fontSize: '10.5px', fontWeight: 800, color: '#4338ca', bgcolor: '#eef2ff',
                          }}>
                            {idx + 1}
                          </Box>
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {st.username ? (
                            <Tooltip title="Click to copy username">
                              <Chip size="small" label={st.username} onClick={() => handleCopy(st.username, 'Username')}
                                icon={<CopyIcon sx={{ fontSize: '10.5px !important', color: '#6366f1 !important' }} />}
                                sx={{ height: 21, fontSize: '10.5px', fontFamily: 'monospace', fontWeight: 700, bgcolor: '#f8fafc', border: '1px solid #dbe2ea', borderRadius: '4px', cursor: 'pointer' }} />
                            </Tooltip>
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {st.admissionNo ? (
                            <Box component="span" sx={{
                              fontFamily: 'monospace', fontSize: '11px', fontWeight: 800,
                              px: 0.65, py: 0.2, borderRadius: '4px',
                              bgcolor: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0',
                            }}>
                              {st.admissionNo}
                            </Box>
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, textAlign: 'center', fontWeight: 800, color: '#334155' }}>
                          {st.rollNumber || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          <Typography
                            onClick={() => navigate(`/school/students/admission/view/${st._id}`)}
                            sx={{
                              fontSize: FONT, fontWeight: 800, color: '#1d4ed8', cursor: 'pointer',
                              textTransform: 'uppercase', '&:hover': { textDecoration: 'underline', color: '#4338ca' },
                            }}
                          >
                            {st.name}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {st.contact ? (
                            <Stack direction="row" spacing={0.4} alignItems="center">
                              <Typography sx={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 600 }}>{st.contact}</Typography>
                              {waHref ? (
                                <Tooltip title="Chat on WhatsApp">
                                  <IconButton size="small" component="a" href={waHref} target="_blank" rel="noreferrer"
                                    sx={{ p: 0.25, color: '#16a34a', bgcolor: '#f0fdf4', '&:hover': { bgcolor: '#16a34a', color: '#fff' } }}>
                                    <WhatsAppIcon sx={{ fontSize: 12.5 }} />
                                  </IconButton>
                                </Tooltip>
                              ) : null}
                            </Stack>
                          ) : <MutedDash />}
                        </TableCell>

                        {/* 5 Colorful Attendance Radio-Pill Options */}
                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', py: 0.4 }}>
                          <Stack direction="row" spacing={0.55} alignItems="center">
                            {ATTENDANCE_OPTIONS.map((opt) => {
                              const active = currentVal === opt.value;
                              return (
                                <Box
                                  key={opt.value}
                                  onClick={() => handleRowStatus(st._id, opt.value)}
                                  sx={{
                                    display: 'inline-flex', alignItems: 'center', gap: 0.25,
                                    pl: 0.35, pr: 0.85, py: 0.2, borderRadius: '999px',
                                    cursor: 'pointer', userSelect: 'none', transition: 'all .14s ease',
                                    bgcolor: active ? opt.soft : '#fff',
                                    border: `1px solid ${active ? opt.color : '#e2e8f0'}`,
                                    boxShadow: active ? `0 2px 6px ${opt.color}26` : 'none',
                                    '&:hover': { borderColor: opt.color, bgcolor: opt.soft },
                                  }}
                                >
                                  <Radio
                                    size="small"
                                    checked={active}
                                    tabIndex={-1}
                                    sx={{
                                      p: 0.15,
                                      color: '#cbd5e1',
                                      '&.Mui-checked': { color: opt.color },
                                      '& .MuiSvgIcon-root': { fontSize: 13.5 },
                                    }}
                                  />
                                  <Typography sx={{
                                    fontSize: '10.5px', fontWeight: active ? 800 : 600,
                                    color: active ? opt.color : '#475569', lineHeight: 1,
                                  }}>
                                    {opt.label}
                                  </Typography>
                                </Box>
                              );
                            })}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 7.5, border: 0 }}>
                        <Box sx={{
                          width: 52, height: 52, mx: 'auto', mb: 1, borderRadius: '50%',
                          display: 'grid', placeItems: 'center',
                          bgcolor: hasSearched ? '#f8fafc' : '#eef2ff',
                          border: `1px solid ${hasSearched ? '#e2e8f0' : '#c7d2fe'}`,
                        }}>
                          {hasSearched
                            ? <EmptyIcon sx={{ fontSize: 26, color: '#94a3b8' }} />
                            : <SearchIcon sx={{ fontSize: 24, color: '#4f46e5' }} />}
                        </Box>
                        <Typography sx={{ fontSize: '12.5px', fontWeight: 800, color: '#475569' }}>
                          {hasSearched ? 'No Students Found' : 'No Data'}
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8', mt: 0.35 }}>
                          {hasSearched
                            ? 'No active students found for the selected Class / Section'
                            : 'Select Date, Class (and optional Section) then click Search to mark attendance'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>

            {/* Footer Summary Strip (No Pagination) */}
            {hasSearched && displayStudents.length > 0 ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center"
                sx={{ px: 1.4, py: 0.75, bgcolor: '#fafbff', borderTop: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                  {dirtyStudents.length
                    ? `${dirtyStudents.length} student(s) modified — click Save Attendance to persist`
                    : 'All attendance marks are synced with database'}
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing all {displayStudents.length} student{displayStudents.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice(null)}
        TransitionComponent={Slide} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={notice?.severity || 'success'} variant="filled" onClose={() => setNotice(null)}
          sx={{ fontSize: FONT, borderRadius: R }}>
          {notice?.message || ''}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function StudentAttendanceList() {
  const { user } = useContext(AuthContext);
  const roleUpper = String(user?.portalRole || user?.role || '').toUpperCase();
  if (roleUpper === 'STUDENT' || roleUpper === 'PARENT') {
    return <MyAttendanceView />;
  }
  return <AdminStudentAttendanceList />;
}
