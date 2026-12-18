import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Box, Button, Chip, CircularProgress, IconButton, InputAdornment,
  LinearProgress, Paper, Slide, Snackbar, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  AutoFixHigh as AutoFillIcon,
  Check as SavedIcon,
  Close as ClearIcon,
  DoneAll as SaveAllIcon,
  EditNote as EditFieldIcon,
  FormatListNumbered as AutoNumberIcon,
  InboxOutlined as EmptyIcon,
  KeyboardArrowDown,
  Refresh as RefreshIcon,
  Restore as DiscardIcon,
  Save as SaveIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';
import {
  fmtDateDash, fmtDateIso, studentClassLabel, studentFullName, studentUsername,
} from './currentStudentsExport';

/* ───────────── Design Tokens ───────────── */
const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)';
const FONT = '11.5px';

const inputSx = (accent = '#4f46e5') => ({
  '& .MuiInputBase-root': { fontSize: FONT, borderRadius: R, bgcolor: '#fff', minHeight: 32, transition: 'all .16s ease' },
  '& .MuiInputBase-input': { fontSize: FONT, py: '5.5px !important', px: '9px !important' },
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
  username: '',
  class: '',
  section: '',
  studentType: '',
  gender: '',
  rollNumber: '',
  admissionNo: '',
  search: '',
};

/* ───────────── All Dynamic Editable Fields ───────────── */
const EDIT_FIELDS = [
  // Primary quick-edit fields matching reference order
  { key: 'rollNumber', label: 'Roll No', group: 'Primary', type: 'text', color: '#7c3aed', placeholder: 'Enter Roll No' },
  { key: 'class', label: 'Class', group: 'Primary', type: 'select', optionsKey: 'classes', color: '#0284c7' },
  { key: 'section', label: 'Section', group: 'Primary', type: 'select', optionsKey: 'sections', color: '#0d9488' },
  { key: 'name', label: 'Name', group: 'Primary', type: 'text', color: '#2563eb', placeholder: 'Enter Full Name' },
  { key: 'admissionNo', label: 'Admission No', group: 'Primary', type: 'text', color: '#4f46e5', placeholder: 'Admission No' },
  { key: 'registrationNo', label: 'Registration No', group: 'Primary', type: 'text', color: '#6366f1', placeholder: 'Registration No' },
  { key: 'smsNumber', label: 'SMS Number', group: 'Primary', type: 'text', color: '#059669', placeholder: '10-digit mobile' },
  { key: 'whatsappNumber', label: 'Whatsapp Number', group: 'Primary', type: 'text', color: '#16a34a', placeholder: 'WhatsApp number' },

  // Family & Contact
  { key: 'otherNumber', label: 'Other Number', group: 'Contact & Family', type: 'text', color: '#0284c7' },
  { key: 'fatherName', label: "Father's Name", group: 'Contact & Family', type: 'text', color: '#2563eb' },
  { key: 'motherName', label: "Mother's Name", group: 'Contact & Family', type: 'text', color: '#db2777' },
  { key: 'email', label: 'Email', group: 'Contact & Family', type: 'text', color: '#0d9488' },

  // Academic & Identity
  { key: 'username', label: 'Username', group: 'Identity & Academic', type: 'text', color: '#4f46e5' },
  { key: 'ledgerFolioNo', label: 'Ledger Folio No', group: 'Identity & Academic', type: 'text', color: '#6366f1' },
  { key: 'apaarId', label: 'Apaar ID', group: 'Identity & Academic', type: 'text', color: '#7c3aed' },
  { key: 'penNumber', label: 'PEN Number', group: 'Identity & Academic', type: 'text', color: '#d97706' },
  { key: 'biometricId', label: 'Biometric Id No', group: 'Identity & Academic', type: 'text', color: '#4f46e5' },
  { key: 'biometricShift', label: 'Biometric Shift', group: 'Identity & Academic', type: 'select', optionsKey: 'biometricShifts', color: '#0284c7' },
  { key: 'studentStatus', label: 'Student Status', group: 'Identity & Academic', type: 'select', optionsKey: 'studentStatuses', color: '#ea580c' },
  { key: 'admissionSession', label: 'Admission Session', group: 'Identity & Academic', type: 'select', optionsKey: 'sessions', color: '#4f46e5' },
  { key: 'admissionDate', label: 'Admission Date', group: 'Identity & Academic', type: 'date', color: '#0284c7' },

  // Personal & Demographic
  { key: 'house', label: 'House', group: 'Personal & Category', type: 'select', optionsKey: 'houses', color: '#7c3aed' },
  { key: 'studentType', label: 'Student Type', group: 'Personal & Category', type: 'select', optionsKey: 'studentTypes', color: '#d97706' },
  { key: 'gender', label: 'Gender', group: 'Personal & Category', type: 'select', optionsKey: 'genders', color: '#db2777' },
  { key: 'religion', label: 'Religion', group: 'Personal & Category', type: 'select', optionsKey: 'religions', color: '#059669' },
  { key: 'caste', label: 'Caste', group: 'Personal & Category', type: 'freeSelect', optionsKey: 'castes', color: '#0d9488' },
  { key: 'category', label: 'Category', group: 'Personal & Category', type: 'select', optionsKey: 'categories', color: '#4f46e5' },
  { key: 'dateOfBirth', label: 'Date of Birth', group: 'Personal & Category', type: 'date', color: '#db2777' },
  { key: 'disability', label: 'Disability', group: 'Personal & Category', type: 'select', optionsKey: 'disabilities', color: '#ea580c' },
  { key: 'bloodGroup', label: 'Blood Group', group: 'Personal & Category', type: 'select', optionsKey: 'bloodGroups', color: '#e11d48' },
  { key: 'aadharNumber', label: "Student's Aadhar No", group: 'Personal & Category', type: 'text', color: '#4f46e5' },
  { key: 'height', label: 'Height (cm)', group: 'Personal & Category', type: 'text', color: '#0284c7' },
  { key: 'weight', label: 'Weight (kg)', group: 'Personal & Category', type: 'text', color: '#059669' },

  // Transport, Hostel & Address
  { key: 'modeOfTransport', label: 'Mode of Transport', group: 'Transport & Address', type: 'select', optionsKey: 'transportModes', color: '#0284c7' },
  { key: 'pickupPoint', label: 'Stoppage Name', group: 'Transport & Address', type: 'select', optionsKey: 'stoppages', color: '#0d9488' },
  { key: 'hostelRoomType', label: 'Hostel Room Type', group: 'Transport & Address', type: 'select', optionsKey: 'hostelRoomTypes', color: '#7c3aed' },
  { key: 'address', label: 'Current Address', group: 'Transport & Address', type: 'text', color: '#059669' },
  { key: 'permanentAddress', label: 'Permanent Address', group: 'Transport & Address', type: 'text', color: '#0d9488' },
  { key: 'city', label: 'City', group: 'Transport & Address', type: 'text', color: '#0284c7' },
  { key: 'state', label: 'State', group: 'Transport & Address', type: 'text', color: '#4f46e5' },
  { key: 'pincode', label: 'PIN Code', group: 'Transport & Address', type: 'text', color: '#6366f1' },
  { key: 'additionalInfo', label: 'Additional Info', group: 'Transport & Address', type: 'text', color: '#64748b' },
  { key: 'healthAllergies', label: 'Health Allergies', group: 'Transport & Address', type: 'text', color: '#e11d48' },
  { key: 'recentMedicalIssues', label: 'Recent Medical Issues', group: 'Transport & Address', type: 'text', color: '#ea580c' },
];

const getFieldRawValue = (student, fieldKey) => {
  if (!student || !fieldKey) return '';
  if (fieldKey === 'name') return studentFullName(student);
  if (fieldKey === 'class') return typeof student.class === 'object' ? (student.class?._id || '') : (student.class || '');
  if (fieldKey === 'username') return studentUsername(student);
  if (fieldKey === 'smsNumber') return student.smsNumber || student.mobileNumber || '';
  if (fieldKey === 'otherNumber') return student.otherNumber || student.alternateMobileNumber || '';
  if (fieldKey === 'dateOfBirth') return fmtDateIso(student.dateOfBirth);
  if (fieldKey === 'admissionDate') return fmtDateIso(student.admissionDate);
  if (fieldKey === 'studentStatus') return student.studentStatus || (student.isDisabled ? 'DROPOUT' : 'CURRENTLY STUDYING');
  if (fieldKey === 'studentType') return student.studentType || 'None';
  return String(student[fieldKey] ?? '');
};

const getFieldDisplayValue = (student, fieldKey) => {
  if (!student || !fieldKey) return '';
  if (fieldKey === 'class') return studentClassLabel(student);
  if (fieldKey === 'dateOfBirth') return fmtDateDash(student.dateOfBirth);
  if (fieldKey === 'admissionDate') return fmtDateDash(student.admissionDate);
  return getFieldRawValue(student, fieldKey);
};

/* ───────────── Compact Searchable Dropdown ───────────── */
function CompactSelect({ options = [], value = '', onChange, placeholder, accent = '#4f46e5', freeSolo = false, disabled = false }) {
  const norm = useMemo(() => (options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o)), [options]);
  const selected = useMemo(() => {
    const found = norm.find((o) => String(o.value) === String(value));
    if (found) return found;
    if (freeSolo && value) return { value: String(value), label: String(value) };
    return null;
  }, [norm, value, freeSolo]);

  return (
    <Autocomplete
      size="small"
      fullWidth
      freeSolo={freeSolo}
      disabled={disabled}
      options={norm}
      value={selected}
      popupIcon={<KeyboardArrowDown sx={{ fontSize: 15, color: accent }} />}
      getOptionLabel={(o) => (typeof o === 'string' ? o : (o?.label || ''))}
      isOptionEqualToValue={(o, v) => String(o?.value) === String(v?.value)}
      onChange={(_, val) => {
        if (typeof val === 'string') onChange(val);
        else onChange(val ? val.value : '');
      }}
      onInputChange={freeSolo ? (_, newInput, reason) => { if (reason === 'input') onChange(newInput); } : undefined}
      noOptionsText={<Typography sx={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', py: 0.8 }}>No Data</Typography>}
      slotProps={{
        paper: {
          elevation: 4,
          sx: {
            borderRadius: R, mt: 0.3, border: `1px solid ${accent}33`,
            '& .MuiAutocomplete-option': {
              fontSize: FONT, py: 0.5, minHeight: 27,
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
  placeholder: PropTypes.string, accent: PropTypes.string, freeSolo: PropTypes.bool, disabled: PropTypes.bool,
};

/* ───────────── Inline Cell Editor ───────────── */
function FieldCellEditor({ fieldDef, options, value, onChange, onEnter, dirty, inputRef }) {
  const accent = dirty ? '#059669' : (fieldDef?.color || '#4f46e5');
  if (fieldDef.type === 'select' || fieldDef.type === 'freeSelect') {
    return (
      <Box sx={{
        minWidth: 165,
        '& .MuiOutlinedInput-notchedOutline': dirty ? { borderColor: '#10b981 !important', borderWidth: '1.5px !important' } : {},
        '& .MuiInputBase-root': dirty ? { bgcolor: '#ecfdf5 !important' } : {},
      }}>
        <CompactSelect
          options={options}
          value={value}
          onChange={onChange}
          placeholder={`Select ${fieldDef.label}`}
          accent={accent}
          freeSolo={fieldDef.type === 'freeSelect'}
        />
      </Box>
    );
  }
  return (
    <TextField
      fullWidth
      size="small"
      type={fieldDef.type === 'date' ? 'date' : 'text'}
      value={value}
      inputRef={inputRef}
      placeholder={fieldDef.placeholder || `Enter ${fieldDef.label}`}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onEnter?.();
        }
      }}
      sx={{
        minWidth: 165,
        ...inputSx(accent),
        '& .MuiInputBase-root': {
          fontSize: FONT, borderRadius: R, minHeight: 30,
          bgcolor: dirty ? '#ecfdf5' : '#fff',
        },
        '& .MuiOutlinedInput-notchedOutline': dirty ? { borderColor: '#10b981', borderWidth: 1.5 } : {},
      }}
    />
  );
}
FieldCellEditor.propTypes = {
  fieldDef: PropTypes.object.isRequired, options: PropTypes.array, value: PropTypes.string,
  onChange: PropTypes.func.isRequired, onEnter: PropTypes.func, dirty: PropTypes.bool, inputRef: PropTypes.func,
};

export default function AllStudentDetails() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [statusMode, setStatusMode] = useState('active');
  const [selectedFieldKey, setSelectedFieldKey] = useState('');

  const [students, setStudents] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [stats, setStats] = useState({ totalStudents: 0, activeStudents: 0, inactiveStudents: 0 });
  const [loading, setLoading] = useState(false);

  // Per-row drafts, saving state, recently saved indicator, bulk fill value
  const [drafts, setDrafts] = useState({});
  const [savingIds, setSavingIds] = useState(() => new Set());
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkFillValue, setBulkFillValue] = useState('');
  const [notice, setNotice] = useState(null);

  const rowInputRefs = useRef({});
  const selectedFieldKeyRef = useRef('');
  selectedFieldKeyRef.current = selectedFieldKey;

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

  const selectedField = useMemo(
    () => EDIT_FIELDS.find((f) => f.key === selectedFieldKey) || null,
    [selectedFieldKey]
  );

  // Dynamic options map backed 100% by DB dropdown-options
  const dynamicOptionsMap = useMemo(() => ({
    classes: (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })),
    sections: (dropdownOptions.sections || []).map((s) => s.name),
    sessions: dropdownOptions.sessions || [],
    studentStatuses: dropdownOptions.studentStatuses || ['CURRENTLY STUDYING', 'DROPOUT', 'PASSOUT'],
    biometricShifts: dropdownOptions.biometricShifts || [],
    categories: dropdownOptions.categories || [],
    religions: dropdownOptions.religions || [],
    castes: dropdownOptions.castes || [],
    houses: dropdownOptions.houses || [],
    disabilities: dropdownOptions.disabilities || [],
    stoppages: dropdownOptions.stoppages || [],
    hostelRoomTypes: dropdownOptions.hostelRoomTypes || [],
    studentTypes: ['None', ...(dropdownOptions.studentTypes || [])],
    transportModes: dropdownOptions.transportModes || [],
    bloodGroups: dropdownOptions.bloodGroups || [],
    genders: ['Male', 'Female', 'Other'],
  }), [dropdownOptions]);

  const activeFieldOptions = useMemo(
    () => (selectedField?.optionsKey ? (dynamicOptionsMap[selectedField.optionsKey] || []) : []),
    [selectedField, dynamicOptionsMap]
  );

  // Rebuild draft map whenever student list or selected Edit Field changes
  const initDraftsForList = useCallback((list, fieldKey) => {
    if (!fieldKey) {
      setDrafts({});
      return;
    }
    const next = {};
    list.forEach((s) => {
      next[s._id] = getFieldRawValue(s, fieldKey);
    });
    setDrafts(next);
  }, []);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const raw = { ...appliedFilters, statusMode, page: 1, limit: 5000, sortBy: 'createdAt', sortOrder: 'desc' };
      const params = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined));
      const res = await axios.get('/api/students/all', { params });
      const list = res.data?.data || [];
      setStudents(list);
      setTotalCount(res.data?.pagination?.total || list.length);
      setSavedIds(new Set());
      initDraftsForList(list, selectedFieldKeyRef.current);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, statusMode, initDraftsForList, notify]);

  useEffect(() => {
    if (!hasSearched) return;
    loadStudents();
  }, [hasSearched, searchTrigger, loadStudents]);

  const handleFieldChange = (newFieldKey) => {
    setSelectedFieldKey(newFieldKey);
    setBulkFillValue('');
    setSavedIds(new Set());
    initDraftsForList(students, newFieldKey);
  };

  const handleSearch = (e) => {
    e?.preventDefault?.();
    setAppliedFilters({ ...filters });
    setHasSearched(true);
    setSearchTrigger((n) => n + 1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setHasSearched(false);
    setStudents([]);
    setTotalCount(0);
    setDrafts({});
    setSavedIds(new Set());
    setBulkFillValue('');
  };

  const switchStatusMode = (nextMode) => {
    if (nextMode === statusMode) return;
    setStatusMode(nextMode);
    if (hasSearched) {
      setSearchTrigger((n) => n + 1);
    } else {
      setStudents([]);
      setTotalCount(0);
    }
  };

  // Detect modified rows
  const dirtyRows = useMemo(() => {
    if (!selectedFieldKey) return [];
    return students.filter((s) => {
      const curr = getFieldRawValue(s, selectedFieldKey);
      const draft = drafts[s._id] ?? curr;
      return String(draft).trim() !== String(curr).trim();
    });
  }, [students, selectedFieldKey, drafts]);

  const dirtyIdSet = useMemo(() => new Set(dirtyRows.map((s) => s._id)), [dirtyRows]);

  const handleSaveRow = async (student, rowIdx) => {
    if (!selectedFieldKey) return;
    const newVal = drafts[student._id] ?? '';
    const currVal = getFieldRawValue(student, selectedFieldKey);
    if (String(newVal).trim() === String(currVal).trim()) return;

    setSavingIds((prev) => new Set(prev).add(student._id));
    try {
      const res = await axios.patch(`/api/students/${student._id}/field`, {
        field: selectedFieldKey,
        value: newVal,
      });
      const updatedDoc = res.data?.data;
      if (updatedDoc) {
        setStudents((prev) => prev.map((s) => (s._id === updatedDoc._id ? updatedDoc : s)));
        setDrafts((prev) => ({ ...prev, [updatedDoc._id]: getFieldRawValue(updatedDoc, selectedFieldKey) }));
      }
      setSavedIds((prev) => new Set(prev).add(student._id));
      if (selectedFieldKey === 'studentStatus') loadStats();
      notify(`${studentFullName(student)} — ${selectedField.label} updated`);

      // Smooth keyboard flow: focus next row input if Enter triggered
      if (typeof rowIdx === 'number' && students[rowIdx + 1]) {
        const nextEl = rowInputRefs.current[students[rowIdx + 1]._id];
        if (nextEl && typeof nextEl.focus === 'function') nextEl.focus();
      }
    } catch (err) {
      notify(err.response?.data?.message || `Failed to update ${selectedField.label}`, 'error');
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(student._id);
        return next;
      });
    }
  };

  const handleSaveAllChanged = async () => {
    if (!selectedFieldKey || !dirtyRows.length) return;
    setBulkSaving(true);
    try {
      const updates = dirtyRows.map((s) => ({ id: s._id, value: drafts[s._id] ?? '' }));
      const res = await axios.patch('/api/students/bulk-field', {
        field: selectedFieldKey,
        updates,
      });
      const updatedMap = new Map((res.data?.updated || []).map((u) => [u._id, u]));
      if (updatedMap.size) {
        setStudents((prev) => prev.map((s) => updatedMap.get(s._id) || s));
        setDrafts((prev) => {
          const next = { ...prev };
          updatedMap.forEach((doc, id) => { next[id] = getFieldRawValue(doc, selectedFieldKey); });
          return next;
        });
        setSavedIds((prev) => {
          const next = new Set(prev);
          updatedMap.forEach((_, id) => next.add(id));
          return next;
        });
      }
      if (selectedFieldKey === 'studentStatus') loadStats();
      notify(res.data?.message || `Updated ${updatedMap.size} student(s)`, res.data?.failedCount ? 'warning' : 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Bulk save failed', 'error');
    } finally {
      setBulkSaving(false);
    }
  };

  const handleApplyBulkFill = () => {
    if (!selectedFieldKey || !students.length) return;
    const next = {};
    students.forEach((s) => { next[s._id] = bulkFillValue; });
    setDrafts(next);
    notify(`Filled "${bulkFillValue || '(blank)'}" for ${students.length} rows — click Save All Changed to persist`, 'info');
  };

  const handleAutoNumberRolls = () => {
    if (selectedFieldKey !== 'rollNumber' || !students.length) return;
    const next = {};
    students.forEach((s, i) => { next[s._id] = String(i + 1); });
    setDrafts(next);
    notify(`Auto-numbered Roll No 1 to ${students.length} — click Save All Changed to save`, 'info');
  };

  const handleDiscardAll = () => {
    initDraftsForList(students, selectedFieldKey);
    notify('Unsaved edits discarded', 'info');
  };

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.0, px: 0.85,
    whiteSpace: 'nowrap', letterSpacing: 0.4, textTransform: 'uppercase',
    borderBottom: '2px solid #818cf8',
    borderRight: '1px solid rgba(255,255,255,0.09)',
    background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
    '&:last-of-type': { borderRight: 0 },
  };
  const tdSx = {
    fontSize: FONT, py: 0.5, px: 0.85, borderColor: '#edf2f7',
    color: '#1e293b', verticalAlign: 'middle',
  };

  const visibleColCount = selectedField ? 10 : 7;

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
                  MANAGE STUDENT ALL DETAILS
                </Typography>
                <Chip size="small" label={
                  hasSearched
                    ? (statusMode === 'active' ? `Active (${totalCount})` : `Inactive (${totalCount})`)
                    : (statusMode === 'active' ? 'Active Mode · Search to Load' : 'Inactive Mode · Search to Load')
                }
                  sx={{
                    height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px',
                    bgcolor: statusMode === 'active' ? '#dcfce7' : '#fee2e2',
                    color: statusMode === 'active' ? '#15803d' : '#b91c1c',
                  }} />
                {selectedField ? (
                  <Chip size="small" icon={<EditFieldIcon sx={{ fontSize: '12px !important', color: '#fff !important' }} />}
                    label={`Editing: ${selectedField.label}`}
                    sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: selectedField.color, color: '#fff' }} />
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Search students, choose any field in &ldquo;Edit Field&rdquo; to update inline row-by-row or bulk-save all changes at once
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center">
            <Tooltip title="Refresh">
              <IconButton size="small" onClick={() => { loadStats(); if (hasSearched) loadStudents(); }}
                sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
              </IconButton>
            </Tooltip>
            <Button size="small" variant="contained" disableElevation
              onClick={() => switchStatusMode(statusMode === 'active' ? 'inactive' : 'active')}
              sx={{
                ...btnSx,
                background: statusMode === 'active' ? 'linear-gradient(135deg, #f97316, #ea580c)' : 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: statusMode === 'active' ? '0 3px 10px rgba(234,88,12,0.26)' : '0 3px 10px rgba(5,150,105,0.26)',
              }}>
              {statusMode === 'active' ? `INACTIVE (${stats.inactiveStudents || 0})` : `ACTIVE (${stats.activeStudents || 0})`}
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
          {/* ═══════════ FILTER BAR + EDIT FIELD SELECTOR ═══════════ */}
          <Box component="form" onSubmit={handleSearch} sx={{
            p: 1.4, mb: 1.4, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #6366f1',
          }}>
            <GridRowFilters
              filters={filters}
              setFilters={setFilters}
              dynamicOptionsMap={dynamicOptionsMap}
              selectedField={selectedField}
              onFieldChange={handleFieldChange}
              hasSearched={hasSearched}
              onReset={handleReset}
            />
          </Box>

          {/* ═══════════ SMART BULK EDIT POWER BAR (WHEN FIELD SELECTED & STUDENTS LOADED) ═══════════ */}
          {selectedField && hasSearched && students.length > 0 ? (
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ md: 'center' }}
              spacing={1}
              sx={{
                mb: 1.3, px: 1.4, py: 0.9, borderRadius: R,
                background: 'linear-gradient(90deg, #eef2ff 0%, #f0f9ff 52%, #ecfdf5 100%)',
                border: `1px solid ${dirtyRows.length ? '#6ee7b7' : '#c7d2fe'}`,
                borderLeft: `3.5px solid ${dirtyRows.length ? '#059669' : selectedField.color}`,
              }}
            >
              {/* Bulk Fill All + Auto-Number */}
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Stack direction="row" spacing={0.45} alignItems="center">
                  <AutoFillIcon sx={{ fontSize: 15, color: selectedField.color }} />
                  <Typography sx={{ fontSize: '10.5px', fontWeight: 800, color: '#334155', whiteSpace: 'nowrap' }}>
                    Bulk Fill ({selectedField.label}):
                  </Typography>
                </Stack>
                <Box sx={{ width: 185 }}>
                  <FieldCellEditor
                    fieldDef={selectedField}
                    options={activeFieldOptions}
                    value={bulkFillValue}
                    onChange={setBulkFillValue}
                    dirty={false}
                  />
                </Box>
                <Button size="small" variant="outlined" onClick={handleApplyBulkFill}
                  sx={{ ...btnSx, py: 0.4, color: '#4338ca', borderColor: '#a5b4fc', bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                  Apply to All ({students.length})
                </Button>
                {selectedField.key === 'rollNumber' ? (
                  <Button size="small" variant="outlined" startIcon={<AutoNumberIcon sx={{ fontSize: 14 }} />}
                    onClick={handleAutoNumberRolls}
                    sx={{ ...btnSx, py: 0.4, color: '#7c3aed', borderColor: '#c4b5fd', bgcolor: '#fff', '&:hover': { bgcolor: '#f5f3ff' } }}>
                    Auto 1–{students.length}
                  </Button>
                ) : null}
              </Stack>

              {/* Save All Changed / Discard */}
              <Stack direction="row" spacing={0.8} alignItems="center" flexShrink={0}>
                {dirtyRows.length > 0 ? (
                  <>
                    <Chip size="small" label={`${dirtyRows.length} Unsaved`}
                      sx={{ height: 22, fontSize: '10.5px', fontWeight: 800, bgcolor: '#fef3c7', color: '#b45309', border: '1px solid #fcd34d' }} />
                    <Button size="small" variant="outlined" disabled={bulkSaving}
                      startIcon={<DiscardIcon sx={{ fontSize: 13.5 }} />} onClick={handleDiscardAll}
                      sx={{ ...btnSx, py: 0.4, color: '#64748b', borderColor: '#cbd5e1', bgcolor: '#fff' }}>
                      Discard
                    </Button>
                    <Button size="small" variant="contained" disableElevation disabled={bulkSaving}
                      startIcon={bulkSaving ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <SaveAllIcon sx={{ fontSize: 14 }} />}
                      onClick={handleSaveAllChanged}
                      sx={{
                        ...btnSx, py: 0.45,
                        background: 'linear-gradient(135deg, #059669, #10b981)',
                        boxShadow: '0 3px 10px rgba(5,150,105,0.28)',
                        '&:hover': { background: 'linear-gradient(135deg, #047857, #059669)' },
                      }}>
                      Save All Changed ({dirtyRows.length})
                    </Button>
                  </>
                ) : (
                  <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                    Edit any row below &amp; press Enter or click Save
                  </Typography>
                )}
              </Stack>
            </Stack>
          ) : null}

          {/* ═══════════ STUDENT LIST & INLINE EDIT TABLE ═══════════ */}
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
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: selectedField ? 1020 : 760 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ ...thSx, width: 46, textAlign: 'center' }}>S.No</TableCell>
                    <TableCell sx={thSx}>Username</TableCell>
                    <TableCell sx={thSx}>Name</TableCell>
                    <TableCell sx={thSx}>Class</TableCell>
                    <TableCell sx={{ ...thSx, textAlign: 'center' }}>Section</TableCell>
                    <TableCell sx={thSx}>Admission No</TableCell>
                    <TableCell sx={thSx}>Father Name</TableCell>
                    {selectedField ? (
                      <>
                        <TableCell sx={{ ...thSx, background: 'linear-gradient(180deg, #0284c7 0%, #0369a1 100%)' }}>
                          Current {selectedField.label}
                        </TableCell>
                        <TableCell sx={{ ...thSx, background: 'linear-gradient(180deg, #059669 0%, #047857 100%)', minWidth: 190 }}>
                          New {selectedField.label}
                        </TableCell>
                        <TableCell sx={{
                          ...thSx, textAlign: 'center', width: 92, position: 'sticky', right: 0, zIndex: 4,
                          background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
                          boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.28)',
                        }}>
                          Action
                        </TableCell>
                      </>
                    ) : null}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {students.length ? students.map((s, idx) => {
                    const secTone = SECTION_PILL[s.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const name = studentFullName(s);
                    const uname = studentUsername(s);
                    const classLbl = studentClassLabel(s);
                    const isDirty = dirtyIdSet.has(s._id);
                    const isSaving = savingIds.has(s._id);
                    const wasSaved = savedIds.has(s._id) && !isDirty;
                    const rowBg = isDirty ? '#f0fdf4' : idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <TableRow key={s._id} hover sx={{
                        bgcolor: rowBg,
                        transition: 'background .15s ease, box-shadow .15s ease',
                        boxShadow: isDirty ? 'inset 3px 0 0 #10b981' : 'none',
                        '&:hover': {
                          bgcolor: isDirty ? '#dcfce7 !important' : '#eef2ff !important',
                          boxShadow: isDirty ? 'inset 3px 0 0 #059669' : 'inset 3px 0 0 #4f46e5',
                          '& .sticky-save-cell': { bgcolor: isDirty ? '#dcfce7' : '#eef2ff' },
                        },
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

                        <TableCell sx={{ ...tdSx, fontFamily: 'monospace', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                          {uname || <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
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

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap', color: '#334155', fontWeight: 500 }}>
                          {s.fatherName || <MutedDash />}
                        </TableCell>

                        {selectedField ? (
                          <>
                            {/* Current Field Value */}
                            <TableCell sx={{ ...tdSx, bgcolor: '#f0f9ff55', maxWidth: 210 }}>
                              <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#0369a1' }} noWrap
                                title={getFieldDisplayValue(s, selectedField.key)}>
                                {getFieldDisplayValue(s, selectedField.key) || <MutedDash />}
                              </Typography>
                            </TableCell>

                            {/* New Field Editable Control */}
                            <TableCell sx={{ ...tdSx, py: 0.45 }}>
                              <FieldCellEditor
                                fieldDef={selectedField}
                                options={activeFieldOptions}
                                value={drafts[s._id] ?? ''}
                                dirty={isDirty}
                                inputRef={(el) => { rowInputRefs.current[s._id] = el; }}
                                onChange={(val) => setDrafts((prev) => ({ ...prev, [s._id]: val }))}
                                onEnter={() => handleSaveRow(s, idx)}
                              />
                            </TableCell>

                            {/* Sticky Right Save Button */}
                            <TableCell className="sticky-save-cell" sx={{
                              ...tdSx, textAlign: 'center', whiteSpace: 'nowrap',
                              position: 'sticky', right: 0, zIndex: 2, bgcolor: rowBg,
                              borderLeft: '1px solid #eef2f7',
                              boxShadow: '-4px 0 10px -4px rgba(15,23,42,0.1)',
                            }}>
                              {wasSaved ? (
                                <Chip size="small" icon={<SavedIcon sx={{ fontSize: '12px !important', color: '#15803d !important' }} />}
                                  label="Saved"
                                  sx={{ height: 22, fontSize: '10px', fontWeight: 800, bgcolor: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }} />
                              ) : (
                                <Button
                                  size="small"
                                  variant={isDirty ? 'contained' : 'outlined'}
                                  disableElevation
                                  disabled={!isDirty || isSaving || bulkSaving}
                                  startIcon={isSaving ? <CircularProgress size={11} sx={{ color: '#fff' }} /> : <SaveIcon sx={{ fontSize: 12.5 }} />}
                                  onClick={() => handleSaveRow(s, idx)}
                                  sx={{
                                    ...btnSx, px: 1.1, py: 0.3, minWidth: 66, fontSize: '10.5px',
                                    ...(isDirty
                                      ? {
                                        background: 'linear-gradient(135deg, #059669, #10b981)',
                                        color: '#fff',
                                        boxShadow: '0 2px 8px rgba(5,150,105,0.28)',
                                        '&:hover': { background: 'linear-gradient(135deg, #047857, #059669)' },
                                      }
                                      : { color: '#94a3b8', borderColor: '#e2e8f0', bgcolor: '#f8fafc' }),
                                  }}
                                >
                                  Save
                                </Button>
                              )}
                            </TableCell>
                          </>
                        ) : null}
                      </TableRow>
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
                            : 'Select filter field(s) or click Search to load students, then pick an Edit Field'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>

            {/* Compact Footer Summary (No Pagination) */}
            {hasSearched && totalCount > 0 ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center"
                sx={{ px: 1.4, py: 0.75, bgcolor: '#fafbff', borderTop: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                  {selectedField
                    ? `Editing "${selectedField.label}" · Press Enter in a text field to save & move to the next student`
                    : 'Select any field in "Edit Field" above to edit student details inline'}
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing all {students.length} student{students.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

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

/* ───────────── Extracted Filter + Edit Field Grid ───────────── */
function GridRowFilters({ filters, setFilters, dynamicOptionsMap, selectedField, onFieldChange, hasSearched, onReset }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 1.05, alignItems: 'center' }}>
      <TextField fullWidth size="small" placeholder="Username" value={filters.username}
        onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))} sx={inputSx('#6366f1')} />

      <CompactSelect options={dynamicOptionsMap.classes} value={filters.class} placeholder="Class" accent="#0284c7"
        onChange={(v) => setFilters((p) => ({ ...p, class: v }))} />

      <CompactSelect options={dynamicOptionsMap.sections} value={filters.section} placeholder="Section" accent="#0d9488"
        onChange={(v) => setFilters((p) => ({ ...p, section: v }))} />

      <CompactSelect options={dynamicOptionsMap.studentTypes} value={filters.studentType} placeholder="Student Type" accent="#d97706"
        onChange={(v) => setFilters((p) => ({ ...p, studentType: v }))} />

      <CompactSelect options={dynamicOptionsMap.genders} value={filters.gender} placeholder="Gender" accent="#db2777"
        onChange={(v) => setFilters((p) => ({ ...p, gender: v }))} />

      <TextField fullWidth size="small" placeholder="Roll No." value={filters.rollNumber}
        onChange={(e) => setFilters((p) => ({ ...p, rollNumber: e.target.value }))} sx={inputSx('#7c3aed')} />

      {/* Row 2 */}
      <TextField fullWidth size="small" placeholder="Admission No." value={filters.admissionNo}
        onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))} sx={inputSx('#6366f1')} />

      <TextField fullWidth size="small" placeholder="Search name, father, contact…" value={filters.search}
        onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))} sx={inputSx('#0284c7')}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: '#64748b' }} /></InputAdornment> }} />

      <Stack direction="row" spacing={0.65}>
        <Button type="submit" fullWidth size="small" variant="contained" disableElevation startIcon={<SearchIcon sx={{ fontSize: 14 }} />}
          sx={{
            ...btnSx, height: 32,
            background: 'linear-gradient(135deg, #f97316, #ea580c)',
            boxShadow: '0 3px 10px rgba(234,88,12,0.24)',
            '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
          }}>
          Search
        </Button>
        {hasSearched || Object.values(filters).some(Boolean) ? (
          <Tooltip title="Reset filters & clear list">
            <IconButton size="small" onClick={onReset} sx={{ border: '1px solid #cbd5e1', borderRadius: R, bgcolor: '#fff' }}>
              <ClearIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>

      {/* Edit Field Dropdown spanning 2–3 cols */}
      <Stack direction="row" spacing={0.8} alignItems="center" sx={{ gridColumn: { xs: 'span 2', sm: 'span 3', md: 'span 3' } }}>
        <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 0.4 }}>
          <EditFieldIcon sx={{ fontSize: 15, color: '#ea580c' }} />
          Edit Field:
        </Typography>
        <Box sx={{ flex: 1, minWidth: 180 }}>
          <Autocomplete
            size="small"
            fullWidth
            options={EDIT_FIELDS}
            groupBy={(o) => o.group}
            value={selectedField}
            popupIcon={<KeyboardArrowDown sx={{ fontSize: 16, color: '#ea580c' }} />}
            getOptionLabel={(o) => o?.label || ''}
            isOptionEqualToValue={(o, v) => o?.key === v?.key}
            onChange={(_, val) => onFieldChange(val ? val.key : '')}
            slotProps={{
              paper: {
                elevation: 5,
                sx: {
                  borderRadius: R, mt: 0.3, border: '1px solid #fed7aa', maxHeight: 340,
                  '& .MuiAutocomplete-groupLabel': {
                    fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5,
                    color: '#4f46e5', bgcolor: '#f5f3ff', lineHeight: '24px',
                  },
                  '& .MuiAutocomplete-option': {
                    fontSize: FONT, py: 0.5, minHeight: 28,
                    '&[aria-selected="true"]': { bgcolor: '#fff7ed !important', color: '#ea580c', fontWeight: 800 },
                  },
                },
              },
            }}
            renderInput={(params) => (
              <TextField {...params} placeholder="Select field to edit (Roll No, Class, Name, Mobile…)" sx={inputSx('#ea580c')} />
            )}
          />
        </Box>
      </Stack>
    </Box>
  );
}
GridRowFilters.propTypes = {
  filters: PropTypes.object.isRequired,
  setFilters: PropTypes.func.isRequired,
  dynamicOptionsMap: PropTypes.object.isRequired,
  selectedField: PropTypes.object,
  onFieldChange: PropTypes.func.isRequired,
  hasSearched: PropTypes.bool,
  onReset: PropTypes.func.isRequired,
};
