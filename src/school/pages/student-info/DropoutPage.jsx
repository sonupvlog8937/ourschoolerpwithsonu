import React, { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Box, Button, Chip, CircularProgress, Collapse, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, IconButton, InputAdornment, LinearProgress,
  Paper, Slide, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TableSortLabel, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  AddBoxOutlined as ExpandIcon,
  Close as ClearIcon,
  ContentCopy as CopyIcon,
  FileDownload as ExcelIcon,
  InboxOutlined as EmptyIcon,
  IndeterminateCheckBoxOutlined as CollapseIcon,
  KeyboardArrowDown,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';
import {
  DEFAULT_EXPORT_KEYS, exportStudentsExcel, fmtDateIso, studentClassLabel, studentContact,
  studentFullName, studentUsername,
} from './currentStudentsExport';
import { dateWithWords, printLeavingCertificate } from './leavingCertificatePrint';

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
  px: 1.4, py: 0.55, whiteSpace: 'nowrap', transition: 'all .18s ease',
};

const actionPillSx = (fg, bg, bd, hoverBg) => ({
  textTransform: 'none', fontSize: '10.2px', fontWeight: 700, borderRadius: '4px',
  px: 0.85, py: '2px', minWidth: 0, lineHeight: 1.45, whiteSpace: 'nowrap',
  color: fg, bgcolor: bg, border: `1px solid ${bd}`,
  '&:hover': { bgcolor: hoverBg, color: '#fff', borderColor: hoverBg },
});

const SECTION_PILL = {
  A: { bg: '#ede9fe', fg: '#5b21b6' },
  B: { bg: '#e0f2fe', fg: '#0369a1' },
  C: { bg: '#d1fae5', fg: '#047857' },
  D: { bg: '#fef3c7', fg: '#b45309' },
  E: { bg: '#fce7f3', fg: '#be185d' },
};

const MutedDash = () => (
  <Typography component="span" sx={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 500 }}>—</Typography>
);

const INITIAL_FILTERS = {
  username: '',
  class: '',
  section: '',
  studentType: '',
  gender: '',
  rollNumber: '',
  admissionNo: '',
  search: '',
};

/* ───────────── Compact Searchable Dropdown ───────────── */
function FilterSelect({ options = [], value = '', onChange, placeholder, accent = '#4f46e5' }) {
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
FilterSelect.propTypes = {
  options: PropTypes.array, value: PropTypes.any, onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string, accent: PropTypes.string,
};

/* ───────────── Expanded Detail Mini-Card ───────────── */
function DetailCard({ title, color, soft, bd, items }) {
  return (
    <Box sx={{ p: 1.15, borderRadius: R, bgcolor: '#fff', border: `1px solid ${bd}`, borderTop: `2.5px solid ${color}`, height: '100%' }}>
      <Typography sx={{ fontSize: '10px', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: 0.4, mb: 0.7, px: 0.5, py: 0.2, bgcolor: soft, borderRadius: '2px', display: 'inline-block' }}>
        {title}
      </Typography>
      <Stack spacing={0.45}>
        {items.map(([lbl, val]) => (
          <Stack key={lbl} direction="row" justifyContent="space-between" spacing={1} sx={{ borderBottom: '1px dashed #f1f5f9', pb: 0.35 }}>
            <Typography sx={{ fontSize: '10.5px', fontWeight: 600, color: '#64748b', flexShrink: 0 }}>{lbl}</Typography>
            <Typography sx={{ fontSize: '10.5px', fontWeight: val ? 700 : 400, color: val ? '#0f172a' : '#94a3b8', textAlign: 'right', wordBreak: 'break-word' }}>
              {val || '-'}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
DetailCard.propTypes = {
  title: PropTypes.string.isRequired, color: PropTypes.string.isRequired,
  soft: PropTypes.string.isRequired, bd: PropTypes.string.isRequired, items: PropTypes.array.isRequired,
};

function SmallInput({ label, value, onChange, type = 'text', accent = '#4f46e5', helperText = '' }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.3 }}>{label}</Typography>
      <TextField fullWidth size="small" type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)}
        helperText={helperText} FormHelperTextProps={{ sx: { fontSize: '9.8px', color: '#4f46e5', mx: 0, mt: 0.2 } }}
        sx={inputSx(accent)} />
    </Box>
  );
}
SmallInput.propTypes = {
  label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired,
  type: PropTypes.string, accent: PropTypes.string, helperText: PropTypes.string,
};

export default function DropoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [statusMode, setStatusMode] = useState('active');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [students, setStudents] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [stats, setStats] = useState({ dropoutActive: 0, dropoutInactive: 0 });
  const [loading, setLoading] = useState(false);

  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [notice, setNotice] = useState(null);

  // ReAdmit modal state
  const [readmitStudent, setReadmitStudent] = useState(null);
  const [readmitForm, setReadmitForm] = useState({ class: '', section: '', admissionSession: '', rollNumber: '' });
  const [readmitting, setReadmitting] = useState(false);

  // School Leaving Certificate modal state
  const [slcOpen, setSlcOpen] = useState(false);
  const [slcLoading, setSlcLoading] = useState(false);
  const [slcSaving, setSlcSaving] = useState(false);
  const [slcSchool, setSlcSchool] = useState(null);
  const [slcForm, setSlcForm] = useState({});

  const notify = useCallback((message, severity = 'success') => setNotice({ message, severity }), []);

  const loadStats = useCallback(async () => {
    try {
      const res = await axios.get('/api/students/stats');
      if (res.data?.data) setStats(res.data.data);
    } catch {
      // non-blocking
    }
  }, []);

  useEffect(() => {
    dispatch(fetchDropdownOptions());
    loadStats();
  }, [dispatch, loadStats]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const serverSort = sortBy === 'class' ? 'createdAt' : sortBy;
      const raw = {
        ...appliedFilters,
        statusMode,
        studentStatus: 'DROPOUT',
        sortBy: serverSort,
        sortOrder,
        page: 1,
        limit: 5000,
      };
      const params = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined));
      const res = await axios.get('/api/students/all', { params });
      setStudents(res.data?.data || []);
      setTotalCount(res.data?.pagination?.total || 0);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load dropout students', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, statusMode, sortBy, sortOrder, notify]);

  useEffect(() => {
    if (!hasSearched) return;
    loadStudents();
  }, [hasSearched, searchTrigger, loadStudents]);

  const displayStudents = useMemo(() => {
    if (sortBy !== 'class') return students;
    const dir = sortOrder === 'asc' ? 1 : -1;
    return [...students].sort((a, b) => (
      studentClassLabel(a).localeCompare(studentClassLabel(b), undefined, { numeric: true }) * dir
    ));
  }, [students, sortBy, sortOrder]);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    setExpandedIds(new Set());
    setAppliedFilters({ ...filters });
    setHasSearched(true);
    setSearchTrigger((n) => n + 1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setExpandedIds(new Set());
    setHasSearched(false);
    setStudents([]);
    setTotalCount(0);
  };

  const switchStatusMode = (nextMode) => {
    if (nextMode === statusMode) return;
    setStatusMode(nextMode);
    setExpandedIds(new Set());
    if (hasSearched) {
      setSearchTrigger((n) => n + 1);
    } else {
      setStudents([]);
      setTotalCount(0);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded = displayStudents.length > 0 && displayStudents.every((s) => expandedIds.has(s._id));
  const toggleExpandAll = () => {
    if (allExpanded) setExpandedIds(new Set());
    else setExpandedIds(new Set(displayStudents.map((s) => s._id)));
  };

  const handleExportExcel = () => {
    if (!displayStudents.length) return;
    exportStudentsExcel(displayStudents, DEFAULT_EXPORT_KEYS, `dropout_students_${statusMode}.xlsx`);
    notify(`Exported ${displayStudents.length} dropout student(s) to Excel`);
  };

  const handleCopyText = async (val, label) => {
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      notify(`Copied ${label}: ${val}`);
    } catch {
      // ignore
    }
  };

  /* ── ReAdmit Flow ── */
  const openReadmitModal = (student) => {
    setReadmitStudent(student);
    setReadmitForm({
      class: typeof student.class === 'object' ? (student.class?._id || '') : (student.class || ''),
      section: student.section || '',
      admissionSession: student.admissionSession || (dropdownOptions.sessions?.[0] || ''),
      rollNumber: student.rollNumber || '',
    });
  };

  const handleConfirmReadmit = async () => {
    if (!readmitStudent) return;
    setReadmitting(true);
    try {
      const res = await axios.post(`/api/students/${readmitStudent._id}/readmit`, readmitForm);
      notify(res.data?.message || `${studentFullName(readmitStudent)} re-admitted successfully.`);
      setReadmitStudent(null);
      loadStudents();
      loadStats();
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to re-admit student', 'error');
    } finally {
      setReadmitting(false);
    }
  };

  /* ── School Leaving Certificate Flow ── */
  const openSlcModal = async (student) => {
    setSlcOpen(true);
    setSlcLoading(true);
    setSlcForm({});
    try {
      const res = await axios.get(`/api/student-info/leaving-certificates/student-prefill/${student._id}`);
      if (res.data?.school) setSlcSchool(res.data.school);
      setSlcForm({ ...(res.data?.data || {}), updateStudentStatus: '' });
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to prepare School Leaving Certificate', 'error');
      setSlcOpen(false);
    } finally {
      setSlcLoading(false);
    }
  };

  const handleSaveAndPrintSlc = async (shouldPrint = true) => {
    if (!String(slcForm.certificateNo || '').trim()) {
      notify('Certificate / TC No is required.', 'warning');
      return;
    }
    setSlcSaving(true);
    try {
      const res = await axios.post('/api/student-info/leaving-certificates', slcForm);
      const saved = res.data?.data;
      notify(`Leaving Certificate ${saved?.certificateNo || slcForm.certificateNo} issued.`);
      setSlcOpen(false);
      if (shouldPrint && saved) {
        printLeavingCertificate(saved, slcSchool || dropdownOptions.school || {});
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to issue leaving certificate', 'error');
    } finally {
      setSlcSaving(false);
    }
  };

  const setSlc = (key) => (val) => setSlcForm((p) => ({ ...p, [key]: val }));

  const classOptions = useMemo(() => (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })), [dropdownOptions.classes]);
  const sectionOptions = useMemo(() => (dropdownOptions.sections || []).map((s) => s.name), [dropdownOptions.sections]);
  const sessionOptions = useMemo(() => dropdownOptions.sessions || [], [dropdownOptions.sessions]);
  const studentTypeOptions = useMemo(() => ['None', ...(dropdownOptions.studentTypes || [])], [dropdownOptions.studentTypes]);

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.0, px: 0.85,
    whiteSpace: 'nowrap', letterSpacing: 0.4, textTransform: 'uppercase',
    borderBottom: '2px solid #818cf8',
    borderRight: '1px solid rgba(255,255,255,0.09)',
    background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
    '&:last-of-type': { borderRight: 0 },
    '& .MuiTableSortLabel-root': { color: '#f8fafc !important', '&:hover': { color: '#fde047 !important' } },
    '& .MuiTableSortLabel-root.Mui-active': { color: '#fde047 !important' },
    '& .MuiTableSortLabel-icon': { color: 'rgba(255,255,255,0.75) !important', fontSize: 13 },
    '& .MuiTableSortLabel-root.Mui-active .MuiTableSortLabel-icon': { color: '#fde047 !important' },
  };
  const tdSx = {
    fontSize: FONT, py: 0.55, px: 0.85, borderColor: '#edf2f7',
    color: '#1e293b', verticalAlign: 'middle',
  };

  const COL_COUNT = 12;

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
                  DROPOUT STUDENT LIST
                </Typography>
                <Chip size="small" label={
                  hasSearched
                    ? (statusMode === 'active' ? `Dropout Active (${totalCount})` : `Dropout Inactive (${totalCount})`)
                    : `Dropout (${stats.dropoutActive || 0} Active · ${stats.dropoutInactive || 0} Inactive)`
                }
                  sx={{
                    height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px',
                    bgcolor: statusMode === 'active' ? '#fef3c7' : '#fee2e2',
                    color: statusMode === 'active' ? '#b45309' : '#b91c1c',
                  }} />
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Search dropout students, ReAdmit back to active classes, generate School Leaving Certificate PDF, or export Excel
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
            <Tooltip title="Refresh">
              <IconButton size="small" onClick={() => { loadStats(); if (hasSearched) loadStudents(); }}
                sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
              </IconButton>
            </Tooltip>
            <Button size="small" variant="contained" disableElevation disabled={!displayStudents.length}
              startIcon={<ExcelIcon sx={{ fontSize: 14 }} />} onClick={handleExportExcel}
              sx={{
                ...btnSx,
                ...(displayStudents.length
                  ? { background: 'linear-gradient(135deg, #059669, #10b981)', color: '#fff', boxShadow: '0 3px 10px rgba(5,150,105,0.25)' }
                  : { bgcolor: '#f1f5f9', color: '#94a3b8' }),
              }}>
              Export Excel
            </Button>
            <Button size="small" variant="contained" disableElevation
              onClick={() => switchStatusMode(statusMode === 'active' ? 'inactive' : 'active')}
              sx={{
                ...btnSx,
                background: statusMode === 'active' ? 'linear-gradient(135deg, #f97316, #ea580c)' : 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: statusMode === 'active' ? '0 3px 10px rgba(234,88,12,0.26)' : '0 3px 10px rgba(5,150,105,0.26)',
              }}>
              {statusMode === 'active' ? `INACTIVE (${stats.dropoutInactive || 0})` : `ACTIVE (${stats.dropoutActive || 0})`}
            </Button>
            <Button size="small" variant="contained" disableElevation startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => navigate('/school/students/admission')}
              sx={{
                ...btnSx,
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                boxShadow: '0 3px 10px rgba(79,70,229,0.26)',
              }}>
              ADD STUDENT
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ 8 DYNAMIC FILTERS + SEARCH ═══════════ */}
          <Box component="form" onSubmit={handleSearch} sx={{
            p: 1.35, mb: 1.4, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #f97316',
          }}>
            <Grid container spacing={1.05} alignItems="center">
              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Username" value={filters.username}
                  onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))} sx={inputSx('#6366f1')} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={classOptions} value={filters.class} placeholder="Class" accent="#0284c7"
                  onChange={(v) => setFilters((p) => ({ ...p, class: v }))} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={sectionOptions} value={filters.section} placeholder="Section" accent="#0d9488"
                  onChange={(v) => setFilters((p) => ({ ...p, section: v }))} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={studentTypeOptions} value={filters.studentType} placeholder="Student Type" accent="#d97706"
                  onChange={(v) => setFilters((p) => ({ ...p, studentType: v }))} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={['Male', 'Female', 'Other']} value={filters.gender} placeholder="Gender" accent="#db2777"
                  onChange={(v) => setFilters((p) => ({ ...p, gender: v }))} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Roll No." value={filters.rollNumber}
                  onChange={(e) => setFilters((p) => ({ ...p, rollNumber: e.target.value }))} sx={inputSx('#7c3aed')} />
              </Grid>

              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Admission No." value={filters.admissionNo}
                  onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))} sx={inputSx('#6366f1')} />
              </Grid>
              <Grid item xs={6} sm={5} md={3.5}>
                <TextField fullWidth size="small" placeholder="Search name, father, contact, biometric…" value={filters.search}
                  onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))} sx={inputSx('#0284c7')}
                  InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: '#64748b' }} /></InputAdornment> }} />
              </Grid>
              <Grid item xs={12} sm={3} md={2.5}>
                <Stack direction="row" spacing={0.7}>
                  <Button type="submit" fullWidth size="small" variant="contained" disableElevation startIcon={<SearchIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      ...btnSx, height: 33,
                      background: 'linear-gradient(135deg, #f97316, #ea580c)',
                      boxShadow: '0 3px 10px rgba(234,88,12,0.24)',
                      '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                    }}>
                    Search
                  </Button>
                  {hasSearched || Object.values(filters).some(Boolean) ? (
                    <Tooltip title="Reset filters & clear list">
                      <IconButton size="small" onClick={handleReset} sx={{ border: '1px solid #cbd5e1', borderRadius: R, bgcolor: '#fff' }}>
                        <ClearIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  ) : null}
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* ═══════════ DROPOUT STUDENT TABLE (NO PAGINATION) ═══════════ */}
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
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: 1120 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ ...thSx, width: 32, px: 0.35, textAlign: 'center' }}>
                      <Tooltip title={allExpanded ? 'Collapse all' : 'Expand all'}>
                        <IconButton size="small" onClick={toggleExpandAll} disabled={!displayStudents.length} sx={{ p: 0.2, color: '#e0e7ff' }}>
                          {allExpanded ? <CollapseIcon sx={{ fontSize: 14 }} /> : <ExpandIcon sx={{ fontSize: 14 }} />}
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={{ ...thSx, width: 42, textAlign: 'center' }}>S.no</TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'username'} direction={sortBy === 'username' ? sortOrder : 'asc'} onClick={() => handleSort('username')}>
                        Username
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'class'} direction={sortBy === 'class' ? sortOrder : 'asc'} onClick={() => handleSort('class')}>
                        Class
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>
                      <TableSortLabel active={sortBy === 'section'} direction={sortBy === 'section' ? sortOrder : 'asc'} onClick={() => handleSort('section')}>
                        Section
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>
                      <TableSortLabel active={sortBy === 'rollNumber'} direction={sortBy === 'rollNumber' ? sortOrder : 'asc'} onClick={() => handleSort('rollNumber')}>
                        Roll No
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'firstName'} direction={sortBy === 'firstName' ? sortOrder : 'asc'} onClick={() => handleSort('firstName')}>
                        Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>Father Name</TableCell>
                    <TableCell sx={thSx}>Contact No.</TableCell>
                    <TableCell sx={thSx}>Admission No.</TableCell>
                    <TableCell sx={thSx}>Biometric</TableCell>
                    <TableCell sx={{
                      ...thSx, textAlign: 'center', position: 'sticky', right: 0, zIndex: 4,
                      boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.28)',
                    }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {displayStudents.length ? displayStudents.map((s, idx) => {
                    const expanded = expandedIds.has(s._id);
                    const secTone = SECTION_PILL[s.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const name = studentFullName(s);
                    const uname = studentUsername(s);
                    const classLbl = studentClassLabel(s);
                    const contact = studentContact(s);
                    const waDigits = String(s.whatsappNumber || contact || '').replace(/\D/g, '');
                    const waHref = waDigits ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}` : '';
                    const rowBg = idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <Fragment key={s._id}>
                        <TableRow hover sx={{
                          bgcolor: rowBg,
                          transition: 'background .15s ease, box-shadow .15s ease',
                          '&:hover': {
                            bgcolor: '#eef2ff !important',
                            boxShadow: 'inset 3px 0 0 #4f46e5',
                            '& .sticky-action-cell': { bgcolor: '#eef2ff' },
                          },
                        }}>
                          <TableCell sx={{ ...tdSx, px: 0.35, textAlign: 'center' }}>
                            <IconButton size="small" onClick={() => toggleExpand(s._id)}
                              sx={{ p: 0.2, color: expanded ? '#ea580c' : '#94a3b8' }}>
                              {expanded ? <CollapseIcon sx={{ fontSize: 15 }} /> : <ExpandIcon sx={{ fontSize: 15 }} />}
                            </IconButton>
                          </TableCell>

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
                            {uname ? (
                              <Tooltip title="Click to copy username">
                                <Chip size="small" label={uname} onClick={() => handleCopyText(uname, 'Username')}
                                  icon={<CopyIcon sx={{ fontSize: '10.5px !important', color: '#6366f1 !important' }} />}
                                  sx={{ height: 21, fontSize: '10.5px', fontFamily: 'monospace', fontWeight: 700, bgcolor: '#f8fafc', border: '1px solid #dbe2ea', borderRadius: '4px', cursor: 'pointer' }} />
                              </Tooltip>
                            ) : <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            {classLbl ? (
                              <Chip size="small" label={classLbl} sx={{
                                height: 20, fontSize: '10.5px', fontWeight: 700, borderRadius: '4px',
                                bgcolor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe',
                              }} />
                            ) : <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                            {s.section ? (
                              <Chip size="small" label={s.section} sx={{
                                height: 20, minWidth: 24, fontSize: '10px', fontWeight: 800,
                                borderRadius: '4px', bgcolor: secTone.bg, color: secTone.fg,
                              }} />
                            ) : <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, textAlign: 'center', fontWeight: 700 }}>
                            {s.rollNumber || '0'}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            <Stack direction="row" spacing={0.55} alignItems="center">
                              {s.gender ? (
                                <Box sx={{
                                  width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                                  bgcolor: s.gender === 'Female' ? '#ec4899' : s.gender === 'Male' ? '#0284c7' : '#8b5cf6',
                                }} />
                              ) : null}
                              <Typography
                                onClick={() => navigate(`/school/students/admission/view/${s._id}`)}
                                sx={{
                                  fontSize: FONT, fontWeight: 800, color: '#1d4ed8', cursor: 'pointer',
                                  textTransform: 'uppercase', '&:hover': { textDecoration: 'underline', color: '#4338ca' },
                                }}
                              >
                                {name}
                              </Typography>
                            </Stack>
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', color: '#334155' }}>
                            {s.fatherName || <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            {contact ? (
                              <Stack direction="row" spacing={0.4} alignItems="center">
                                <Typography sx={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 600 }}>{contact}</Typography>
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

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            {s.admissionNo ? (
                              <Box component="span" sx={{
                                fontFamily: 'monospace', fontSize: '11px', fontWeight: 800,
                                px: 0.65, py: 0.2, borderRadius: '4px',
                                bgcolor: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0',
                              }}>
                                {s.admissionNo}
                              </Box>
                            ) : <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                            {s.biometricId || '0'}
                          </TableCell>

                          {/* Exact 4 Action Pills from Reference: ReAdmit | School leaving Certificate | Edit | View */}
                          <TableCell className="sticky-action-cell" sx={{
                            ...tdSx, whiteSpace: 'nowrap', textAlign: 'center',
                            position: 'sticky', right: 0, zIndex: 2, bgcolor: rowBg,
                            borderLeft: '1px solid #eef2f7',
                            boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.12)',
                          }}>
                            <Stack direction="row" spacing={0.45} justifyContent="center" alignItems="center">
                              <Button size="small" onClick={() => openReadmitModal(s)}
                                sx={actionPillSx('#15803d', '#f0fdf4', '#86efac', '#16a34a')}>
                                ReAdmit
                              </Button>
                              <Button size="small" onClick={() => openSlcModal(s)}
                                sx={actionPillSx('#1d4ed8', '#eff6ff', '#93c5fd', '#2563eb')}>
                                School leaving Certificate
                              </Button>
                              <Button size="small" onClick={() => navigate(`/school/students/admission/edit/${s._id}`)}
                                sx={actionPillSx('#4338ca', '#eef2ff', '#a5b4fc', '#4f46e5')}>
                                Edit
                              </Button>
                              <Button size="small" onClick={() => navigate(`/school/students/admission/view/${s._id}`)}
                                sx={actionPillSx('#0f766e', '#f0fdfa', '#5eead4', '#0d9488')}>
                                View
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>

                        {/* Expanded Inline Details */}
                        <TableRow>
                          <TableCell colSpan={COL_COUNT} sx={{ p: 0, borderBottom: expanded ? '1px solid #cbd5e1' : 0 }}>
                            <Collapse in={expanded} timeout="auto" unmountOnExit>
                              <Box sx={{
                                px: 2.2, py: 1.4,
                                background: 'linear-gradient(90deg, #eef2ff55 0%, #fff7ed55 50%, #f0fdfa55 100%)',
                                borderLeft: '3.5px solid #ea580c',
                              }}>
                                <Grid container spacing={1.2}>
                                  <Grid item xs={12} md={4}>
                                    <DetailCard title="Identity & Status" color="#4f46e5" soft="#eef2ff" bd="#c7d2fe" items={[
                                      ['Student Status', s.studentStatus || 'DROPOUT'],
                                      ['Folio No.', s.ledgerFolioNo],
                                      ['Registration No.', s.registrationNo],
                                      ['PEN / Apaar ID', [s.penNumber, s.apaarId].filter(Boolean).join(' · ')],
                                      ['Session', s.admissionSession],
                                    ]} />
                                  </Grid>
                                  <Grid item xs={12} md={4}>
                                    <DetailCard title="Personal & Family" color="#db2777" soft="#fdf2f8" bd="#fbcfe8" items={[
                                      ["Mother's Name", s.motherName],
                                      ['Whatsapp No.', s.whatsappNumber || s.mobileNumber],
                                      ['Date of Birth', fmtDateIso(s.dateOfBirth)],
                                      ['Date of Admission', fmtDateIso(s.admissionDate)],
                                      ['Religion / Category', [s.religion, s.category].filter(Boolean).join(' · ')],
                                    ]} />
                                  </Grid>
                                  <Grid item xs={12} md={4}>
                                    <DetailCard title="Address & Contact" color="#059669" soft="#ecfdf5" bd="#a7f3d0" items={[
                                      ['Current Address', [s.address, s.city, s.state, s.pincode].filter(Boolean).join(', ')],
                                      ['House / Blood Group', [s.house, s.bloodGroup].filter(Boolean).join(' · ')],
                                      ['Student Type', s.studentType],
                                      ['Email', s.email],
                                      ['Aadhar No.', s.aadharNumber],
                                    ]} />
                                  </Grid>
                                </Grid>
                              </Box>
                            </Collapse>
                          </TableCell>
                        </TableRow>
                      </Fragment>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={COL_COUNT} align="center" sx={{ py: 7.5, border: 0 }}>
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
                          {hasSearched ? 'No Dropout Students Found' : 'No Data'}
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8', mt: 0.35 }}>
                          {hasSearched
                            ? 'Try adjusting or clearing filters, then click Search again'
                            : 'Select filters (or leave blank) and click Search to load dropout students'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>

            {/* Compact Footer Summary Strip (No Pagination) */}
            {hasSearched && totalCount > 0 ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center"
                sx={{ px: 1.4, py: 0.75, bgcolor: '#fafbff', borderTop: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                  Tip: Use ReAdmit to restore student to Currently Studying, or click School leaving Certificate to issue &amp; print TC
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing all {displayStudents.length} dropout student{displayStudents.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

      {/* ═══════════ READMIT STUDENT MODAL ═══════════ */}
      <Dialog open={Boolean(readmitStudent)} onClose={() => setReadmitStudent(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.2, bgcolor: '#f0fdf4', color: '#15803d', borderBottom: '1px solid #bbf7d0' }}>
          Re-Admit Student
        </DialogTitle>
        <DialogContent sx={{ pt: 1.8 }}>
          <Typography sx={{ fontSize: FONT, color: '#334155', mb: 1.4 }}>
            Re-admit <b>{studentFullName(readmitStudent)}</b> ({readmitStudent?.admissionNo}) back to <b>CURRENTLY STUDYING</b>:
          </Typography>
          <Grid container spacing={1.2}>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.3 }}>Class</Typography>
              <FilterSelect options={classOptions} value={readmitForm.class} placeholder="Select Class" accent="#0284c7"
                onChange={(v) => setReadmitForm((p) => ({ ...p, class: v }))} />
            </Grid>
            <Grid item xs={6}>
              <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.3 }}>Section</Typography>
              <FilterSelect options={sectionOptions} value={readmitForm.section} placeholder="Section" accent="#0d9488"
                onChange={(v) => setReadmitForm((p) => ({ ...p, section: v }))} />
            </Grid>
            <Grid item xs={6}>
              <SmallInput label="Roll No" value={readmitForm.rollNumber} onChange={(v) => setReadmitForm((p) => ({ ...p, rollNumber: v }))} />
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.3 }}>Session</Typography>
              <FilterSelect options={sessionOptions} value={readmitForm.admissionSession} placeholder="Session" accent="#7c3aed"
                onChange={(v) => setReadmitForm((p) => ({ ...p, admissionSession: v }))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.2, borderTop: '1px solid #e2e8f0' }}>
          <Button size="small" onClick={() => setReadmitStudent(null)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={readmitting} onClick={handleConfirmReadmit}
            sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)' }}>
            {readmitting ? 'Re-Admitting…' : 'Confirm ReAdmit'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ═══════════ SCHOOL LEAVING CERTIFICATE MODAL ═══════════ */}
      <Dialog open={slcOpen} onClose={() => setSlcOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.2, bgcolor: '#fafbff', borderBottom: '1px solid #e2e8f0' }}>
          School Leaving / Transfer Certificate {slcForm.studentName ? `— ${slcForm.studentName}` : ''}
        </DialogTitle>
        <DialogContent sx={{ pt: 1.8 }}>
          {slcLoading ? (
            <Stack alignItems="center" py={5}><CircularProgress size={26} /></Stack>
          ) : (
            <>
              <Grid container spacing={1.1} sx={{ mb: 1.4 }}>
                <Grid item xs={6} sm={3}><SmallInput label="Sl. No." value={slcForm.slNo} onChange={setSlc('slNo')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="TC / Certificate No. *" value={slcForm.certificateNo} onChange={setSlc('certificateNo')} accent="#ea580c" /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="Apaar ID" value={slcForm.apaarId} onChange={setSlc('apaarId')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="UDISE No." value={slcForm.udiseNo} onChange={setSlc('udiseNo')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="School Code" value={slcForm.schoolCode} onChange={setSlc('schoolCode')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="Board Reg. No." value={slcForm.boardRegNo} onChange={setSlc('boardRegNo')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="Board Roll No." value={slcForm.boardRollNo} onChange={setSlc('boardRollNo')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="Session" value={slcForm.session} onChange={setSlc('session')} /></Grid>
              </Grid>
              <Divider sx={{ mb: 1.3 }} />
              <Grid container spacing={1.1}>
                <Grid item xs={12} sm={4}><SmallInput label="1. Name of Student" value={slcForm.studentName} onChange={setSlc('studentName')} /></Grid>
                <Grid item xs={12} sm={4}><SmallInput label="2. Mother's Name" value={slcForm.motherName} onChange={setSlc('motherName')} /></Grid>
                <Grid item xs={12} sm={4}><SmallInput label="3. Father's Name" value={slcForm.fatherName} onChange={setSlc('fatherName')} /></Grid>
                <Grid item xs={12} sm={4}>
                  <SmallInput label="4. Date of Birth" type="date" value={slcForm.dateOfBirth} onChange={setSlc('dateOfBirth')}
                    helperText={slcForm.dateOfBirth ? dateWithWords(slcForm.dateOfBirth) : ''} />
                </Grid>
                <Grid item xs={6} sm={4}><SmallInput label="13. Class Last Studied" value={slcForm.lastStudiedClass} onChange={setSlc('lastStudiedClass')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="15. Qualified for Promotion" value={slcForm.qualifiedForPromotion} onChange={setSlc('qualifiedForPromotion')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="16. Dues Paid Upto" value={slcForm.duesPaidUpto} onChange={setSlc('duesPaidUpto')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="19. Total Working Days" value={slcForm.totalWorkingDays} onChange={setSlc('totalWorkingDays')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="20. Total Present Days" value={slcForm.totalPresentDays} onChange={setSlc('totalPresentDays')} /></Grid>
                <Grid item xs={12}><SmallInput label="21. Subjects Studied" value={slcForm.subjectsStudied} onChange={setSlc('subjectsStudied')} /></Grid>
                <Grid item xs={12} sm={6}><SmallInput label="25. Reasons for Leaving" value={slcForm.reason} onChange={setSlc('reason')} accent="#ea580c" /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="26. Date of Application" type="date" value={slcForm.dateOfApplication} onChange={setSlc('dateOfApplication')} /></Grid>
                <Grid item xs={6} sm={3}><SmallInput label="27. Date of Issue *" type="date" value={slcForm.dateOfIssue} onChange={setSlc('dateOfIssue')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="Date of Leaving" type="date" value={slcForm.dateOfLeaving} onChange={setSlc('dateOfLeaving')} /></Grid>
                <Grid item xs={6} sm={4}><SmallInput label="24. General Conduct" value={slcForm.generalConduct} onChange={setSlc('generalConduct')} /></Grid>
                <Grid item xs={12} sm={4}><SmallInput label="28. Remarks" value={slcForm.remarks} onChange={setSlc('remarks')} /></Grid>
              </Grid>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.2, borderTop: '1px solid #e2e8f0' }}>
          <Button size="small" onClick={() => setSlcOpen(false)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="outlined" disabled={slcSaving || slcLoading} onClick={() => handleSaveAndPrintSlc(false)}
            sx={{ ...btnSx, color: '#4f46e5', borderColor: '#a5b4fc' }}>
            Save Certificate
          </Button>
          <Button size="small" variant="contained" disableElevation disabled={slcSaving || slcLoading}
            startIcon={<PrintIcon sx={{ fontSize: 14 }} />} onClick={() => handleSaveAndPrintSlc(true)}
            sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)' }}>
            Save &amp; Print PDF
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(notice)} autoHideDuration={3400} onClose={() => setNotice(null)}
        TransitionComponent={Slide} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={notice?.severity || 'success'} variant="filled" onClose={() => setNotice(null)}
          sx={{ fontSize: FONT, borderRadius: R }}>
          {notice?.message || ''}
        </Alert>
      </Snackbar>
    </Box>
  );
}
