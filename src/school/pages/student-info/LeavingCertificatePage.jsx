import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Box, Button, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, IconButton, InputAdornment, LinearProgress,
  Paper, Slide, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TableSortLabel, TextField, Tooltip, Typography,
} from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import {
  Add as AddIcon,
  CalendarMonth as CalendarIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  FileDownload as ExcelIcon,
  FilterAlt as ApplyIcon,
  InboxOutlined as EmptyIcon,
  KeyboardArrowDown,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  RestartAlt as ResetIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';
import { fetchAllMasterSettings } from '../../../state/masterConfigurationSlice';
import {
  dateWithWords, exportLeavingCertificatesExcel, fmtDateDash, fmtDateTime, printLeavingCertificate,
} from './leavingCertificatePrint';

/* ───────────── Design Tokens ───────────── */
const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)';
const FONT = '11.5px';
const filterStudentOptions = createFilterOptions({ limit: 20 });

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
  issueDateFrom: '',
  issueDateTo: '',
  session: '',
  classId: '',
  search: '',
};

const EMPTY_FORM = {
  student: '',
  slNo: '',
  certificateNo: '',
  apaarId: '',
  udiseNo: '',
  schoolCode: '',
  boardRegNo: '',
  boardRollNo: '',
  username: '',
  studentName: '',
  admissionNo: '',
  classId: '',
  className: '',
  section: '',
  session: '',
  motherName: '',
  fatherName: '',
  dateOfBirth: '',
  religion: '',
  nationality: 'INDIAN',
  category: '',
  belongsToReserved: 'No',
  gender: '',
  firstAdmissionDate: '',
  firstAdmissionClass: '',
  whetherFailed: 'No',
  lastStudiedClass: '',
  lastExamResult: '',
  qualifiedForPromotion: 'Yes',
  duesPaidUpto: '',
  feeConcessionAvailed: 'No',
  feeConcessionNature: '',
  totalWorkingDays: '',
  totalPresentDays: '',
  subjectsStudied: '',
  nccScoutDetail: 'NO',
  extraCurricular: '',
  generalConduct: 'Good',
  reason: 'TRANSFER TO OTHER SCHOOL',
  dateOfApplication: '',
  dateOfIssue: new Date().toISOString().slice(0, 10),
  dateOfLeaving: new Date().toISOString().slice(0, 10),
  remarks: '',
  updateStudentStatus: 'PASSOUT',
};

const toIsoInput = (v) => {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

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

function FieldInput({ label, value, onChange, type = 'text', accent = '#4f46e5', placeholder = '', multiline = false, rows = 1, helperText = '' }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.35 }}>{label}</Typography>
      <TextField
        fullWidth
        size="small"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        multiline={multiline}
        rows={multiline ? rows : undefined}
        onChange={(e) => onChange(e.target.value)}
        helperText={helperText}
        FormHelperTextProps={{ sx: { fontSize: '9.8px', color: '#4f46e5', mx: 0, mt: 0.25 } }}
        sx={inputSx(accent)}
      />
    </Box>
  );
}
FieldInput.propTypes = {
  label: PropTypes.string.isRequired, value: PropTypes.any, onChange: PropTypes.func.isRequired,
  type: PropTypes.string, accent: PropTypes.string, placeholder: PropTypes.string,
  multiline: PropTypes.bool, rows: PropTypes.number, helperText: PropTypes.string,
};

export default function LeavingCertificatePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});
  const allMasterSettings = useSelector((s) => s.masterConfiguration?.allSettings || {});

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [sortOrder, setSortOrder] = useState('desc');

  const [records, setRecords] = useState([]);
  const [schoolInfo, setSchoolInfo] = useState(null);
  const [certificateTemplate, setCertificateTemplate] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applyTrigger, setApplyTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  // Issue / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [studentList, setStudentList] = useState([]);
  const [selectedStudentObj, setSelectedStudentObj] = useState(null);
  const [prefilling, setPrefilling] = useState(false);
  const [saving, setSaving] = useState(false);
  const issueDateFromRef = useRef(null);
  const issueDateToRef = useRef(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, severity = 'success') => setNotice({ message, severity }), []);
  const openDatePicker = (inputRef) => {
    const input = inputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') input.showPicker();
    else {
      input.focus();
      input.click();
    }
  };

  useEffect(() => {
    dispatch(fetchDropdownOptions());
    dispatch(fetchAllMasterSettings());
  }, [dispatch]);

  useEffect(() => {
    const currentSession = String(dropdownOptions.currentSession || '').trim();
    if (!currentSession) return;
    setFilters((prev) => (prev.session ? prev : { ...prev, session: currentSession }));
    setAppliedFilters((prev) => (prev.session ? prev : { ...prev, session: currentSession }));
  }, [dropdownOptions.currentSession]);

  useEffect(() => {
    if (certificateTemplate) return;
    const templates = allMasterSettings?.modules?.["certificate-settings"] || [];
    const activeTemplates = templates.filter((template) => template.active !== false);
    const defaultTemplate = activeTemplates.find((template) => template.data?.isDefault) || activeTemplates[0];
    if (defaultTemplate) setCertificateTemplate({ name: defaultTemplate.name, ...defaultTemplate.data });
  }, [allMasterSettings, certificateTemplate]);

  // Compute dynamic short code for heading e.g. "School Leaving Certificate Report (WWPS)"
  const schoolShortCode = useMemo(() => {
    if (schoolInfo?.shortCode) return schoolInfo.shortCode;
    const seqPrefix = dropdownOptions.sequence?.schoolPrefix;
    if (seqPrefix) return seqPrefix;
    const sName = dropdownOptions.school?.name || '';
    const words = sName.trim().split(/\s+/).filter(Boolean);
    return words.length > 1 ? words.map((w) => w[0]).join('').toUpperCase().slice(0, 5) : (words[0]?.slice(0, 3).toUpperCase() || 'SCH');
  }, [schoolInfo, dropdownOptions]);

  const effectiveSchoolBranding = useMemo(() => (
    schoolInfo || {
      name: dropdownOptions.school?.name || '',
      shortCode: schoolShortCode,
      address: dropdownOptions.school?.address || '',
      schoolInfoAddress: dropdownOptions.school?.schoolInfoAddress ?? dropdownOptions.school?.address ?? '',
      email: dropdownOptions.school?.email || '',
      phone: dropdownOptions.school?.phone || '',
      logo: dropdownOptions.school?.logo || '',
    }
  ), [schoolInfo, dropdownOptions.school, schoolShortCode]);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const raw = { ...appliedFilters, sortOrder };
      const params = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined));
      const res = await axios.get('/api/student-info/leaving-certificates', { params });
      setRecords(res.data?.data || []);
      if (res.data?.school) setSchoolInfo(res.data.school);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load leaving certificate report', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sortOrder, notify]);

  useEffect(() => {
    if (!hasApplied) return;
    loadReport();
  }, [hasApplied, applyTrigger, loadReport]);

  const handleApply = (e) => {
    e?.preventDefault?.();
    setAppliedFilters({ ...filters });
    setHasApplied(true);
    setApplyTrigger((n) => n + 1);
  };

  const handleReset = () => {
    const resetFilters = { ...INITIAL_FILTERS, session: dropdownOptions.currentSession || '' };
    setFilters(resetFilters);
    setAppliedFilters(resetFilters);
    setHasApplied(false);
    setRecords([]);
  };

  const handleToggleSortDate = () => {
    setSortOrder((o) => (o === 'desc' ? 'asc' : 'desc'));
    if (hasApplied) setApplyTrigger((n) => n + 1);
  };

  const handleExportExcel = () => {
    if (!records.length) return;
    exportLeavingCertificatesExcel(records, `leaving_certificate_report_${schoolShortCode}.xlsx`);
    notify(`Exported ${records.length} certificate record(s) to Excel`);
  };

  const loadStudentsForPicker = useCallback(async () => {
    if (studentList.length) return;
    try {
      const res = await axios.get('/api/students/all', { params: { page: 1, limit: 1000, sortBy: 'firstName', sortOrder: 'asc' } });
      setStudentList(res.data?.data || []);
    } catch {
      // ignore
    }
  }, [studentList.length]);

  const openIssueModal = () => {
    setEditingId('');
    setSelectedStudentObj(null);
    setForm({ ...EMPTY_FORM, dateOfIssue: new Date().toISOString().slice(0, 10), dateOfLeaving: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
    loadStudentsForPicker();
  };

  const openEditModal = (rec) => {
    setEditingId(rec._id);
    setSelectedStudentObj(null);
    setForm({
      ...EMPTY_FORM,
      ...rec,
      dateOfBirth: toIsoInput(rec.dateOfBirth),
      firstAdmissionDate: toIsoInput(rec.firstAdmissionDate),
      dateOfApplication: toIsoInput(rec.dateOfApplication),
      dateOfIssue: toIsoInput(rec.dateOfIssue),
      dateOfLeaving: toIsoInput(rec.dateOfLeaving),
      updateStudentStatus: '',
    });
    setModalOpen(true);
  };

  const handleSelectStudentForIssue = async (studentObj) => {
    setSelectedStudentObj(studentObj);
    if (!studentObj?._id) return;
    setPrefilling(true);
    try {
      const res = await axios.get(`/api/student-info/leaving-certificates/student-prefill/${studentObj._id}`);
      if (res.data?.school) setSchoolInfo(res.data.school);
      setCertificateTemplate(res.data?.certificateTemplate || null);
      if (res.data?.data) {
        setForm((prev) => ({ ...prev, ...res.data.data, updateStudentStatus: prev.updateStudentStatus || 'PASSOUT' }));
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load student details', 'error');
    } finally {
      setPrefilling(false);
    }
  };

  const handleSaveCertificate = async (andPrint = false) => {
    if (!editingId && !form.student) {
      notify('Please select a student first.', 'warning');
      return;
    }
    if (!String(form.certificateNo || '').trim()) {
      notify('Certificate No / TC No is required.', 'warning');
      return;
    }
    setSaving(true);
    try {
      let savedRecord = null;
      if (editingId) {
        const res = await axios.put(`/api/student-info/leaving-certificates/${editingId}`, form);
        savedRecord = res.data?.data;
        notify('Leaving certificate updated.');
      } else {
        const res = await axios.post('/api/student-info/leaving-certificates', form);
        savedRecord = res.data?.data;
        notify('Leaving certificate issued successfully.');
      }
      setModalOpen(false);
      setHasApplied(true);
      setApplyTrigger((n) => n + 1);
      if (andPrint && savedRecord) {
        printLeavingCertificate(savedRecord, effectiveSchoolBranding, certificateTemplate);
      }
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to save leaving certificate', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`/api/student-info/leaving-certificates/${deleteTarget._id}`);
      notify(`Certificate ${deleteTarget.certificateNo} deleted.`);
      setDeleteTarget(null);
      loadReport();
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to delete certificate', 'error');
    }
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

  const classOptions = useMemo(() => (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })), [dropdownOptions.classes]);
  const sessionOptions = useMemo(() => dropdownOptions.sessions || [], [dropdownOptions.sessions]);

  const setF = (key) => (val) => setForm((p) => ({ ...p, [key]: val }));

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.0, px: 0.85,
    whiteSpace: 'nowrap', letterSpacing: 0.35, textTransform: 'uppercase',
    borderBottom: '2px solid #818cf8',
    borderRight: '1px solid rgba(255,255,255,0.09)',
    background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
    '&:last-of-type': { borderRight: 0 },
    '& .MuiTableSortLabel-root': { color: '#f8fafc !important', '&:hover': { color: '#fde047 !important' } },
    '& .MuiTableSortLabel-root.Mui-active': { color: '#fde047 !important' },
    '& .MuiTableSortLabel-icon': { color: '#fde047 !important', fontSize: 13 },
  };
  const tdSx = {
    fontSize: FONT, py: 0.55, px: 0.85, borderColor: '#edf2f7',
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
                  fontSize: '14px', fontWeight: 800, letterSpacing: 0.3,
                  background: 'linear-gradient(90deg, #ea580c, #db2777, #4f46e5)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  School Leaving Certificate Report ({schoolShortCode})
                </Typography>
                {hasApplied ? (
                  <Chip size="small" label={`${records.length} Certificate${records.length === 1 ? '' : 's'}`}
                    sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }} />
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Filter issued School Leaving / Transfer Certificates, export Excel report, or issue &amp; print official 28-point SLC/TC PDFs
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center">
            {hasApplied ? (
              <Tooltip title="Refresh report">
                <IconButton size="small" onClick={loadReport}
                  sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                  <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
                </IconButton>
              </Tooltip>
            ) : null}
            <Button size="small" variant="contained" disableElevation startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={openIssueModal}
              sx={{
                ...btnSx,
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                boxShadow: '0 3px 10px rgba(79,70,229,0.26)',
              }}>
              Issue Leaving Certificate
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ FILTER BAR (EXACT REFERENCE LAYOUT) ═══════════ */}
          <Box component="form" onSubmit={handleApply} sx={{
            p: 1.35, mb: 1.25, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #f97316',
          }}>
            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1} alignItems={{ lg: 'center' }} flexWrap="wrap" useFlexGap>
              {/* Date Range Group */}
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{
                px: 0.8, py: 0.25, borderRadius: R, bgcolor: '#fff', border: '1px solid #dbe2ea',
                minHeight: 33, flexShrink: 0,
              }}>
                <CalendarIcon sx={{ fontSize: 14, color: '#6366f1' }} />
                <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 136, minHeight: 30 }}>
                  <Typography component="button" type="button" onClick={() => openDatePicker(issueDateFromRef)}
                    sx={{ p: 0, border: 0, bgcolor: 'transparent', textAlign: 'left', fontSize: '10px', lineHeight: 1.2, color: '#475569', fontWeight: 700, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    Start Date
                  </Typography>
                  <TextField
                    id="issueDateFrom"
                    inputRef={issueDateFromRef}
                    size="small"
                    type="date"
                    value={filters.issueDateFrom}
                    onChange={(e) => setFilters((p) => ({ ...p, issueDateFrom: e.target.value }))}
                    inputProps={{ 'aria-label': 'Start Date', tabIndex: -1 }}
                    sx={{
                      position: 'absolute', inset: 0, width: '100%', height: '100%',
                      opacity: 0, pointerEvents: 'none', overflow: 'hidden',
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700 }}>–</Typography>
                <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 136, minHeight: 30 }}>
                  <Typography component="button" type="button" onClick={() => openDatePicker(issueDateToRef)}
                    sx={{ p: 0, border: 0, bgcolor: 'transparent', textAlign: 'left', fontSize: '10px', lineHeight: 1.2, color: '#475569', fontWeight: 700, whiteSpace: 'nowrap', cursor: 'pointer' }}>
                    End Date
                  </Typography>
                  <TextField
                    id="issueDateTo"
                    inputRef={issueDateToRef}
                    size="small"
                    type="date"
                    value={filters.issueDateTo}
                    onChange={(e) => setFilters((p) => ({ ...p, issueDateTo: e.target.value }))}
                    inputProps={{ 'aria-label': 'End Date', tabIndex: -1 }}
                    sx={{
                      position: 'absolute', inset: 0, width: '100%', height: '100%',
                      opacity: 0, pointerEvents: 'none', overflow: 'hidden',
                    }}
                  />
                </Box>
              </Stack>

              <Box sx={{ width: { xs: '100%', sm: 165 } }}>
                <CompactSelect options={sessionOptions} value={filters.session} placeholder="Session" accent="#7c3aed"
                  onChange={(v) => setFilters((p) => ({ ...p, session: v }))} />
              </Box>

              <Box sx={{ width: { xs: '100%', sm: 165 } }}>
                <CompactSelect options={classOptions} value={filters.classId} placeholder="Class" accent="#0284c7"
                  onChange={(v) => setFilters((p) => ({ ...p, classId: v }))} />
              </Box>

              <Box sx={{ flex: 1, minWidth: 210 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search username / name / cert no"
                  value={filters.search}
                  onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                  sx={inputSx('#0d9488')}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <SearchIcon sx={{ fontSize: 15, color: '#94a3b8' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Stack direction="row" spacing={0.75} alignItems="center">
                <Button type="submit" size="small" variant="contained" disableElevation startIcon={<ApplyIcon sx={{ fontSize: 14 }} />}
                  sx={{
                    ...btnSx, height: 33, px: 1.8,
                    background: 'linear-gradient(135deg, #f97316, #ea580c)',
                    boxShadow: '0 3px 10px rgba(234,88,12,0.25)',
                    '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                  }}>
                  Apply
                </Button>
                <Button size="small" variant="outlined" startIcon={<ResetIcon sx={{ fontSize: 14 }} />}
                  onClick={handleReset}
                  sx={{ ...btnSx, height: 33, color: '#475569', borderColor: '#cbd5e1', bgcolor: '#fff', '&:hover': { bgcolor: '#f8fafc' } }}>
                  Reset
                </Button>
              </Stack>
            </Stack>
          </Box>

          {/* ═══════════ RIGHT-ALIGNED EXPORT TO EXCEL BAR ═══════════ */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.0 }}>
            <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
              {hasApplied
                ? `Showing ${records.length} issued certificate${records.length === 1 ? '' : 's'}`
                : 'Select filters (or leave blank) and click Apply to load Leaving Certificate Report'}
            </Typography>
            <Button
              size="small"
              variant="contained"
              disableElevation
              disabled={!records.length}
              startIcon={<ExcelIcon sx={{ fontSize: 14 }} />}
              onClick={handleExportExcel}
              sx={{
                ...btnSx,
                ...(records.length
                  ? { background: 'linear-gradient(135deg, #059669, #10b981)', color: '#fff', boxShadow: '0 3px 10px rgba(5,150,105,0.24)' }
                  : { bgcolor: '#f1f5f9', color: '#94a3b8' }),
              }}
            >
              Export to Excel
            </Button>
          </Stack>

          {/* ═══════════ 13-COLUMN REPORT TABLE (NO PAGINATION) ═══════════ */}
          <Box sx={{
            borderRadius: R, border: '1px solid #dbe2ea', overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(15,23,42,0.05)', bgcolor: '#fff',
          }}>
            <Box sx={{
              overflow: 'auto', maxHeight: '62vh', position: 'relative',
              '&::-webkit-scrollbar': { width: 7, height: 7 },
              '&::-webkit-scrollbar-track': { bgcolor: '#f1f5f9' },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: 4, '&:hover': { bgcolor: '#6366f1' } },
            }}>
              {loading ? <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 6, height: 3 }} /> : null}
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: 1120 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={thSx}>Certificate No</TableCell>
                    <TableCell sx={thSx}>Username</TableCell>
                    <TableCell sx={thSx}>Name</TableCell>
                    <TableCell sx={thSx}>Admission No</TableCell>
                    <TableCell sx={thSx}>Class</TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>Section</TableCell>
                    <TableCell sx={thSx}>Session</TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active direction={sortOrder} onClick={handleToggleSortDate}>
                        Date of Issue
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>Date of Leaving</TableCell>
                    <TableCell sx={thSx}>Reason</TableCell>
                    <TableCell sx={thSx}>Issued By</TableCell>
                    <TableCell sx={thSx}>Record Created</TableCell>
                    <TableCell sx={{
                      ...thSx, textAlign: 'center', position: 'sticky', right: 0, zIndex: 4,
                      boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.28)',
                    }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {records.length ? records.map((rec, idx) => {
                    const secTone = SECTION_PILL[rec.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const rowBg = idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <TableRow key={rec._id} hover sx={{
                        bgcolor: rowBg,
                        transition: 'background .15s ease, box-shadow .15s ease',
                        '&:hover': {
                          bgcolor: '#eef2ff !important',
                          boxShadow: 'inset 3px 0 0 #4f46e5',
                          '& .sticky-action-cell': { bgcolor: '#eef2ff' },
                        },
                      }}>
                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          <Chip size="small" label={rec.certificateNo}
                            sx={{ height: 21, fontSize: '10.5px', fontFamily: 'monospace', fontWeight: 800, borderRadius: '4px', bgcolor: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa' }} />
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {rec.username ? (
                            <Tooltip title="Click to copy username">
                              <Chip size="small" label={rec.username} onClick={() => handleCopy(rec.username, 'Username')}
                                icon={<CopyIcon sx={{ fontSize: '10px !important', color: '#6366f1 !important' }} />}
                                sx={{ height: 20, fontSize: '10.5px', fontFamily: 'monospace', fontWeight: 700, bgcolor: '#f8fafc', border: '1px solid #dbe2ea', borderRadius: '4px', cursor: 'pointer' }} />
                            </Tooltip>
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          <Typography
                            onClick={() => rec.student && navigate(`/school/students/admission/view/${rec.student}`)}
                            sx={{
                              fontSize: FONT, fontWeight: 800, color: '#1d4ed8', cursor: rec.student ? 'pointer' : 'default',
                              textTransform: 'uppercase', '&:hover': rec.student ? { textDecoration: 'underline', color: '#4338ca' } : {},
                            }}
                          >
                            {rec.studentName}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ ...tdSx, fontFamily: 'monospace', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {rec.admissionNo || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {rec.className ? (
                            <Chip size="small" label={rec.className} sx={{
                              height: 20, fontSize: '10.5px', fontWeight: 700, borderRadius: '4px',
                              bgcolor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe',
                            }} />
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                          {rec.section ? (
                            <Chip size="small" label={rec.section} sx={{
                              height: 20, minWidth: 24, fontSize: '10px', fontWeight: 800,
                              borderRadius: '4px', bgcolor: secTone.bg, color: secTone.fg,
                            }} />
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          {rec.session ? (
                            <Chip size="small" label={rec.session} sx={{
                              height: 20, fontSize: '10px', fontWeight: 700, borderRadius: '4px',
                              bgcolor: '#f5f3ff', color: '#6d28d9', border: '1px solid #ddd6fe',
                            }} />
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', fontWeight: 700, color: '#047857' }}>
                          {fmtDateDash(rec.dateOfIssue) || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', color: '#475569' }}>
                          {fmtDateDash(rec.dateOfLeaving) || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, maxWidth: 185 }}>
                          <Tooltip title={rec.reason || ''} disableHoverListener={!rec.reason}>
                            <Typography sx={{ fontSize: '11px', color: '#334155' }} noWrap>{rec.reason || <MutedDash />}</Typography>
                          </Tooltip>
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', fontWeight: 600, color: '#475569' }}>
                          {rec.issuedBy || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', fontSize: '10.5px', color: '#64748b', fontFamily: 'monospace' }}>
                          {fmtDateTime(rec.createdAt) || <MutedDash />}
                        </TableCell>

                        <TableCell className="sticky-action-cell" sx={{
                          ...tdSx, whiteSpace: 'nowrap', textAlign: 'center',
                          position: 'sticky', right: 0, zIndex: 2, bgcolor: rowBg,
                          borderLeft: '1px solid #eef2f7',
                          boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.12)',
                        }}>
                          <Stack direction="row" spacing={0.4} justifyContent="center">
                            <Tooltip title="Print School Leaving / Transfer Certificate">
                              <IconButton size="small" onClick={() => printLeavingCertificate(rec, effectiveSchoolBranding, certificateTemplate)}
                                sx={{ color: '#7c3aed', bgcolor: '#f5f3ff', border: '1px solid #ede9fe', borderRadius: R, p: 0.45, '&:hover': { bgcolor: '#7c3aed', color: '#fff' } }}>
                                <PrintIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit Certificate">
                              <IconButton size="small" onClick={() => openEditModal(rec)}
                                sx={{ color: '#2563eb', bgcolor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: R, p: 0.45, '&:hover': { bgcolor: '#2563eb', color: '#fff' } }}>
                                <EditIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Record">
                              <IconButton size="small" onClick={() => setDeleteTarget(rec)}
                                sx={{ color: '#e11d48', bgcolor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: R, p: 0.45, '&:hover': { bgcolor: '#e11d48', color: '#fff' } }}>
                                <DeleteIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={13} align="center" sx={{ py: 7.5, border: 0 }}>
                        <EmptyIcon sx={{ fontSize: 42, color: '#cbd5e1', mb: 0.5 }} />
                        <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>No Data</Typography>
                        <Typography sx={{ fontSize: '10.8px', color: '#94a3b8', mt: 0.3 }}>
                          {hasApplied
                            ? 'No leaving certificates matched the selected filters. Click "Issue Leaving Certificate" to generate one.'
                            : 'Click Apply to load issued leaving certificates, or click "Issue Leaving Certificate" to create a new TC.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* ═══════════ ISSUE / EDIT 28-POINT LEAVING CERTIFICATE MODAL ═══════════ */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.2, bgcolor: '#fafbff', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{editingId ? `Edit Leaving Certificate (${form.certificateNo})` : 'Issue School Leaving / Transfer Certificate'}</span>
          {prefilling ? <CircularProgress size={16} /> : null}
        </DialogTitle>

        <DialogContent sx={{ pt: 1.8 }}>
          {!editingId ? (
            <Box sx={{ p: 1.2, mb: 1.6, borderRadius: R, bgcolor: '#eef2ff', border: '1px solid #c7d2fe' }}>
              <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#3730a3', mb: 0.5 }}>
                Select Student (Auto-fills all 28 official SLC/TC details dynamically from DB)
              </Typography>
              <Autocomplete
                size="small"
                options={studentList}
                filterOptions={filterStudentOptions}
                value={selectedStudentObj}
                onChange={(_, val) => handleSelectStudentForIssue(val)}
                getOptionLabel={(s) => `${`${s.firstName || ''} ${s.lastName || ''}`.trim()} (${s.admissionNo || '-'} · ${s.class?.class_text || ''} ${s.section || ''})`}
                isOptionEqualToValue={(a, b) => a?._id === b?._id}
                renderInput={(params) => <TextField {...params} placeholder="Search student by name or admission no…" sx={inputSx('#4f46e5')} />}
              />
            </Box>
          ) : null}

          {/* Header & IDs */}
          <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', mb: 0.8 }}>
            Certificate Header &amp; Registration Numbers
          </Typography>
          <Grid container spacing={1.1} sx={{ mb: 1.6 }}>
            <Grid item xs={6} sm={3}><FieldInput label="Sl. No." value={form.slNo} onChange={setF('slNo')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="TC / Certificate No. *" value={form.certificateNo} onChange={setF('certificateNo')} accent="#ea580c" /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="Apaar ID" value={form.apaarId} onChange={setF('apaarId')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="Session" value={form.session} onChange={setF('session')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="UDISE No." value={form.udiseNo} onChange={setF('udiseNo')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="School Code" value={form.schoolCode} onChange={setF('schoolCode')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="Board Reg. No." value={form.boardRegNo} onChange={setF('boardRegNo')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="Board Roll No." value={form.boardRollNo} onChange={setF('boardRollNo')} /></Grid>
          </Grid>

          <Divider sx={{ mb: 1.4 }} />

          {/* Points 1–11 */}
          <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#db2777', textTransform: 'uppercase', mb: 0.8 }}>
            Student &amp; Admission Register Details (Points 1 – 11)
          </Typography>
          <Grid container spacing={1.1} sx={{ mb: 1.6 }}>
            <Grid item xs={12} sm={4}><FieldInput label="1. Name of Student" value={form.studentName} onChange={setF('studentName')} accent="#db2777" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="2. Mother's Name" value={form.motherName} onChange={setF('motherName')} accent="#db2777" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="3. Father's / Guardian's Name" value={form.fatherName} onChange={setF('fatherName')} accent="#db2777" /></Grid>
            <Grid item xs={12} sm={4}>
              <FieldInput label="4. Date of Birth" type="date" value={form.dateOfBirth} onChange={setF('dateOfBirth')} accent="#db2777"
                helperText={form.dateOfBirth ? dateWithWords(form.dateOfBirth) : ''} />
            </Grid>
            <Grid item xs={6} sm={2.5}><FieldInput label="5. Religion" value={form.religion} onChange={setF('religion')} /></Grid>
            <Grid item xs={6} sm={2.5}><FieldInput label="6. Nationality" value={form.nationality} onChange={setF('nationality')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="7. Category" value={form.category} onChange={setF('category')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="8. SC/ST/OBC/EBC (Yes/No)" value={form.belongsToReserved} onChange={setF('belongsToReserved')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="9. Gender" value={form.gender} onChange={setF('gender')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="10. First Admission Date" type="date" value={form.firstAdmissionDate} onChange={setF('firstAdmissionDate')} /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="11. First Admission Class" value={form.firstAdmissionClass} onChange={setF('firstAdmissionClass')} /></Grid>
          </Grid>

          <Divider sx={{ mb: 1.4 }} />

          {/* Points 12–28 */}
          <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#059669', textTransform: 'uppercase', mb: 0.8 }}>
            Academic, Attendance &amp; Leaving Details (Points 12 – 28)
          </Typography>
          <Grid container spacing={1.1}>
            <Grid item xs={6} sm={4}><FieldInput label="12. Whether Failed (once/twice)" value={form.whetherFailed} onChange={setF('whetherFailed')} accent="#059669" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="13. Class Last Studied" value={form.lastStudiedClass} onChange={setF('lastStudiedClass')} accent="#059669" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="14. Board / Annual Exam Last Taken" value={form.lastExamResult} onChange={setF('lastExamResult')} accent="#059669" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="15. Qualified for Promotion (to class)" value={form.qualifiedForPromotion} onChange={setF('qualifiedForPromotion')} accent="#059669" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="16. Dues Paid Upto (Month)" value={form.duesPaidUpto} onChange={setF('duesPaidUpto')} accent="#059669" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="17. Fee Concession Availed" value={form.feeConcessionAvailed} onChange={setF('feeConcessionAvailed')} accent="#059669" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="18. Nature of Concession" value={form.feeConcessionNature} onChange={setF('feeConcessionNature')} accent="#059669" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="19. Total Working Days" value={form.totalWorkingDays} onChange={setF('totalWorkingDays')} accent="#059669" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="20. Total Present Days" value={form.totalPresentDays} onChange={setF('totalPresentDays')} accent="#059669" /></Grid>
            <Grid item xs={12}><FieldInput label="21. Subjects Studied" value={form.subjectsStudied} onChange={setF('subjectsStudied')} accent="#059669" /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="22. NCC / Boy Scout / Girl Scout" value={form.nccScoutDetail} onChange={setF('nccScoutDetail')} /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="23. Extra Curricular Activities" value={form.extraCurricular} onChange={setF('extraCurricular')} /></Grid>
            <Grid item xs={12} sm={4}><FieldInput label="24. General Conduct / Character" value={form.generalConduct} onChange={setF('generalConduct')} /></Grid>
            <Grid item xs={12} sm={6}><FieldInput label="25. Reasons for Leaving School" value={form.reason} onChange={setF('reason')} accent="#ea580c" /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="26. Date of Application" type="date" value={form.dateOfApplication} onChange={setF('dateOfApplication')} accent="#0284c7" /></Grid>
            <Grid item xs={6} sm={3}><FieldInput label="27. Date of Issue *" type="date" value={form.dateOfIssue} onChange={setF('dateOfIssue')} accent="#0284c7" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="Date of Leaving" type="date" value={form.dateOfLeaving} onChange={setF('dateOfLeaving')} accent="#0284c7" /></Grid>
            <Grid item xs={6} sm={4}><FieldInput label="28. Any Other Remarks" value={form.remarks} onChange={setF('remarks')} /></Grid>
            {!editingId ? (
              <Grid item xs={12} sm={4}>
                <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#475569', mb: 0.35 }}>Update Student Lifecycle Status</Typography>
                <CompactSelect
                  options={[{ value: 'PASSOUT', label: 'Mark as PASSOUT' }, { value: 'DROPOUT', label: 'Mark as DROPOUT' }, { value: '', label: 'Keep Current Status' }]}
                  value={form.updateStudentStatus}
                  onChange={setF('updateStudentStatus')}
                  placeholder="Student Status"
                  accent="#ea580c"
                />
              </Grid>
            ) : null}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 2, py: 1.25, borderTop: '1px solid #e2e8f0', bgcolor: '#fafbff' }}>
          <Button size="small" onClick={() => setModalOpen(false)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="outlined" disabled={saving} onClick={() => handleSaveCertificate(false)}
            sx={{ ...btnSx, color: '#4f46e5', borderColor: '#a5b4fc', bgcolor: '#fff' }}>
            {editingId ? 'Update Certificate' : 'Save Certificate'}
          </Button>
          <Button size="small" variant="contained" disableElevation disabled={saving}
            startIcon={saving ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <PrintIcon sx={{ fontSize: 14 }} />}
            onClick={() => handleSaveCertificate(true)}
            sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 3px 10px rgba(5,150,105,0.28)' }}>
            Save &amp; Print PDF
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, color: '#be123c' }}>Delete Leaving Certificate</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: '#334155' }}>
            Are you sure you want to delete certificate <b>{deleteTarget?.certificateNo}</b> for <b>{deleteTarget?.studentName}</b>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setDeleteTarget(null)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleConfirmDelete}
            sx={{ ...btnSx, bgcolor: '#e11d48', '&:hover': { bgcolor: '#be123c' } }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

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
