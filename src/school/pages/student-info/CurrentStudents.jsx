import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Avatar, Box, Button, Checkbox, Chip, CircularProgress, Collapse,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, Grid,
  IconButton, InputAdornment, LinearProgress, Paper, Slide, Snackbar, Stack, Table,
  TableBody, TableCell, TableHead, TableRow, TableSortLabel, TextField,
  Tooltip, Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  AddBoxOutlined as ExpandIcon,
  Badge as ProfileIcon,
  Block as DisableIcon,
  CheckCircle as ActiveIcon,
  Close as ClearIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  FileDownload as ExcelIcon,
  FilterAlt as FilterIcon,
  Groups as GroupsIcon,
  InboxOutlined as EmptyIcon,
  IndeterminateCheckBoxOutlined as CollapseIcon,
  KeyboardArrowDown,
  PersonOff as InactiveIcon,
  PhotoCamera as CameraIcon,
  Print as PrintIcon,
  Refresh as RefreshIcon,
  School as RteIcon,
  Search as SearchIcon,
  SelectAll as SelectAllIcon,
  Tune as CustomExcelIcon,
  ViewColumn as ColumnsIcon,
  Visibility as ViewIcon,
  Wc as GenderIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';
import {
  ALL_EXCEL_COLUMNS, DEFAULT_EXPORT_KEYS, exportStudentsExcel, fmtDateDash, fmtDateIso,
  printStudentList, printStudentProfiles, studentClassLabel, studentContact, studentFullName,
  studentUsername,
} from './currentStudentsExport';

/* ───────────── Design Tokens ───────────── */
const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)';
const FONT = '11.5px';

const inputSx = (accent = '#4f46e5') => ({
  '& .MuiInputBase-root': { fontSize: FONT, borderRadius: R, bgcolor: '#fff', minHeight: 33, transition: 'all .18s ease' },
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

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #6366f1, #4f46e5)',
  'linear-gradient(135deg, #0ea5e9, #0284c7)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #a855f7, #7c3aed)',
  'linear-gradient(135deg, #f43f5e, #e11d48)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
];

const avatarBg = (name) => {
  const ch = String(name || 'S').trim().toUpperCase().charCodeAt(0) || 0;
  return AVATAR_GRADIENTS[ch % AVATAR_GRADIENTS.length];
};

const TYPE_PILL = (type) => {
  const t = String(type || '').trim().toLowerCase();
  if (t === 'rte') return { bg: '#dcfce7', fg: '#15803d', bd: '#86efac', dot: '#16a34a' };
  if (t.includes('staff')) return { bg: '#e0f2fe', fg: '#0369a1', bd: '#7dd3fc', dot: '#0284c7' };
  if (t === 'general') return { bg: '#eef2ff', fg: '#4338ca', bd: '#c7d2fe', dot: '#4f46e5' };
  if (!t || t === 'none') return { bg: '#f8fafc', fg: '#64748b', bd: '#e2e8f0', dot: '#94a3b8' };
  return { bg: '#fff7ed', fg: '#c2410c', bd: '#fed7aa', dot: '#ea580c' };
};

const MutedDash = () => (
  <Typography component="span" sx={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 500 }}>—</Typography>
);

const EXTRA_TOGGLES = [
  { key: 'dob', label: 'Date of Birth', color: '#db2777' },
  { key: 'doa', label: 'Date of Admission', color: '#0284c7' },
  { key: 'address', label: 'Address', color: '#059669' },
  { key: 'biometric', label: 'Biometric', color: '#6366f1' },
  { key: 'pen', label: 'PEN Number', color: '#d97706' },
  { key: 'apaar', label: 'Apaar No', color: '#7c3aed' },
];

const EXCEL_PRESETS = {
  Standard: DEFAULT_EXPORT_KEYS,
  'Contact Sheet': ['username', 'admissionNo', 'name', 'class', 'section', 'rollNumber', 'fatherName', 'motherName', 'contact', 'whatsappNumber', 'email', 'address'],
  'Govt IDs': ['username', 'admissionNo', 'name', 'class', 'section', 'dateOfBirth', 'aadharNumber', 'penNumber', 'apaarId', 'category', 'religion', 'caste'],
  'All Columns': ALL_EXCEL_COLUMNS.map((c) => c.key),
};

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

/* ───────────── Compact KPI Tile ───────────── */
function KpiTile({ icon: Icon, label, value, sub, color, soft, bd, active, onClick }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        p: 1.15, borderRadius: R, cursor: onClick ? 'pointer' : 'default',
        background: `linear-gradient(135deg, ${soft} 0%, #ffffff 78%)`,
        border: `1px solid ${active ? color : bd}`,
        borderBottom: `3px solid ${color}`,
        boxShadow: active ? `0 6px 16px ${color}28` : '0 2px 8px rgba(15,23,42,0.04)',
        display: 'flex', alignItems: 'center', gap: 1.1,
        transition: 'all .2s ease',
        '&:hover': onClick ? { transform: 'translateY(-2px)', boxShadow: `0 6px 16px ${color}24`, borderColor: color } : {},
      }}
    >
      <Box sx={{ width: 32, height: 32, borderRadius: R, display: 'grid', placeItems: 'center', bgcolor: color, color: '#fff', flexShrink: 0, boxShadow: `0 3px 10px ${color}40` }}>
        <Icon sx={{ fontSize: 17 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: '15.5px', fontWeight: 800, color, lineHeight: 1.1 }}>{value}</Typography>
        <Typography sx={{ fontSize: '10px', fontWeight: 700, color: '#64748b', mt: 0.15 }} noWrap>
          {label}{sub ? ` · ${sub}` : ''}
        </Typography>
      </Box>
    </Box>
  );
}
KpiTile.propTypes = {
  icon: PropTypes.elementType.isRequired, label: PropTypes.string.isRequired, value: PropTypes.node,
  sub: PropTypes.string, color: PropTypes.string.isRequired, soft: PropTypes.string.isRequired,
  bd: PropTypes.string.isRequired, active: PropTypes.bool, onClick: PropTypes.func,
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
      noOptionsText={<Typography sx={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', py: 1 }}>No Data</Typography>}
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

export default function CurrentStudents() {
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
  const [stats, setStats] = useState({ totalStudents: 0, activeStudents: 0, inactiveStudents: 0, maleStudents: 0, femaleStudents: 0, rteStudents: 0 });
  const [loading, setLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [allRecordsSelected, setAllRecordsSelected] = useState(false);
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [extraCols, setExtraCols] = useState({ dob: false, doa: false, address: false, biometric: false, pen: false, apaar: false });

  const [customExcelOpen, setCustomExcelOpen] = useState(false);
  const [excelCols, setExcelCols] = useState(() => new Set(DEFAULT_EXPORT_KEYS));
  const [uploadingId, setUploadingId] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [notice, setNotice] = useState(null);

  const photoInputRef = useRef(null);
  const photoTargetIdRef = useRef('');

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

  const buildQueryParams = useCallback((f, extra = {}) => {
    const raw = { ...f, statusMode, studentStatus: 'CURRENTLY STUDYING', sortBy, sortOrder, ...extra };
    return Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined));
  }, [statusMode, sortBy, sortOrder]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildQueryParams(appliedFilters, { page: 1, limit: 5000 });
      const res = await axios.get('/api/students/all', { params });
      setStudents(res.data?.data || []);
      setTotalCount(res.data?.pagination?.total || 0);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, buildQueryParams, notify]);

  useEffect(() => {
    if (!hasSearched) return;
    loadStudents();
  }, [hasSearched, searchTrigger, loadStudents]);

  // Update dropdown filter locally; list loads only when user clicks Search
  const updateDropdownFilter = (key, val) => {
    setFilters((p) => ({ ...p, [key]: val }));
  };

  const handleSearch = (e) => {
    e?.preventDefault?.();
    setSelectedIds(new Set());
    setAllRecordsSelected(false);
    setExpandedIds(new Set());
    setAppliedFilters({ ...filters });
    setHasSearched(true);
    setSearchTrigger((n) => n + 1);
  };

  const removeSingleFilter = (key) => {
    const next = { ...filters, [key]: '' };
    setFilters(next);
    setAppliedFilters(next);
    setSelectedIds(new Set());
    setAllRecordsSelected(false);
    if (hasSearched) setSearchTrigger((n) => n + 1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setSelectedIds(new Set());
    setAllRecordsSelected(false);
    setExpandedIds(new Set());
    setHasSearched(false);
    setStudents([]);
    setTotalCount(0);
  };

  const switchStatusMode = (nextMode) => {
    if (nextMode === statusMode) return;
    setStatusMode(nextMode);
    setSelectedIds(new Set());
    setAllRecordsSelected(false);
    setExpandedIds(new Set());
    if (!hasSearched) {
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

  const allExpanded = students.length > 0 && students.every((s) => expandedIds.has(s._id));
  const toggleExpandAll = () => {
    if (allExpanded) setExpandedIds(new Set());
    else setExpandedIds(new Set(students.map((s) => s._id)));
  };

  const toggleRowSelect = (id) => {
    setAllRecordsSelected(false);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const pageAllSelected = students.length > 0 && (allRecordsSelected || students.every((s) => selectedIds.has(s._id)));
  const togglePageSelect = () => {
    setAllRecordsSelected(false);
    if (pageAllSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        students.forEach((s) => next.delete(s._id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        students.forEach((s) => next.add(s._id));
        return next;
      });
    }
  };

  const handleToggleSelectAllRecords = () => {
    if (allRecordsSelected) {
      setAllRecordsSelected(false);
      setSelectedIds(new Set());
    } else {
      setAllRecordsSelected(true);
      setSelectedIds(new Set(students.map((s) => s._id)));
    }
  };

  const selectedCount = allRecordsSelected ? totalCount : selectedIds.size;

  const resolveTargetStudents = async () => {
    if (allRecordsSelected || selectedIds.size === 0) {
      const params = buildQueryParams(appliedFilters, { page: 1, limit: Math.max(totalCount, 2000) });
      const res = await axios.get('/api/students/all', { params });
      return res.data?.data || [];
    }
    const localHits = students.filter((s) => selectedIds.has(s._id));
    if (localHits.length === selectedIds.size) return localHits;
    const params = buildQueryParams(appliedFilters, { page: 1, limit: Math.max(totalCount, 2000) });
    const res = await axios.get('/api/students/all', { params });
    return (res.data?.data || []).filter((s) => selectedIds.has(s._id));
  };

  const handlePrintList = async () => {
    if (!totalCount) return;
    setBusyAction(true);
    try {
      const list = await resolveTargetStudents();
      if (!list.length) { notify('No students to print', 'warning'); return; }
      if (!printStudentList(list, extraCols, dropdownOptions.school)) notify('Allow pop-ups to print', 'warning');
    } catch {
      notify('Unable to prepare print list', 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePrintProfiles = async (singleStudent = null) => {
    setBusyAction(true);
    try {
      const list = singleStudent ? [singleStudent] : await resolveTargetStudents();
      if (!list.length) { notify('Select at least one student to print profile', 'warning'); return; }
      if (!printStudentProfiles(list, dropdownOptions.school, { showAffiliation: false })) notify('Allow pop-ups to print student profiles', 'warning');
    } catch {
      notify('Unable to prepare student profile print', 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleExportExcel = async (keys = null) => {
    if (!totalCount) return;
    setBusyAction(true);
    try {
      const list = await resolveTargetStudents();
      if (!list.length) { notify('No students to export', 'warning'); return; }
      const activeKeys = keys || [
        ...DEFAULT_EXPORT_KEYS.filter((k) => extraCols.biometric || !['biometricId', 'biometricShift'].includes(k)),
        ...(extraCols.dob ? ['dateOfBirth'] : []),
        ...(extraCols.doa ? ['admissionDate'] : []),
        ...(extraCols.address ? ['address', 'city', 'state', 'pincode'] : []),
        ...(extraCols.pen ? ['penNumber'] : []),
        ...(extraCols.apaar ? ['apaarId'] : []),
      ];
      exportStudentsExcel(list, activeKeys, `${statusMode}-students-${new Date().toISOString().slice(0, 10)}.xlsx`);
      notify(`Exported ${list.length} student(s) to Excel`);
      setCustomExcelOpen(false);
    } catch {
      notify('Unable to export Excel', 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleBulkToggleStatus = async () => {
    const ids = [...selectedIds];
    if (!ids.length) return;
    const label = statusMode === 'active' ? 'move to Inactive' : 'reactivate';
    if (!window.confirm(`${label.charAt(0).toUpperCase() + label.slice(1)} ${ids.length} selected student(s)?`)) return;
    setBusyAction(true);
    try {
      await Promise.all(ids.map((sid) => (
        statusMode === 'active'
          ? axios.put(`/api/students/${sid}/disable`, { disableReason: 'Marked Inactive in bulk' })
          : axios.put(`/api/students/${sid}/enable`)
      )));
      setSelectedIds(new Set());
      setAllRecordsSelected(false);
      notify(`Updated ${ids.length} student(s)`);
      loadStudents();
      loadStats();
    } catch {
      notify('Some records could not be updated', 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const triggerPhotoUpload = (studentId) => {
    photoTargetIdRef.current = studentId;
    photoInputRef.current?.click();
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const sid = photoTargetIdRef.current;
    if (!file || !sid) return;
    if (!file.type.startsWith('image/')) { notify('Select a valid image file', 'error'); return; }
    if (file.size > 2 * 1024 * 1024) { notify('Image must be 2 MB or smaller', 'error'); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      setUploadingId(sid);
      try {
        const res = await axios.patch(`/api/students/${sid}/photo`, { photo: String(reader.result || '') });
        const updated = res.data?.data;
        if (updated) setStudents((prev) => prev.map((s) => (s._id === sid ? { ...s, photo: updated.photo } : s)));
        notify('Student photo updated');
      } catch (err) {
        notify(err.response?.data?.message || 'Unable to upload photo', 'error');
      } finally {
        setUploadingId('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleStudentActive = async (student) => {
    const isCurrentlyInactive = student.isDisabled || student.status === 'Inactive';
    try {
      if (isCurrentlyInactive) {
        await axios.put(`/api/students/${student._id}/enable`);
        notify(`${studentFullName(student)} reactivated`);
      } else {
        await axios.put(`/api/students/${student._id}/disable`, { disableReason: 'Marked Inactive from Student List' });
        notify(`${studentFullName(student)} moved to Inactive`);
      }
      loadStudents();
      loadStats();
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to change status', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`/api/students/${deleteTarget._id}`);
      notify(`${studentFullName(deleteTarget)} deleted`);
      setDeleteTarget(null);
      loadStudents();
      loadStats();
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to delete student', 'error');
    }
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

  const classOptions = useMemo(() => (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })), [dropdownOptions.classes]);
  const sectionOptions = useMemo(() => (dropdownOptions.sections || []).map((s) => s.name), [dropdownOptions.sections]);
  const studentTypeOptions = useMemo(() => ['None', ...(dropdownOptions.studentTypes || [])], [dropdownOptions.studentTypes]);

  const activeFilterChips = useMemo(() => {
    const labels = {
      username: 'Username',
      class: 'Class',
      section: 'Section',
      studentType: 'Type',
      gender: 'Gender',
      rollNumber: 'Roll',
      admissionNo: 'Adm No',
      search: 'Search',
    };
    return Object.entries(appliedFilters)
      .filter(([, v]) => String(v || '').trim() !== '')
      .map(([k, v]) => ({
        key: k,
        label: `${labels[k]}: ${k === 'class' ? (classOptions.find((c) => c.value === v)?.label || v) : v}`,
      }));
  }, [appliedFilters, classOptions]);

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.05, px: 0.75,
    whiteSpace: 'nowrap', letterSpacing: 0.45, textTransform: 'uppercase',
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
    fontSize: FONT, py: 0.55, px: 0.75, borderColor: '#edf2f7',
    color: '#1e293b', verticalAlign: 'middle',
  };

  const visibleColCount = 14
    + (extraCols.biometric ? 2 : 0)
    + (extraCols.dob ? 1 : 0)
    + (extraCols.doa ? 1 : 0)
    + (extraCols.address ? 1 : 0)
    + (extraCols.pen ? 1 : 0)
    + (extraCols.apaar ? 1 : 0);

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

        {/* Header */}
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }}
          spacing={1.2} sx={{ px: 2.2, py: 1.5, background: 'linear-gradient(90deg, #fff7ed 0%, #fdf2f8 48%, #eef2ff 100%)', borderBottom: '1px solid #e2e8f0' }}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 5, height: 32, borderRadius: R, background: 'linear-gradient(180deg, #f97316, #ec4899, #6366f1)' }} />
            <Box>
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography sx={{
                  fontSize: '14.5px', fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase',
                  background: 'linear-gradient(90deg, #ea580c, #db2777, #4f46e5)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  STUDENT LIST
                </Typography>
                <Chip size="small" label={
                  hasSearched
                    ? (statusMode === 'active' ? `Showing Active (${totalCount})` : `Showing Inactive (${totalCount})`)
                    : (statusMode === 'active' ? 'Active Mode · Search to Load' : 'Inactive Mode · Search to Load')
                }
                  sx={{
                    height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px',
                    bgcolor: statusMode === 'active' ? '#dcfce7' : '#fee2e2',
                    color: statusMode === 'active' ? '#15803d' : '#b91c1c',
                  }} />
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Select filters (or leave blank) and click Search to load students · Expand rows for full details, update photos inline &amp; export profiles
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.85} alignItems="center">
            <Tooltip title="Refresh data">
              <IconButton size="small" onClick={() => { loadStats(); if (hasSearched) loadStudents(); }}
                sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
              </IconButton>
            </Tooltip>
            <Button
              size="small"
              variant="contained"
              disableElevation
              onClick={() => switchStatusMode(statusMode === 'active' ? 'inactive' : 'active')}
              sx={{
                ...btnSx,
                background: statusMode === 'active'
                  ? 'linear-gradient(135deg, #f97316, #ea580c)'
                  : 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: statusMode === 'active'
                  ? '0 3px 10px rgba(234,88,12,0.28)'
                  : '0 3px 10px rgba(5,150,105,0.28)',
              }}
            >
              {statusMode === 'active' ? `INACTIVE (${stats.inactiveStudents || 0})` : `ACTIVE (${stats.activeStudents || 0})`}
            </Button>
            <Button
              size="small"
              variant="contained"
              disableElevation
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => navigate('/school/students/admission')}
              sx={{
                ...btnSx,
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                boxShadow: '0 3px 10px rgba(79,70,229,0.28)',
              }}
            >
              ADD STUDENT
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ LIVE KPI SUMMARY STRIP ═══════════ */}
          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            <Grid item xs={6} sm={4} md={2.4}>
              <KpiTile icon={GroupsIcon} label="Total Students" value={stats.totalStudents || 0} color="#4f46e5" soft="#eef2ff" bd="#c7d2fe"
                onClick={() => { switchStatusMode('active'); setFilters(INITIAL_FILTERS); notify('Active mode selected — click Search to view all students', 'info'); }} />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <KpiTile icon={ActiveIcon} label="Currently Studying" value={stats.activeStudents || 0} color="#059669" soft="#ecfdf5" bd="#a7f3d0"
                active={statusMode === 'active' && !filters.studentType && !filters.gender}
                onClick={() => { switchStatusMode('active'); setFilters(INITIAL_FILTERS); notify('Active students selected — click Search to load', 'info'); }} />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <KpiTile icon={InactiveIcon} label="Inactive Students" value={stats.inactiveStudents || 0} color="#ea580c" soft="#fff7ed" bd="#fed7aa"
                active={statusMode === 'inactive'}
                onClick={() => { switchStatusMode('inactive'); notify('Inactive mode selected — click Search to load', 'info'); }} />
            </Grid>
            <Grid item xs={6} sm={6} md={2.4}>
              <KpiTile icon={GenderIcon} label="Boys / Girls" value={`${stats.maleStudents || 0} / ${stats.femaleStudents || 0}`}
                color="#0284c7" soft="#f0f9ff" bd="#bae6fd"
                active={Boolean(filters.gender)}
                onClick={() => {
                  const nextG = filters.gender === 'Male' ? 'Female' : filters.gender === 'Female' ? '' : 'Male';
                  updateDropdownFilter('gender', nextG);
                  notify(nextG ? `Gender "${nextG}" selected — click Search to load` : 'Gender filter cleared', 'info');
                }} />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <KpiTile icon={RteIcon} label="RTE Students" value={stats.rteStudents || 0} color="#db2777" soft="#fdf2f8" bd="#fbcfe8"
                active={filters.studentType === 'RTE'}
                onClick={() => {
                  const nextT = filters.studentType === 'RTE' ? '' : 'RTE';
                  switchStatusMode('active');
                  updateDropdownFilter('studentType', nextT);
                  notify(nextT ? 'Student Type "RTE" selected — click Search to load' : 'RTE filter cleared', 'info');
                }} />
            </Grid>
          </Grid>

          {/* ═══════════ DYNAMIC FILTER PANEL ═══════════ */}
          <Box component="form" onSubmit={handleSearch} sx={{
            p: 1.4, mb: 1.4, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #6366f1',
          }}>
            <Grid container spacing={1.1} alignItems="center">
              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Username" value={filters.username}
                  onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))} sx={inputSx('#6366f1')} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={classOptions} value={filters.class} placeholder="Class" accent="#0284c7"
                  onChange={(v) => updateDropdownFilter('class', v)} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={sectionOptions} value={filters.section} placeholder="Section" accent="#0d9488"
                  onChange={(v) => updateDropdownFilter('section', v)} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={studentTypeOptions} value={filters.studentType} placeholder="Student Type" accent="#d97706"
                  onChange={(v) => updateDropdownFilter('studentType', v)} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <FilterSelect options={['Male', 'Female', 'Other']} value={filters.gender} placeholder="Gender" accent="#db2777"
                  onChange={(v) => updateDropdownFilter('gender', v)} />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Roll No." value={filters.rollNumber}
                  onChange={(e) => setFilters((p) => ({ ...p, rollNumber: e.target.value }))} sx={inputSx('#7c3aed')} />
              </Grid>

              <Grid item xs={6} sm={4} md={2}>
                <TextField fullWidth size="small" placeholder="Admission No." value={filters.admissionNo}
                  onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))} sx={inputSx('#6366f1')} />
              </Grid>
              <Grid item xs={6} sm={5} md={4}>
                <TextField fullWidth size="small" placeholder="Search name, father, contact, PEN, Apaar…" value={filters.search}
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
                      <IconButton size="small" onClick={handleResetFilters} sx={{ border: '1px solid #cbd5e1', borderRadius: R, bgcolor: '#fff' }}>
                        <ClearIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  ) : null}
                </Stack>
              </Grid>
            </Grid>

            {/* Active Filter Chips */}
            {hasSearched && activeFilterChips.length ? (
              <Stack direction="row" spacing={0.6} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1, pt: 0.9, borderTop: '1px dashed #e2e8f0' }}>
                <FilterIcon sx={{ fontSize: 14, color: '#6366f1' }} />
                {activeFilterChips.map((chip) => (
                  <Chip key={chip.key} size="small" label={chip.label} onDelete={() => removeSingleFilter(chip.key)}
                    sx={{ height: 20, fontSize: '10px', fontWeight: 700, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe' }} />
                ))}
                <Button size="small" onClick={handleResetFilters} sx={{ textTransform: 'none', fontSize: '10px', fontWeight: 700, py: 0, minWidth: 0, color: '#e11d48' }}>
                  Clear all
                </Button>
              </Stack>
            ) : null}
          </Box>

          {/* ═══════════ CONTEXTUAL ACTION & EXPORT BAR ═══════════ */}
          <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap sx={{
            mb: 1.2, p: selectedCount ? 1 : 0, borderRadius: R, transition: 'all .2s ease',
            ...(selectedCount ? { bgcolor: '#fff7ed', border: '1px solid #fed7aa' } : {}),
          }}>
            {hasSearched && totalCount > 0 ? (
              <Button
                size="small"
                variant={allRecordsSelected ? 'contained' : 'outlined'}
                disableElevation
                startIcon={<SelectAllIcon sx={{ fontSize: 14 }} />}
                onClick={handleToggleSelectAllRecords}
                sx={{
                  ...btnSx,
                  ...(allRecordsSelected
                    ? { background: '#4f46e5', color: '#fff' }
                    : { color: '#475569', borderColor: '#cbd5e1', bgcolor: '#fff' }),
                }}
              >
                {allRecordsSelected ? `All ${totalCount} Selected` : `Select All ${totalCount} Records`}
              </Button>
            ) : null}

            <Button size="small" variant="contained" disableElevation disabled={!totalCount || busyAction}
              startIcon={<PrintIcon sx={{ fontSize: 14 }} />} onClick={handlePrintList}
              sx={{ ...btnSx, background: 'linear-gradient(135deg, #0284c7, #0ea5e9)', '&.Mui-disabled': { bgcolor: '#f1f5f9', color: '#94a3b8' } }}>
              Print
            </Button>

            <Button size="small" variant="contained" disableElevation disabled={!totalCount || busyAction}
              startIcon={<ProfileIcon sx={{ fontSize: 14 }} />} onClick={() => handlePrintProfiles()}
              sx={{ ...btnSx, background: 'linear-gradient(135deg, #f97316, #db2777)', '&.Mui-disabled': { bgcolor: '#f1f5f9', color: '#94a3b8' } }}>
              Print Student Profile
            </Button>

            <Button size="small" variant="contained" disableElevation disabled={!totalCount || busyAction}
              startIcon={<ExcelIcon sx={{ fontSize: 14 }} />} onClick={() => handleExportExcel()}
              sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)', '&.Mui-disabled': { bgcolor: '#f1f5f9', color: '#94a3b8' } }}>
              Export to Excel
            </Button>

            <Button size="small" variant="contained" disableElevation disabled={!totalCount || busyAction}
              startIcon={<CustomExcelIcon sx={{ fontSize: 14 }} />} onClick={() => setCustomExcelOpen(true)}
              sx={{ ...btnSx, background: 'linear-gradient(135deg, #6366f1, #7c3aed)', '&.Mui-disabled': { bgcolor: '#f1f5f9', color: '#94a3b8' } }}>
              Custom Select for Excel
            </Button>

            {selectedIds.size > 0 && !allRecordsSelected ? (
              <Button size="small" variant="outlined" disabled={busyAction}
                startIcon={statusMode === 'active' ? <DisableIcon sx={{ fontSize: 13 }} /> : <ActiveIcon sx={{ fontSize: 13 }} />}
                onClick={handleBulkToggleStatus}
                sx={{
                  ...btnSx, bgcolor: '#fff',
                  color: statusMode === 'active' ? '#c2410c' : '#15803d',
                  borderColor: statusMode === 'active' ? '#fdba74' : '#86efac',
                }}>
                {statusMode === 'active' ? `Mark Inactive (${selectedIds.size})` : `Mark Active (${selectedIds.size})`}
              </Button>
            ) : null}

            {selectedCount > 0 ? (
              <Chip size="small" label={`Selected ${selectedCount} item${selectedCount === 1 ? '' : 's'}`}
                onDelete={() => { setSelectedIds(new Set()); setAllRecordsSelected(false); }}
                sx={{ height: 22, fontSize: '10.5px', fontWeight: 800, bgcolor: '#fff', color: '#c2410c', border: '1px solid #fdba74' }} />
            ) : null}
          </Stack>

          {/* ═══════════ TABLE CARD: COLUMN PILLS + STICKY TABLE + FOOTER ═══════════ */}
          <Box sx={{
            borderRadius: R, border: '1px solid #dbe2ea', overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(15,23,42,0.05)', bgcolor: '#fff',
          }}>
            {/* Sleek Column Toggle & Live Count Strip */}
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ md: 'center' }}
              spacing={0.8}
              sx={{
                px: 1.35, py: 0.85,
                background: 'linear-gradient(90deg, #f8fafc 0%, #f5f3ff 55%, #f0f9ff 100%)',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <Stack direction="row" spacing={0.65} alignItems="center" flexWrap="wrap" useFlexGap>
                <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mr: 0.3 }}>
                  <ColumnsIcon sx={{ fontSize: 15, color: '#4f46e5' }} />
                  <Typography sx={{ fontSize: '10px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.45 }}>
                    Columns
                  </Typography>
                </Stack>
                {EXTRA_TOGGLES.map((col) => {
                  const active = Boolean(extraCols[col.key]);
                  return (
                    <Box
                      key={col.key}
                      onClick={() => setExtraCols((p) => ({ ...p, [col.key]: !p[col.key] }))}
                      sx={{
                        display: 'inline-flex', alignItems: 'center', gap: 0.35,
                        px: 0.85, py: 0.3, borderRadius: '999px', cursor: 'pointer', userSelect: 'none',
                        transition: 'all .16s ease',
                        bgcolor: active ? `${col.color}16` : '#fff',
                        border: `1px solid ${active ? col.color : '#dbe2ea'}`,
                        boxShadow: active ? `0 2px 6px ${col.color}22` : 'none',
                        '&:hover': { borderColor: col.color, bgcolor: `${col.color}0d` },
                      }}
                    >
                      <Checkbox
                        size="small"
                        checked={active}
                        tabIndex={-1}
                        sx={{ p: 0, color: '#94a3b8', '&.Mui-checked': { color: col.color }, '& .MuiSvgIcon-root': { fontSize: 14 } }}
                      />
                      <Typography sx={{ fontSize: '10.5px', fontWeight: 700, color: active ? col.color : '#475569', lineHeight: 1 }}>
                        {col.label}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>

              <Stack direction="row" spacing={0.8} alignItems="center" flexShrink={0}>
                <Chip
                  size="small"
                  label={!hasSearched ? 'Click Search to Load' : `Total: ${totalCount} Student${totalCount === 1 ? '' : 's'}`}
                  sx={{
                    height: 21, fontSize: '10px', fontWeight: 800, borderRadius: '999px',
                    bgcolor: hasSearched ? '#eef2ff' : '#fff7ed',
                    color: hasSearched ? '#4338ca' : '#c2410c',
                    border: `1px solid ${hasSearched ? '#c7d2fe' : '#fed7aa'}`,
                  }}
                />
                {students.length > 0 ? (
                  <Button
                    size="small"
                    onClick={toggleExpandAll}
                    startIcon={allExpanded ? <CollapseIcon sx={{ fontSize: 13 }} /> : <ExpandIcon sx={{ fontSize: 13 }} />}
                    sx={{
                      textTransform: 'none', fontSize: '10.5px', fontWeight: 700, py: 0.2, px: 0.8,
                      borderRadius: R, color: '#4f46e5', bgcolor: '#fff', border: '1px solid #c7d2fe',
                      '&:hover': { bgcolor: '#eef2ff' },
                    }}
                  >
                    {allExpanded ? 'Collapse All' : 'Expand All'}
                  </Button>
                ) : null}
              </Stack>
            </Stack>

            {/* Scrollable Sticky Table */}
            <Box sx={{
              overflow: 'auto', maxHeight: '62vh', position: 'relative',
              '&::-webkit-scrollbar': { width: 7, height: 7 },
              '&::-webkit-scrollbar-track': { bgcolor: '#f1f5f9' },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: 4, '&:hover': { bgcolor: '#6366f1' } },
            }}>
              {loading ? <LinearProgress sx={{ position: 'sticky', top: 0, zIndex: 6, height: 3 }} /> : null}
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: extraCols.biometric || extraCols.address ? 1160 : 980 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ ...thSx, width: 30, px: 0.35, textAlign: 'center' }}>
                      <Tooltip title={allExpanded ? 'Collapse all rows' : 'Expand all rows'}>
                        <IconButton size="small" onClick={toggleExpandAll} disabled={!students.length} sx={{ p: 0.2, color: '#e0e7ff' }}>
                          {allExpanded ? <CollapseIcon sx={{ fontSize: 14 }} /> : <ExpandIcon sx={{ fontSize: 14 }} />}
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                    <TableCell padding="checkbox" sx={{ ...thSx, width: 32, px: 0.35 }}>
                      <Checkbox size="small" checked={pageAllSelected}
                        indeterminate={!pageAllSelected && students.some((s) => selectedIds.has(s._id))}
                        onChange={togglePageSelect}
                        sx={{ p: 0.25, color: '#e0e7ff', '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: '#fde047' } }} />
                    </TableCell>
                    <TableCell sx={{ ...thSx, width: 42, textAlign: 'center' }}>S.no</TableCell>
                    <TableCell sx={{ ...thSx, width: 62, textAlign: 'center' }}>Photo</TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'username'} direction={sortBy === 'username' ? sortOrder : 'asc'} onClick={() => handleSort('username')}>
                        Username
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>Class</TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>
                      <TableSortLabel active={sortBy === 'section'} direction={sortBy === 'section' ? sortOrder : 'asc'} onClick={() => handleSort('section')}>
                        Sec
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>
                      <TableSortLabel active={sortBy === 'rollNumber'} direction={sortBy === 'rollNumber' ? sortOrder : 'asc'} onClick={() => handleSort('rollNumber')}>
                        Roll
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'firstName'} direction={sortBy === 'firstName' ? sortOrder : 'asc'} onClick={() => handleSort('firstName')}>
                        Student Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={thSx}>Father Name</TableCell>
                    <TableCell sx={thSx}>Contact No.</TableCell>
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'admissionNo'} direction={sortBy === 'admissionNo' ? sortOrder : 'asc'} onClick={() => handleSort('admissionNo')}>
                        Adm. No.
                      </TableSortLabel>
                    </TableCell>
                    {extraCols.biometric ? (
                      <>
                        <TableCell sx={thSx}>
                          <TableSortLabel active={sortBy === 'biometricId'} direction={sortBy === 'biometricId' ? sortOrder : 'asc'} onClick={() => handleSort('biometricId')}>
                            Biometric
                          </TableSortLabel>
                        </TableCell>
                        <TableCell sx={thSx}>
                          <TableSortLabel active={sortBy === 'biometricShift'} direction={sortBy === 'biometricShift' ? sortOrder : 'asc'} onClick={() => handleSort('biometricShift')}>
                            Shift
                          </TableSortLabel>
                        </TableCell>
                      </>
                    ) : null}
                    <TableCell sx={thSx}>
                      <TableSortLabel active={sortBy === 'studentType'} direction={sortBy === 'studentType' ? sortOrder : 'asc'} onClick={() => handleSort('studentType')}>
                        Type
                      </TableSortLabel>
                    </TableCell>
                    {extraCols.dob ? <TableCell sx={thSx}>DOB</TableCell> : null}
                    {extraCols.doa ? <TableCell sx={thSx}>Adm. Date</TableCell> : null}
                    {extraCols.address ? <TableCell sx={thSx}>Address</TableCell> : null}
                    {extraCols.pen ? <TableCell sx={thSx}>PEN No.</TableCell> : null}
                    {extraCols.apaar ? <TableCell sx={thSx}>Apaar No</TableCell> : null}
                    <TableCell sx={{
                      ...thSx, textAlign: 'center', position: 'sticky', right: 0, zIndex: 4,
                      boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.28)',
                    }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {students.length ? students.map((s, idx) => {
                    const expanded = expandedIds.has(s._id);
                    const checked = allRecordsSelected || selectedIds.has(s._id);
                    const secTone = SECTION_PILL[s.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const typeTone = TYPE_PILL(s.studentType);
                    const name = studentFullName(s);
                    const uname = studentUsername(s);
                    const contact = studentContact(s);
                    const classLbl = studentClassLabel(s);
                    const waDigits = String(s.whatsappNumber || contact || '').replace(/\D/g, '');
                    const waHref = waDigits ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}` : '';
                    const isEven = idx % 2 === 1;
                    const rowBg = checked ? '#fff7ed' : isEven ? '#f8faff' : '#ffffff';

                    return (
                      <Fragment key={s._id}>
                        <TableRow hover selected={checked} sx={{
                          bgcolor: rowBg,
                          transition: 'background .15s ease, box-shadow .15s ease',
                          '&:hover': {
                            bgcolor: '#eef2ff !important',
                            boxShadow: 'inset 3px 0 0 #4f46e5',
                            '& .sticky-action-cell': { bgcolor: '#eef2ff' },
                          },
                          '&.Mui-selected': {
                            bgcolor: '#fff7ed !important',
                            boxShadow: 'inset 3px 0 0 #ea580c',
                            '& .sticky-action-cell': { bgcolor: '#fff7ed' },
                          },
                        }}>
                          <TableCell sx={{ ...tdSx, px: 0.35, textAlign: 'center' }}>
                            <Tooltip title={expanded ? 'Hide details' : 'Expand details'}>
                              <IconButton size="small" onClick={() => toggleExpand(s._id)}
                                sx={{
                                  p: 0.2, borderRadius: '3px',
                                  color: expanded ? '#ea580c' : '#94a3b8',
                                  bgcolor: expanded ? '#fff7ed' : 'transparent',
                                  '&:hover': { color: '#4f46e5', bgcolor: '#e0e7ff' },
                                }}>
                                {expanded ? <CollapseIcon sx={{ fontSize: 15 }} /> : <ExpandIcon sx={{ fontSize: 15 }} />}
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                          <TableCell padding="checkbox" sx={{ ...tdSx, px: 0.35 }}>
                            <Checkbox size="small" checked={checked} onChange={() => toggleRowSelect(s._id)}
                              sx={{ p: 0.25, color: '#cbd5e1', '&.Mui-checked': { color: '#ea580c' } }} />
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

                          {/* Photo + Preview + Compact Pill Upload/Change */}
                          <TableCell sx={{ ...tdSx, textAlign: 'center', py: 0.45 }}>
                            <Stack alignItems="center" spacing={0.3}>
                              <Avatar
                                src={s.photo || undefined}
                                alt={name}
                                onClick={() => s.photo && setPhotoPreview({ src: s.photo, name })}
                                sx={{
                                  width: 30, height: 30, fontSize: '11.5px', fontWeight: 800,
                                  background: s.photo ? '#fff' : avatarBg(name), color: '#fff',
                                  border: s.photo ? '2px solid #818cf8' : '2px solid #fff',
                                  boxShadow: '0 2px 6px rgba(15,23,42,0.14)',
                                  cursor: s.photo ? 'zoom-in' : 'default',
                                  transition: 'transform .15s ease',
                                  '&:hover': s.photo ? { transform: 'scale(1.08)' } : {},
                                }}
                              >
                                {uploadingId === s._id ? <CircularProgress size={13} sx={{ color: '#fff' }} /> : (name.charAt(0) || 'S')}
                              </Avatar>
                              <Box
                                component="button"
                                type="button"
                                onClick={() => triggerPhotoUpload(s._id)}
                                sx={{
                                  display: 'inline-flex', alignItems: 'center', gap: 0.25,
                                  border: `1px solid ${s.photo ? '#fed7aa' : '#c7d2fe'}`,
                                  bgcolor: s.photo ? '#fff7ed' : '#eef2ff',
                                  color: s.photo ? '#c2410c' : '#4338ca',
                                  borderRadius: '999px', px: 0.6, py: '1px', cursor: 'pointer',
                                  fontSize: '9px', fontWeight: 700, lineHeight: 1.2,
                                  transition: 'all .15s ease',
                                  '&:hover': {
                                    bgcolor: s.photo ? '#ea580c' : '#4f46e5', color: '#fff',
                                    borderColor: 'transparent',
                                  },
                                }}
                              >
                                <CameraIcon sx={{ fontSize: 9.5 }} />
                                {s.photo ? 'Edit' : 'Add'}
                              </Box>
                            </Stack>
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            {uname ? (
                              <Tooltip title="Click to copy username">
                                <Chip size="small" label={uname} onClick={() => handleCopyText(uname, 'Username')}
                                  icon={<CopyIcon sx={{ fontSize: '10.5px !important', color: '#6366f1 !important' }} />}
                                  sx={{
                                    height: 21, fontSize: '10.5px', fontFamily: 'monospace', fontWeight: 700,
                                    bgcolor: '#f8fafc', color: '#334155', border: '1px solid #dbe2ea',
                                    borderRadius: '4px', cursor: 'pointer',
                                    '&:hover': { bgcolor: '#eef2ff', borderColor: '#818cf8', color: '#3730a3' },
                                  }} />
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

                          <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                            {s.rollNumber ? (
                              <Box component="span" sx={{
                                display: 'inline-block', minWidth: 22, px: 0.5, py: '1px', borderRadius: '4px',
                                fontSize: '10.5px', fontWeight: 700, bgcolor: '#f1f5f9', color: '#334155',
                              }}>
                                {s.rollNumber}
                              </Box>
                            ) : <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            <Stack direction="row" spacing={0.55} alignItems="center">
                              {s.gender ? (
                                <Tooltip title={s.gender}>
                                  <Box sx={{
                                    width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                                    bgcolor: s.gender === 'Female' ? '#ec4899' : s.gender === 'Male' ? '#0284c7' : '#8b5cf6',
                                  }} />
                                </Tooltip>
                              ) : null}
                              <Typography
                                onClick={() => navigate(`/school/students/admission/view/${s._id}`)}
                                sx={{
                                  fontSize: FONT, fontWeight: 800, color: '#1d4ed8', cursor: 'pointer',
                                  textTransform: 'uppercase', letterSpacing: 0.15,
                                  '&:hover': { textDecoration: 'underline', color: '#4338ca' },
                                }}
                              >
                                {name}
                              </Typography>
                            </Stack>
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', color: '#334155', fontWeight: 500 }}>
                            {s.fatherName || <MutedDash />}
                          </TableCell>

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            {contact ? (
                              <Stack direction="row" spacing={0.45} alignItems="center">
                                <Typography sx={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: 600, color: '#334155' }}>
                                  {contact}
                                </Typography>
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

                          {extraCols.biometric ? (
                            <>
                              <TableCell sx={{ ...tdSx, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{s.biometricId || <MutedDash />}</TableCell>
                              <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>{s.biometricShift || <MutedDash />}</TableCell>
                            </>
                          ) : null}

                          <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                            <Chip
                              size="small"
                              label={s.studentType || 'None'}
                              icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: typeTone.dot, ml: '6px !important' }} />}
                              sx={{
                                height: 20, fontSize: '10px', fontWeight: 700, borderRadius: '999px',
                                bgcolor: typeTone.bg, color: typeTone.fg, border: `1px solid ${typeTone.bd}`,
                                '& .MuiChip-label': { px: 0.85 },
                              }}
                            />
                          </TableCell>

                          {extraCols.dob ? <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>{fmtDateDash(s.dateOfBirth) || <MutedDash />}</TableCell> : null}
                          {extraCols.doa ? <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>{fmtDateDash(s.admissionDate) || <MutedDash />}</TableCell> : null}
                          {extraCols.address ? (
                            <TableCell sx={{ ...tdSx, maxWidth: 190 }}>
                              <Tooltip title={s.address || ''} placement="top" disableHoverListener={!s.address}>
                                <Typography sx={{ fontSize: '11px', color: '#475569' }} noWrap>{s.address || <MutedDash />}</Typography>
                              </Tooltip>
                            </TableCell>
                          ) : null}
                          {extraCols.pen ? <TableCell sx={{ ...tdSx, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{s.penNumber || <MutedDash />}</TableCell> : null}
                          {extraCols.apaar ? <TableCell sx={{ ...tdSx, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{s.apaarId || <MutedDash />}</TableCell> : null}

                          {/* Sticky Right Row Actions */}
                          <TableCell className="sticky-action-cell" sx={{
                            ...tdSx, whiteSpace: 'nowrap', textAlign: 'center',
                            position: 'sticky', right: 0, zIndex: 2, bgcolor: rowBg,
                            boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.12)',
                            borderLeft: '1px solid #eef2f7',
                          }}>
                            <Stack direction="row" spacing={0.35} justifyContent="center" alignItems="center">
                              <Tooltip title="View Profile">
                                <IconButton size="small" onClick={() => navigate(`/school/students/admission/view/${s._id}`)}
                                  sx={{ color: '#0d9488', bgcolor: '#f0fdfa', border: '1px solid #ccfbf1', borderRadius: R, p: 0.4, '&:hover': { bgcolor: '#0d9488', color: '#fff', borderColor: '#0d9488' } }}>
                                  <ViewIcon sx={{ fontSize: 13.5 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Student">
                                <IconButton size="small" onClick={() => navigate(`/school/students/admission/edit/${s._id}`)}
                                  sx={{ color: '#2563eb', bgcolor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: R, p: 0.4, '&:hover': { bgcolor: '#2563eb', color: '#fff', borderColor: '#2563eb' } }}>
                                  <EditIcon sx={{ fontSize: 13.5 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Print Admission Profile">
                                <IconButton size="small" onClick={() => handlePrintProfiles(s)}
                                  sx={{ color: '#7c3aed', bgcolor: '#f5f3ff', border: '1px solid #ede9fe', borderRadius: R, p: 0.4, '&:hover': { bgcolor: '#7c3aed', color: '#fff', borderColor: '#7c3aed' } }}>
                                  <PrintIcon sx={{ fontSize: 13.5 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={statusMode === 'active' ? 'Mark Inactive' : 'Mark Active'}>
                                <IconButton size="small" onClick={() => handleToggleStudentActive(s)}
                                  sx={{
                                    borderRadius: R, p: 0.4,
                                    color: statusMode === 'active' ? '#d97706' : '#16a34a',
                                    bgcolor: statusMode === 'active' ? '#fffbeb' : '#f0fdf4',
                                    border: `1px solid ${statusMode === 'active' ? '#fde68a' : '#bbf7d0'}`,
                                    '&:hover': { bgcolor: statusMode === 'active' ? '#d97706' : '#16a34a', color: '#fff', borderColor: 'transparent' },
                                  }}>
                                  {statusMode === 'active' ? <DisableIcon sx={{ fontSize: 13.5 }} /> : <ActiveIcon sx={{ fontSize: 13.5 }} />}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton size="small" onClick={() => setDeleteTarget(s)}
                                  sx={{ color: '#e11d48', bgcolor: '#fff1f2', border: '1px solid #fecdd3', borderRadius: R, p: 0.4, '&:hover': { bgcolor: '#e11d48', color: '#fff', borderColor: '#e11d48' } }}>
                                  <DeleteIcon sx={{ fontSize: 13.5 }} />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>

                        {/* ── ENHANCED EXPANDED INLINE DETAILS PANEL ── */}
                        <TableRow>
                          <TableCell colSpan={visibleColCount} sx={{ p: 0, borderBottom: expanded ? '1px solid #cbd5e1' : 0 }}>
                            <Collapse in={expanded} timeout="auto" unmountOnExit>
                              <Box sx={{
                                px: 2.2, py: 1.5,
                                background: 'linear-gradient(90deg, #eef2ff55 0%, #fff7ed55 50%, #f0fdfa55 100%)',
                                borderLeft: '3.5px solid #ea580c',
                              }}>
                                <Grid container spacing={1.2}>
                                  <Grid item xs={12} md={4}>
                                    <DetailCard title="Identity & Govt IDs" color="#4f46e5" soft="#eef2ff" bd="#c7d2fe" items={[
                                      ['Folio No.', s.ledgerFolioNo],
                                      ['Registration No.', s.registrationNo],
                                      ['PEN Number', s.penNumber],
                                      ['Apaar ID', s.apaarId],
                                      ['Aadhar No.', s.aadharNumber],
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
                                      ['Blood Group / House', [s.bloodGroup, s.house].filter(Boolean).join(' · ')],
                                    ]} />
                                  </Grid>
                                  <Grid item xs={12} md={4}>
                                    <DetailCard title="Address & Facilities" color="#059669" soft="#ecfdf5" bd="#a7f3d0" items={[
                                      ['Current Address', [s.address, s.city, s.state, s.pincode].filter(Boolean).join(', ')],
                                      ['Transport Mode', s.modeOfTransport],
                                      ['Stoppage Name', s.pickupPoint],
                                      ['Hostel Room Type', s.hostelRoomType],
                                      ['Email', s.email],
                                      ['Disability', s.disability],
                                    ]} />
                                  </Grid>
                                </Grid>
                                <Stack direction="row" spacing={0.8} justifyContent="flex-end" sx={{ mt: 1 }}>
                                  <Button size="small" variant="outlined" startIcon={<PrintIcon sx={{ fontSize: 13 }} />} onClick={() => handlePrintProfiles(s)}
                                    sx={{ ...btnSx, py: 0.3, fontSize: '10.5px', color: '#7c3aed', borderColor: '#ddd6fe', bgcolor: '#fff' }}>
                                    Print Admission Details
                                  </Button>
                                  <Button size="small" variant="contained" disableElevation startIcon={<EditIcon sx={{ fontSize: 13 }} />}
                                    onClick={() => navigate(`/school/students/admission/edit/${s._id}`)}
                                    sx={{ ...btnSx, py: 0.3, fontSize: '10.5px', background: 'linear-gradient(135deg, #4f46e5, #0284c7)' }}>
                                    Edit Full Profile
                                  </Button>
                                </Stack>
                              </Box>
                            </Collapse>
                          </TableCell>
                        </TableRow>
                      </Fragment>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={visibleColCount} align="center" sx={{ py: 7.5, border: 0 }}>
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
                          {hasSearched ? 'No Matching Students Found' : 'No Data'}
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#94a3b8', mt: 0.35 }}>
                          {hasSearched
                            ? 'Try adjusting or clearing filters, then click Search again'
                            : 'Select filter field(s) or click Search to load the student list'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>

            {/* Compact Summary Strip */}
            {hasSearched && totalCount > 0 ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center"
                sx={{ px: 1.4, py: 0.75, bgcolor: '#fafbff', borderTop: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                  {selectedCount > 0 ? `${selectedCount} selected · ` : ''}
                  Tip: Click any student name to open full profile, or expand (+) for inline details
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing all {students.length} student{students.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

      {/* Hidden Photo Input */}
      <input ref={photoInputRef} type="file" accept="image/*" hidden onChange={handlePhotoFile} />

      {/* Photo Preview Lightbox */}
      <Dialog open={Boolean(photoPreview)} onClose={() => setPhotoPreview(null)} maxWidth="xs" PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <DialogTitle sx={{ fontSize: '13px', fontWeight: 800, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{photoPreview?.name}</span>
          <IconButton size="small" onClick={() => setPhotoPreview(null)}><ClearIcon fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 1.5, textAlign: 'center' }}>
          {photoPreview?.src ? (
            <Box component="img" src={photoPreview.src} alt={photoPreview.name} sx={{ maxWidth: '100%', maxHeight: 360, borderRadius: R }} />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Custom Excel Column Selector Dialog */}
      <Dialog open={customExcelOpen} onClose={() => setCustomExcelOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.3, bgcolor: '#fafbff', borderBottom: '1px solid #e2e8f0' }}>
          Custom Select Columns for Excel Export ({excelCols.size} selected)
        </DialogTitle>
        <DialogContent sx={{ pt: 1.8 }}>
          <Stack direction="row" spacing={0.7} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
            {Object.entries(EXCEL_PRESETS).map(([label, keys]) => (
              <Chip key={label} size="small" clickable label={label} onClick={() => setExcelCols(new Set(keys))}
                sx={{ height: 22, fontSize: '10.5px', fontWeight: 700, bgcolor: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe' }} />
            ))}
            <Chip size="small" clickable label="Clear All" onClick={() => setExcelCols(new Set())}
              sx={{ height: 22, fontSize: '10.5px', fontWeight: 700, bgcolor: '#fff1f2', color: '#e11d48' }} />
          </Stack>
          <Divider sx={{ mb: 1.4 }} />
          <Grid container spacing={0.5}>
            {ALL_EXCEL_COLUMNS.map((col) => (
              <Grid item xs={6} sm={4} md={3} key={col.key}>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={
                    <Checkbox size="small" checked={excelCols.has(col.key)}
                      onChange={() => setExcelCols((prev) => { const n = new Set(prev); if (n.has(col.key)) n.delete(col.key); else n.add(col.key); return n; })}
                      sx={{ p: 0.35 }} />
                  }
                  label={<Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#334155' }}>{col.label}</Typography>}
                />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.3, borderTop: '1px solid #e2e8f0' }}>
          <Button size="small" onClick={() => setCustomExcelOpen(false)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={!excelCols.size || busyAction}
            startIcon={<ExcelIcon sx={{ fontSize: 14 }} />}
            onClick={() => handleExportExcel([...excelCols])}
            sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)' }}>
            Export Selected Columns
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, color: '#be123c' }}>Delete Student</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: FONT, color: '#334155' }}>
            Are you sure you want to permanently delete <b>{studentFullName(deleteTarget)}</b> ({deleteTarget?.admissionNo})?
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

      <Snackbar open={Boolean(notice)} autoHideDuration={3600} onClose={() => setNotice(null)}
        TransitionComponent={Slide} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={notice?.severity || 'success'} variant="filled" onClose={() => setNotice(null)}
          sx={{ fontSize: FONT, borderRadius: R }}>
          {notice?.message || ''}
        </Alert>
      </Snackbar>
    </Box>
  );
}
