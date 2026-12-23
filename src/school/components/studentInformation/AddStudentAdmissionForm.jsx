import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Avatar, Box, Button, Checkbox, Chip, CircularProgress,
  FormControlLabel, Grid, IconButton, LinearProgress, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  AutoAwesome, Badge as BadgeIcon, CameraAlt, CheckCircle, HealthAndSafety, Home as HomeIcon,
  InboxOutlined, KeyboardArrowDown, Person as PersonIcon, RestartAlt, Save, School as SchoolIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  addStudent, clearLoginCredentials, clearMessages, fetchDropdownOptions, updateStudent,
} from '../../../state/studentAdmissionSlice';
import LoginDetailsDialog from './LoginDetailsDialog';

/* ───────────── Colorful Compact Theme Tokens ───────────── */
const R = '4px';
const RAINBOW = 'linear-gradient(90deg, #6366f1, #0ea5e9, #10b981, #f59e0b, #ec4899, #f97316)';
const SECTIONS = {
  identity: { id: 'sec-identity', label: '1. Identity', c: '#6366f1', soft: '#eef2ff', border: '#c7d2fe', grad: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  academic: { id: 'sec-academic', label: '2. Class & Contact', c: '#0284c7', soft: '#f0f9ff', border: '#bae6fd', grad: 'linear-gradient(135deg,#0284c7,#0d9488)' },
  personal: { id: 'sec-personal', label: '3. Personal & Facilities', c: '#db2777', soft: '#fdf2f8', border: '#fbcfe8', grad: 'linear-gradient(135deg,#db2777,#f97316)' },
  address: { id: 'sec-address', label: '4. Address & Health', c: '#059669', soft: '#ecfdf5', border: '#a7f3d0', grad: 'linear-gradient(135deg,#059669,#14b8a6)' },
};

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const toDateStr = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '');

const calcAge = (dob) => {
  if (!dob) return '';
  const b = new Date(dob);
  if (Number.isNaN(b.getTime())) return '';
  const now = new Date();
  let y = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) y -= 1;
  return y >= 0 && y < 100 ? `${y} yrs` : '';
};

const calcBmi = (heightCm, weightKg) => {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h < 40 || w < 5) return '';
  const bmi = w / ((h / 100) ** 2);
  return Number.isFinite(bmi) ? `BMI ${bmi.toFixed(1)}` : '';
};

const withCurrent = (list = [], current = '') => {
  const clean = String(current || '').trim();
  if (!clean || list.some((x) => String(x).toLowerCase() === clean.toLowerCase())) return list;
  return [clean, ...list];
};

const inputSx = (accent = '#6366f1', mutedBg = false) => ({
  '& .MuiInputBase-root': {
    fontSize: '11.5px',
    borderRadius: R,
    backgroundColor: mutedBg ? '#f8fafc' : '#fff',
    transition: 'all 0.2s ease',
    minHeight: 33,
  },
  '& .MuiInputBase-input': {
    fontSize: '11.5px',
    py: '6.5px !important',
    px: '10px !important',
  },
  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
    py: '1px',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dbe2ea' },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: `${accent}99` },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: accent, borderWidth: 1.5 },
  '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 2.5px ${accent}1c`, backgroundColor: '#fff' },
  '& .MuiOutlinedInput-root.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: '#ef4444' },
  '& .MuiFormHelperText-root': { fontSize: '10px', mx: 0.3, mt: 0.3, color: '#64748b' },
  '& .MuiFormHelperText-root.Mui-error': { color: '#dc2626', fontWeight: 600 },
});

const labelSx = { fontSize: '11px', fontWeight: 700, color: '#334155', mb: 0.4, display: 'flex', alignItems: 'center', gap: 0.5 };

function FieldLabel({ text, required, hint, color }) {
  return (
    <Typography component="label" sx={labelSx}>
      {required ? <Box component="span" sx={{ color: '#ef4444', fontWeight: 800 }}>*</Box> : null}
      <span>{text}</span>
      {hint ? (
        <Box component="span" sx={{ fontSize: '10px', fontWeight: 600, color: color || '#64748b', ml: 0.4 }}>
          {hint}
        </Box>
      ) : null}
    </Typography>
  );
}
FieldLabel.propTypes = { text: PropTypes.string.isRequired, required: PropTypes.bool, hint: PropTypes.string, color: PropTypes.string };

function SectionHeader({ id, icon: Icon, title, subtitle, tone }) {
  return (
    <Stack id={id} direction="row" alignItems="center" spacing={1} sx={{
      px: 1.3, py: 0.75, mb: 1.4, borderRadius: R, scrollMarginTop: 18,
      background: `linear-gradient(90deg, ${tone.soft}, #ffffff)`,
      borderLeft: `3.5px solid ${tone.c}`,
      borderTop: `1px solid ${tone.border}`,
      borderRight: `1px solid ${tone.border}`,
      borderBottom: `1px solid ${tone.border}`,
    }}>
      <Box sx={{ width: 24, height: 24, borderRadius: R, display: 'grid', placeItems: 'center', background: tone.grad, color: '#fff', flexShrink: 0 }}>
        <Icon sx={{ fontSize: 14 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: '11.5px', fontWeight: 800, color: tone.c, textTransform: 'uppercase', letterSpacing: 0.4, lineHeight: 1.15 }}>
          {title}
        </Typography>
        {subtitle ? <Typography sx={{ fontSize: '10px', color: '#64748b' }}>{subtitle}</Typography> : null}
      </Box>
    </Stack>
  );
}
SectionHeader.propTypes = { id: PropTypes.string, icon: PropTypes.elementType.isRequired, title: PropTypes.string.isRequired, subtitle: PropTypes.string, tone: PropTypes.object.isRequired };

/* ───────────── Reusable Searchable Select with "No Data" Empty State ───────────── */
function SmartSelect({
  options = [], value = '', onChange, placeholder = 'Select', accent = '#6366f1',
  disabled = false, clearable = true, freeSolo = false, error = '', mutedBg = false, emptyHint = 'No Data',
  getOptionLabel, isOptionEqualToValue,
}) {
  const normalizedOptions = useMemo(
    () => (options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
    [options],
  );
  const selectedObj = useMemo(() => {
    if (!value) return null;
    const hit = normalizedOptions.find((o) => String(o.value) === String(value) || String(o.label) === String(value));
    if (hit) return hit;
    return freeSolo ? String(value) : { value, label: String(value) };
  }, [normalizedOptions, value, freeSolo]);

  return (
    <Autocomplete
      size="small"
      fullWidth
      freeSolo={freeSolo}
      disabled={disabled}
      disableClearable={!clearable || !value}
      options={normalizedOptions}
      value={selectedObj}
      popupIcon={<KeyboardArrowDown sx={{ fontSize: 17, color: disabled ? '#cbd5e1' : accent }} />}
      getOptionLabel={getOptionLabel || ((o) => (typeof o === 'string' ? o : o?.label || ''))}
      isOptionEqualToValue={isOptionEqualToValue || ((o, v) => (typeof v === 'string' ? o?.value === v || o?.label === v : String(o?.value) === String(v?.value)))}
      onChange={(_, val) => {
        if (val === null || val === undefined) { onChange(''); return; }
        if (typeof val === 'string') { onChange(val); return; }
        onChange(val.value ?? val.label ?? '');
      }}
      onInputChange={(_, val, reason) => {
        if (freeSolo && reason === 'input') onChange(val);
      }}
      noOptionsText={
        <Box sx={{ py: 2, textAlign: 'center', color: '#94a3b8' }}>
          <InboxOutlined sx={{ fontSize: 30, color: '#cbd5e1', mb: 0.4 }} />
          <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>{emptyHint}</Typography>
        </Box>
      }
      slotProps={{
        paper: {
          elevation: 4,
          sx: {
            borderRadius: R, mt: 0.4, border: `1px solid ${accent}33`,
            '& .MuiAutocomplete-listbox': { py: 0.5, maxHeight: 220 },
            '& .MuiAutocomplete-option': {
              fontSize: '11.5px', py: 0.65, px: 1.4, minHeight: 30,
              '&[aria-selected="true"]': { bgcolor: `${accent}14 !important`, color: accent, fontWeight: 700 },
              '&.Mui-focused': { bgcolor: `${accent}0d` },
            },
          },
        },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          error={Boolean(error)}
          helperText={error || undefined}
          sx={inputSx(accent, mutedBg)}
        />
      )}
    />
  );
}
SmartSelect.propTypes = {
  options: PropTypes.array, value: PropTypes.any, onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string, accent: PropTypes.string, disabled: PropTypes.bool,
  clearable: PropTypes.bool, freeSolo: PropTypes.bool, error: PropTypes.string,
  mutedBg: PropTypes.bool, emptyHint: PropTypes.string,
  getOptionLabel: PropTypes.func, isOptionEqualToValue: PropTypes.func,
};

const buildInitialForm = (opts = {}, student = null) => {
  const seq = opts?.sequence || {};
  if (student) {
    const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
    return {
      username: student.username || '',
      admissionSession: student.admissionSession || opts.currentSession || '',
      studentStatus: student.studentStatus || opts.studentStatuses?.[0] || 'CURRENTLY STUDYING',
      admissionNo: student.admissionNo || '',
      apaarId: student.apaarId || '',
      penNumber: student.penNumber || '',
      registrationNo: student.registrationNo || '',
      ledgerFolioNo: student.ledgerFolioNo || '',
      biometricId: student.biometricId || '',
      biometricShift: student.biometricShift || '',
      name: fullName,
      class: student.class?._id || student.class || '',
      section: student.section || '',
      rollNumber: student.rollNumber ?? '0',
      whatsappNumber: student.whatsappNumber || student.mobileNumber || '',
      smsNumber: student.smsNumber || student.mobileNumber || '',
      otherNumber: student.otherNumber || student.alternateMobileNumber || '',
      fatherName: student.fatherName || '',
      motherName: student.motherName || '',
      email: student.email || '',
      house: student.house || '',
      studentType: student.studentType && student.studentType !== 'None' ? student.studentType : '',
      gender: student.gender || '',
      nationality: student.nationality || 'Indian',
      religion: student.religion || '',
      caste: student.caste || '',
      category: student.category || '',
      dateOfBirth: toDateStr(student.dateOfBirth),
      pickupPoint: student.pickupPoint || '',
      disability: student.disability || '',
      hostelRoomType: student.hostelRoomType || '',
      modeOfTransport: student.modeOfTransport || 'Self',
      bloodGroup: student.bloodGroup || '',
      aadharNumber: student.aadharNumber || '',
      height: student.height || '',
      weight: student.weight || '',
      admissionDate: toDateStr(student.admissionDate) || todayStr(),
      address: student.address || '',
      city: student.city || '',
      state: student.state || '',
      country: student.country || 'India',
      pincode: student.pincode || '',
      permanentAddress: student.permanentAddress || '',
      additionalInfo: student.additionalInfo || '',
      healthAllergies: student.healthAllergies || '',
      recentMedicalIssues: student.recentMedicalIssues || '',
      photo: student.photo || '',
      status: student.status || 'Active',
    };
  }
  return {
    username: seq.nextUsername || '',
    admissionSession: opts.currentSession || opts.sessions?.[0] || '',
    studentStatus: opts.studentStatuses?.[0] || 'CURRENTLY STUDYING',
    admissionNo: seq.nextAdmissionNo || '',
    apaarId: '',
    penNumber: '',
    registrationNo: '',
    ledgerFolioNo: '',
    biometricId: seq.nextBiometricId || '',
    biometricShift: '',
    name: '',
    class: '',
    section: '',
    rollNumber: '0',
    whatsappNumber: '',
    smsNumber: '',
    otherNumber: '',
    fatherName: '',
    motherName: '',
    email: '',
    house: '',
    studentType: '',
    gender: '',
    nationality: 'Indian',
    religion: '',
    caste: '',
    category: '',
    dateOfBirth: '',
    pickupPoint: '',
    disability: '',
    hostelRoomType: '',
    modeOfTransport: 'Self',
    bloodGroup: '',
    aadharNumber: '',
    height: '',
    weight: '',
    admissionDate: todayStr(),
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    permanentAddress: '',
    additionalInfo: '',
    healthAllergies: '',
    recentMedicalIssues: '',
    photo: '',
    status: 'Active',
  };
};

export default function AddStudentAdmissionForm({ student = null, mode = 'add', onSuccess, onCancel }) {
  const dispatch = useDispatch();
  const { dropdownOptions, submitLoading, error, successMsg, loginCredentials } = useSelector((s) => s.studentAdmission);
  const isEdit = mode === 'edit' && Boolean(student?._id);
  const isView = mode === 'view' && Boolean(student?._id);

  const [form, setForm] = useState(() => buildInitialForm(dropdownOptions, student));
  const [sameAddress, setSameAddress] = useState(false);
  const [localError, setLocalError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [rollHint, setRollHint] = useState('');
  const [saveAndNew, setSaveAndNew] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [bioTouched, setBioTouched] = useState(false);
  const initializedRef = useRef(false);
  const photoRef = useRef(null);

  useEffect(() => {
    dispatch(fetchDropdownOptions());
    return () => { dispatch(clearMessages()); };
  }, [dispatch]);

  // Keep auto-sequences & DB defaults synced when dropdownOptions arrive
  useEffect(() => {
    if (student) {
      setForm(buildInitialForm(dropdownOptions, student));
      setSameAddress(Boolean(student.address && student.address === student.permanentAddress));
      setBioTouched(true);
      setFieldErrors({});
      return;
    }
    if (dropdownOptions?.sequence) {
      if (!initializedRef.current) {
        initializedRef.current = true;
        setForm(buildInitialForm(dropdownOptions, null));
      } else {
        setForm((prev) => ({
          ...prev,
          username: prev.username || dropdownOptions.sequence.nextUsername || '',
          admissionNo: prev.admissionNo || dropdownOptions.sequence.nextAdmissionNo || '',
          biometricId: prev.biometricId || dropdownOptions.sequence.nextBiometricId || '',
          admissionSession: prev.admissionSession || dropdownOptions.currentSession || dropdownOptions.sessions?.[0] || '',
        }));
      }
    }
  }, [dropdownOptions, student]);

  // Dynamically suggest next roll number when class & section change
  useEffect(() => {
    if (isEdit || isView || !form.class) { setRollHint(''); return; }
    let active = true;
    axios.get('/api/students/next-roll', { params: { classId: form.class, section: form.section } })
      .then((res) => {
        if (!active) return;
        const nextRoll = res.data?.data?.nextRoll || '1';
        setRollHint(`Next roll: ${nextRoll}`);
        setForm((prev) => (prev.rollNumber === '' || prev.rollNumber === '0' ? { ...prev, rollNumber: nextRoll } : prev));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [form.class, form.section, isEdit, isView]);

  useEffect(() => {
    if (loginCredentials) setLoginModalOpen(true);
  }, [loginCredentials]);

  const setVal = useCallback((key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === 'address' && sameAddress) next.permanentAddress = val;
      if (key === 'admissionNo' && !isEdit && !bioTouched) next.biometricId = val;
      if (key === 'pickupPoint' && val && ['Self', 'Walking', 'Parent Drop', ''].includes(prev.modeOfTransport)) {
        next.modeOfTransport = 'School Bus';
      }
      if (key === 'studentStatus') {
        next.status = ['DROPOUT', 'PASSOUT'].includes(String(val).toUpperCase()) ? 'Inactive' : 'Active';
      }
      return next;
    });
    if (key === 'biometricId') setBioTouched(true);
    setFieldErrors((p) => (p[key] ? { ...p, [key]: '' } : p));
    setLocalError('');
  }, [sameAddress, isEdit, bioTouched]);

  const setField = useCallback((key) => (e) => {
    setVal(key, e?.target ? e.target.value : e);
  }, [setVal]);

  const handleSameAddress = (checked) => {
    setSameAddress(checked);
    if (checked) setForm((p) => ({ ...p, permanentAddress: p.address }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setLocalError('Please choose a valid image file for student photo.'); return; }
    if (file.size > 2 * 1024 * 1024) { setLocalError('Student photo must be 2 MB or smaller.'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm((p) => ({ ...p, photo: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const applyAutoSequences = () => {
    const seq = dropdownOptions?.sequence || {};
    setBioTouched(false);
    setForm((p) => ({
      ...p,
      username: seq.nextUsername || p.username,
      admissionNo: seq.nextAdmissionNo || p.admissionNo,
      biometricId: seq.nextBiometricId || p.biometricId,
    }));
  };

  const handleReset = () => {
    setLocalError('');
    setFieldErrors({});
    setSameAddress(false);
    setBioTouched(isEdit);
    setForm(buildInitialForm(dropdownOptions, isEdit ? student : null));
  };

  const jumpTo = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const requiredFilled = useMemo(() => {
    const req = [form.username, form.admissionSession, form.studentStatus, form.admissionNo, form.name, form.class, form.section];
    return req.filter((v) => String(v || '').trim() !== '').length;
  }, [form.username, form.admissionSession, form.studentStatus, form.admissionNo, form.name, form.class, form.section]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isView) return;
    setLocalError('');

    const errs = {};
    if (!form.username.trim()) errs.username = 'Username is required';
    if (!form.admissionSession) errs.admissionSession = 'Select admission session';
    if (!form.studentStatus) errs.studentStatus = 'Select student status';
    if (!form.admissionNo.trim()) errs.admissionNo = 'Admission No. is required';
    if (!form.name.trim()) errs.name = 'Student name is required';
    if (!form.class) errs.class = 'Select class';
    if (!form.section) errs.section = 'Select section';
    if (form.aadharNumber && !/^\d{12}$/.test(form.aadharNumber.replace(/\s+/g, ''))) {
      errs.aadharNumber = 'Aadhar must be 12 digits';
    }
    if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
      errs.pincode = 'PIN must be 6 digits';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address';
    }

    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      setLocalError(`Please fix ${Object.keys(errs).length} required/invalid field(s) highlighted below.`);
      const firstKey = Object.keys(errs)[0];
      const secId = ['username', 'admissionSession', 'studentStatus', 'admissionNo'].includes(firstKey)
        ? SECTIONS.identity.id
        : ['name', 'class', 'section', 'email'].includes(firstKey)
          ? SECTIONS.academic.id
          : firstKey === 'aadharNumber'
            ? SECTIONS.personal.id
            : SECTIONS.address.id;
      jumpTo(secId);
      return;
    }

    const parts = form.name.trim().split(/\s+/);
    const payload = {
      ...form,
      firstName: parts[0] || form.name.trim(),
      lastName: parts.slice(1).join(' '),
      studentType: form.studentType || 'None',
      aadharNumber: form.aadharNumber.replace(/\s+/g, ''),
      mobileNumber: form.smsNumber || form.whatsappNumber || '',
      alternateMobileNumber: form.otherNumber || '',
      transportEnabled: Boolean(form.pickupPoint) || !['Self', 'Walking', 'Parent Drop', ''].includes(form.modeOfTransport),
      hostelEnabled: Boolean(form.hostelRoomType) || /hostel/i.test(form.studentType || ''),
    };

    try {
      if (isEdit) {
        const res = await dispatch(updateStudent({ id: student._id, data: payload })).unwrap();
        onSuccess?.(res?.data, 'edit');
      } else {
        const res = await dispatch(addStudent(payload)).unwrap();
        const freshOpts = await dispatch(fetchDropdownOptions()).unwrap();
        setBioTouched(false);
        setFieldErrors({});
        setSameAddress(false);
        setRollHint('');
        setForm(buildInitialForm(freshOpts, null));
        if (!saveAndNew) onSuccess?.(res?.data, 'add');
      }
    } catch (err) {
      setLocalError(typeof err === 'string' ? err : err?.message || 'Unable to save student admission.');
    }
  };

  const opts = dropdownOptions || {};
  const seq = opts.sequence || {};
  const classOptions = useMemo(() => (opts.classes || []).map((c) => ({ value: c._id, label: c.name })), [opts.classes]);
  const sectionOptions = useMemo(() => withCurrent((opts.sections || []).map((s) => s.name), form.section), [opts.sections, form.section]);
  const sessions = withCurrent(opts.sessions || [], form.admissionSession);
  const studentStatuses = withCurrent(opts.studentStatuses || ['CURRENTLY STUDYING', 'DROPOUT', 'PASSOUT'], form.studentStatus);
  const biometricShifts = withCurrent(opts.biometricShifts || [], form.biometricShift);
  const houses = withCurrent(opts.houses || [], form.house);
  const studentTypes = withCurrent(opts.studentTypes || [], form.studentType);
  const religions = withCurrent(opts.religions || [], form.religion);
  const categories = withCurrent(opts.categories || [], form.category);
  const stoppages = withCurrent(opts.stoppages || [], form.pickupPoint);
  const disabilities = withCurrent(opts.disabilities || [], form.disability);
  const hostelRoomTypes = withCurrent(opts.hostelRoomTypes || [], form.hostelRoomType);
  const transportModes = opts.transportModes || ['Self', 'School Bus', 'School Van', 'Parent Drop', 'Auto / Rickshaw', 'Walking', 'Public Transport'];
  const bloodGroups = opts.bloodGroups || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const ageLabel = useMemo(() => calcAge(form.dateOfBirth), [form.dateOfBirth]);
  const bmiLabel = useMemo(() => calcBmi(form.height, form.weight), [form.height, form.weight]);
  const transportActive = !['Self', 'Walking', 'Parent Drop', ''].includes(form.modeOfTransport);
  const reqPct = Math.round((requiredFilled / 7) * 100);

  return (
    // Gap parent page (tabs wale wrapper) se aata hai, yaha extra gap nahi
    <Box>
      <Paper elevation={0} sx={{
        width: '100%', borderRadius: R, overflow: 'hidden',
        border: '1px solid #e2e8f0', boxShadow: '0 6px 28px rgba(99, 102, 241, 0.09)', bgcolor: '#fff',
      }}>
        {/* Colorful Rainbow Top Accent */}
        <Box sx={{ height: 4, background: RAINBOW }} />

        {/* Header */}
        <Box sx={{
          px: { xs: 1.6, sm: 2.4 }, py: 1.3,
          background: 'linear-gradient(90deg, #fff7ed 0%, #fdf2f8 45%, #eef2ff 100%)',
          borderBottom: '1px solid #e2e8f0',
        }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={1.2}>
            <Stack direction="row" spacing={1.3} alignItems="center">
              <Box sx={{ position: 'relative' }}>
                <Avatar src={form.photo || undefined} sx={{
                  width: 40, height: 40, fontSize: '14px', fontWeight: 800,
                  background: 'linear-gradient(135deg, #f97316, #ec4899)',
                  border: '2px solid #fff', boxShadow: '0 3px 10px rgba(236,72,153,0.28)',
                }}>
                  {(form.name || 'S').charAt(0).toUpperCase()}
                </Avatar>
                {!isView ? (
                  <Tooltip title="Upload Student Photo (max 2 MB)">
                    <IconButton size="small" onClick={() => photoRef.current?.click()} sx={{
                      position: 'absolute', bottom: -4, right: -4, width: 20, height: 20,
                      bgcolor: '#6366f1', color: '#fff', border: '1.5px solid #fff',
                      '&:hover': { bgcolor: '#4f46e5' },
                    }}>
                      <CameraAlt sx={{ fontSize: 11 }} />
                    </IconButton>
                  </Tooltip>
                ) : null}
                <input ref={photoRef} type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </Box>
              <Box>
                <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography sx={{
                    fontSize: '13.5px', fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase',
                    background: 'linear-gradient(90deg, #ea580c, #db2777, #6366f1)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>
                    {isView ? 'VIEW STUDENT' : isEdit ? 'EDIT STUDENT' : 'ADD STUDENT'}
                  </Typography>
                  {opts.schoolName ? (
                    <Chip size="small" label={opts.schoolName}
                      sx={{ height: 18, fontSize: '9.5px', fontWeight: 700, bgcolor: '#fff', color: '#4f46e5', border: '1px solid #c7d2fe' }} />
                  ) : null}
                  <Chip size="small" label={`Required ${requiredFilled}/7`}
                    sx={{
                      height: 18, fontSize: '9.5px', fontWeight: 800,
                      bgcolor: requiredFilled === 7 ? '#dcfce7' : '#fef3c7',
                      color: requiredFilled === 7 ? '#15803d' : '#b45309',
                    }} />
                </Stack>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.2 }}>
                  Searchable dynamic dropdowns from database · Auto-sequenced School Username, Admission No. &amp; Biometric ID
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap>
              {!isEdit && !isView ? (
                <Tooltip title="Refill next auto-generated Username, Admission No. & Biometric ID">
                  <Button size="small" variant="outlined" startIcon={<AutoAwesome sx={{ fontSize: 13 }} />} onClick={applyAutoSequences}
                    sx={{ textTransform: 'none', fontSize: '10.5px', fontWeight: 700, borderRadius: R, py: 0.35, color: '#6366f1', borderColor: '#c7d2fe', bgcolor: '#eef2ff' }}>
                    Auto Fill IDs
                  </Button>
                </Tooltip>
              ) : null}
              {!isView ? (
                <Button size="small" variant="outlined" startIcon={<RestartAlt sx={{ fontSize: 13 }} />} onClick={handleReset}
                  sx={{ textTransform: 'none', fontSize: '10.5px', fontWeight: 700, borderRadius: R, py: 0.35, color: '#64748b', borderColor: '#cbd5e1', bgcolor: '#fff' }}>
                  Reset
                </Button>
              ) : null}
            </Stack>
          </Stack>

          {/* Compact Quick-Jump Section Bar + Progress */}
          <Stack direction="row" spacing={0.7} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1.1 }}>
            {Object.values(SECTIONS).map((sec) => (
              <Chip
                key={sec.id}
                size="small"
                clickable
                label={sec.label}
                onClick={() => jumpTo(sec.id)}
                sx={{
                  height: 21, fontSize: '10px', fontWeight: 700, borderRadius: '3px',
                  bgcolor: sec.soft, color: sec.c, border: `1px solid ${sec.border}`,
                  '&:hover': { bgcolor: sec.c, color: '#fff' },
                }}
              />
            ))}
          </Stack>
        </Box>
        <LinearProgress variant="determinate" value={reqPct}
          sx={{ height: 2.5, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { background: reqPct === 100 ? '#16a34a' : RAINBOW } }} />

        {/* Form Body */}
        <Box component="form" onSubmit={handleSubmit} sx={{ p: { xs: 1.6, sm: 2.4 } }}>
          {(localError || error) ? (
            <Alert severity="error" sx={{ mb: 1.6, fontSize: '11.5px', borderRadius: R, py: 0.4 }}>
              {localError || error}
            </Alert>
          ) : null}
          {successMsg ? (
            <Alert severity="success" icon={<CheckCircle fontSize="small" />} sx={{ mb: 1.6, fontSize: '11.5px', borderRadius: R, py: 0.4 }}>
              {successMsg}
            </Alert>
          ) : null}

          {/* ═══════════ 1. ADMISSION & IDENTITY DETAILS ═══════════ */}
          <SectionHeader id={SECTIONS.identity.id} icon={BadgeIcon} title="Admission & Identity Details" subtitle="Auto-sequenced IDs, session, status & biometric registration" tone={SECTIONS.identity} />
          <Grid container spacing={1.4} sx={{ mb: 2.2 }}>
            {/* Row 1 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Username" required hint={seq.lastUsername ? `(Last: ${seq.lastUsername})` : (seq.schoolPrefix ? `(Prefix: ${seq.schoolPrefix})` : '')} color="#6366f1" />
              <TextField fullWidth size="small" placeholder={seq.nextUsername || 'Username'} value={form.username}
                onChange={setField('username')} disabled={isView} error={Boolean(fieldErrors.username)}
                helperText={fieldErrors.username || undefined} sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Student Admission Session" required />
              <SmartSelect options={sessions} value={form.admissionSession} onChange={(v) => setVal('admissionSession', v)}
                placeholder="Select Session" accent={SECTIONS.identity.c} disabled={isView} clearable={false}
                error={fieldErrors.admissionSession} emptyHint="No Data" />
            </Grid>

            {/* Row 2 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Student Status" required />
              <SmartSelect options={studentStatuses} value={form.studentStatus} onChange={(v) => setVal('studentStatus', v)}
                placeholder="Student Status" accent={SECTIONS.identity.c} disabled={isView} clearable={false}
                error={fieldErrors.studentStatus} emptyHint="No Data" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Admission No." required />
              <TextField fullWidth size="small" placeholder={seq.nextAdmissionNo || 'Admission No.'} value={form.admissionNo}
                onChange={setField('admissionNo')} disabled={isView} error={Boolean(fieldErrors.admissionNo)}
                helperText={fieldErrors.admissionNo || (seq.lastAdmissionNo ? `Last Admission No. ${seq.lastAdmissionNo}` : '')}
                sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Apaar ID" />
              <TextField fullWidth size="small" placeholder="Apaar ID" value={form.apaarId} onChange={setField('apaarId')}
                disabled={isView} sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="PEN Number" />
              <TextField fullWidth size="small" placeholder="PEN Number" value={form.penNumber} onChange={setField('penNumber')}
                disabled={isView} sx={inputSx(SECTIONS.identity.c)} />
            </Grid>

            {/* Row 3 */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Registration No." />
              <TextField fullWidth size="small" placeholder="Registration No." value={form.registrationNo} onChange={setField('registrationNo')}
                disabled={isView} sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Ledger Folio No." />
              <TextField fullWidth size="small" placeholder="Ledger Folio No." value={form.ledgerFolioNo} onChange={setField('ledgerFolioNo')}
                disabled={isView} sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Biometric Id No." />
              <TextField fullWidth size="small" placeholder={seq.nextBiometricId || 'Biometric Id No.'} value={form.biometricId}
                onChange={setField('biometricId')} disabled={isView}
                helperText={seq.lastBiometricId ? `Last Biometric No. ${seq.lastBiometricId}` : ''}
                sx={inputSx(SECTIONS.identity.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Biometric Shift" />
              <SmartSelect options={biometricShifts} value={form.biometricShift} onChange={(v) => setVal('biometricShift', v)}
                placeholder="Biometric Shift" accent={SECTIONS.identity.c} disabled={isView} emptyHint="No Data" />
            </Grid>
          </Grid>

          {/* ═══════════ 2. ACADEMIC & PARENT CONTACT DETAILS ═══════════ */}
          <SectionHeader id={SECTIONS.academic.id} icon={SchoolIcon} title="Student, Class & Contact Details" subtitle="Class placement, roll number, WhatsApp / SMS & parent information" tone={SECTIONS.academic} />
          <Grid container spacing={1.4} sx={{ mb: 2.2 }}>
            {/* Row 4 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Name" required />
              <TextField fullWidth size="small" placeholder="Enter student full name" value={form.name}
                onChange={setField('name')} disabled={isView} error={Boolean(fieldErrors.name)}
                helperText={fieldErrors.name || undefined} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Select Class" required />
              <SmartSelect options={classOptions} value={form.class} onChange={(v) => setVal('class', v)}
                placeholder="Class" accent={SECTIONS.academic.c} disabled={isView} clearable={false}
                error={fieldErrors.class} emptyHint="No Data" />
            </Grid>

            {/* Row 5 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Section" required />
              <SmartSelect options={sectionOptions} value={form.section} onChange={(v) => setVal('section', v)}
                placeholder="Section" accent={SECTIONS.academic.c} disabled={isView} clearable={false}
                error={fieldErrors.section} emptyHint="No Data" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Roll No." hint={rollHint ? `(${rollHint})` : ''} color="#0284c7" />
              <TextField fullWidth size="small" placeholder="0" value={form.rollNumber} onChange={setField('rollNumber')}
                disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>

            {/* Row 6 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Whatsapp Number" />
              <TextField fullWidth size="small" placeholder="0" value={form.whatsappNumber}
                onChange={setField('whatsappNumber')} disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <FieldLabel text="SMS Number" />
                {!isView && form.whatsappNumber && form.smsNumber !== form.whatsappNumber ? (
                  <Chip size="small" label="Copy WhatsApp" onClick={() => setVal('smsNumber', form.whatsappNumber)}
                    sx={{ height: 17, fontSize: '9.5px', fontWeight: 700, mb: 0.3, bgcolor: '#e0f2fe', color: '#0369a1', cursor: 'pointer' }} />
                ) : null}
              </Stack>
              <TextField fullWidth size="small" placeholder="Primary SMS number" value={form.smsNumber}
                onChange={setField('smsNumber')} disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>

            {/* Row 7 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Other Number" />
              <TextField fullWidth size="small" placeholder="Alternate contact number" value={form.otherNumber}
                onChange={setField('otherNumber')} disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Father's Name" />
              <TextField fullWidth size="small" placeholder="Father's full name" value={form.fatherName}
                onChange={setField('fatherName')} disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>

            {/* Row 8 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Mother's Name" />
              <TextField fullWidth size="small" placeholder="Mother's full name" value={form.motherName}
                onChange={setField('motherName')} disabled={isView} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Email" />
              <TextField fullWidth size="small" type="email" placeholder="student@example.com" value={form.email}
                onChange={setField('email')} disabled={isView} error={Boolean(fieldErrors.email)}
                helperText={fieldErrors.email || undefined} sx={inputSx(SECTIONS.academic.c)} />
            </Grid>
          </Grid>

          {/* ═══════════ 3. PERSONAL, DEMOGRAPHIC, TRANSPORT & HOSTEL ═══════════ */}
          <SectionHeader id={SECTIONS.personal.id} icon={PersonIcon} title="Personal, Transport, Hostel & Physical Details" subtitle="House, student type, religion, category, transport stoppage, hostel & vitals" tone={SECTIONS.personal} />
          <Grid container spacing={1.4} sx={{ mb: 2.2 }}>
            {/* Row 9 (3 cols) */}
            <Grid item xs={12} sm={4}>
              <FieldLabel text="House" />
              <SmartSelect options={houses} value={form.house} onChange={(v) => setVal('house', v)}
                placeholder="House Name" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FieldLabel text="Student Type" />
              <SmartSelect options={studentTypes} value={form.studentType} onChange={(v) => setVal('studentType', v)}
                placeholder="None" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FieldLabel text="Gender" />
              <SmartSelect options={['Male', 'Female', 'Other']} value={form.gender} onChange={(v) => setVal('gender', v)}
                placeholder="Gender" accent={SECTIONS.personal.c} disabled={isView} />
            </Grid>

            {/* Row 10 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Nationality" />
              <TextField fullWidth size="small" placeholder="Nationality" value={form.nationality}
                onChange={setField('nationality')} disabled={isView} sx={inputSx(SECTIONS.personal.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Religion" />
              <SmartSelect options={religions} value={form.religion} onChange={(v) => setVal('religion', v)}
                placeholder="Religion Name" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>

            {/* Row 11 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Caste" />
              <TextField
                fullWidth
                size="small"
                placeholder="Caste"
                value={form.caste}
                onChange={(e) => setVal('caste', e.target.value)}
                disabled={isView}
                sx={inputSx(SECTIONS.personal.c)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Category" />
              <SmartSelect options={categories} value={form.category} onChange={(v) => setVal('category', v)}
                placeholder="Category" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>

            {/* Row 12 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Date of Birth" hint={ageLabel ? `(${ageLabel})` : ''} color="#db2777" />
              <TextField fullWidth size="small" type="date" value={form.dateOfBirth} onChange={setField('dateOfBirth')}
                disabled={isView} InputLabelProps={{ shrink: true }} sx={inputSx(SECTIONS.personal.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Stoppage Name" hint={transportActive ? '(Transport Active)' : ''} color="#0d9488" />
              <SmartSelect options={stoppages} value={form.pickupPoint} onChange={(v) => setVal('pickupPoint', v)}
                placeholder="Stoppage Name" accent={SECTIONS.personal.c} disabled={isView}
                mutedBg={!transportActive && !form.pickupPoint} emptyHint="No Data" />
            </Grid>

            {/* Row 13 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Disability" />
              <SmartSelect options={disabilities} value={form.disability} onChange={(v) => setVal('disability', v)}
                placeholder="Disability" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Hostel Room Type" />
              <SmartSelect options={hostelRoomTypes} value={form.hostelRoomType} onChange={(v) => setVal('hostelRoomType', v)}
                placeholder="Hostel Room Type" accent={SECTIONS.personal.c} disabled={isView} emptyHint="No Data" />
            </Grid>

            {/* Row 14 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Mode of Transport" />
              <SmartSelect options={transportModes} value={form.modeOfTransport} onChange={(v) => setVal('modeOfTransport', v || 'Self')}
                placeholder="Self" accent={SECTIONS.personal.c} disabled={isView} clearable={false}
                mutedBg={form.modeOfTransport === 'Self'} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Blood Group" />
              <SmartSelect options={bloodGroups} value={form.bloodGroup} onChange={(v) => setVal('bloodGroup', v)}
                placeholder="Blood Group" accent={SECTIONS.personal.c} disabled={isView} />
            </Grid>

            {/* Row 15 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Student's Aadhar No." />
              <TextField fullWidth size="small" placeholder="Student's Aadhar No." value={form.aadharNumber}
                onChange={setField('aadharNumber')} disabled={isView} inputProps={{ maxLength: 14 }}
                error={Boolean(fieldErrors.aadharNumber)} helperText={fieldErrors.aadharNumber || undefined}
                sx={inputSx(SECTIONS.personal.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Height(cm)" />
              <TextField fullWidth size="small" type="number" placeholder="Height" value={form.height}
                onChange={setField('height')} disabled={isView} sx={inputSx(SECTIONS.personal.c)} />
            </Grid>

            {/* Row 16 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Weight(kg)" hint={bmiLabel ? `(${bmiLabel})` : ''} color="#059669" />
              <TextField fullWidth size="small" type="number" placeholder="Weight" value={form.weight}
                onChange={setField('weight')} disabled={isView} sx={inputSx(SECTIONS.personal.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Admission Date." />
              <TextField fullWidth size="small" type="date" value={form.admissionDate} onChange={setField('admissionDate')}
                disabled={isView} InputLabelProps={{ shrink: true }} sx={inputSx(SECTIONS.personal.c)} />
            </Grid>
          </Grid>

          {/* ═══════════ 4. ADDRESS & MEDICAL INFORMATION ═══════════ */}
          <SectionHeader id={SECTIONS.address.id} icon={HomeIcon} title="Address & Medical Information" subtitle="Current & permanent address, PIN code, additional notes & health details" tone={SECTIONS.address} />
          <Grid container spacing={1.4} sx={{ mb: 2 }}>
            {/* Row 17 (6 + 3 + 3) */}
            <Grid item xs={12} md={6}>
              <FieldLabel text="Current Address" />
              <TextField fullWidth size="small" multiline minRows={2} placeholder="House no., street, locality"
                value={form.address} onChange={setField('address')} disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="City" />
              <TextField fullWidth size="small" placeholder="City" value={form.city} onChange={setField('city')}
                disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="State" />
              <TextField fullWidth size="small" placeholder="State" value={form.state} onChange={setField('state')}
                disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>

            {/* Row 18 (3 + 3 + 6) */}
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="Country" />
              <TextField fullWidth size="small" placeholder="India" value={form.country} onChange={setField('country')}
                disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FieldLabel text="PIN Code" />
              <TextField fullWidth size="small" placeholder="6-digit PIN" value={form.pincode} onChange={setField('pincode')}
                disabled={isView} inputProps={{ maxLength: 6 }} error={Boolean(fieldErrors.pincode)}
                helperText={fieldErrors.pincode || undefined} sx={inputSx(SECTIONS.address.c)} />
            </Grid>
            <Grid item xs={12} md={6}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <FieldLabel text="Permanent Address" />
                {!isView ? (
                  <FormControlLabel
                    sx={{ mr: 0, mb: 0.2 }}
                    control={<Checkbox size="small" checked={sameAddress} onChange={(e) => handleSameAddress(e.target.checked)} sx={{ p: 0.2, mr: 0.4 }} />}
                    label={<Typography sx={{ fontSize: '10px', fontWeight: 600, color: '#059669' }}>Same as Current Address</Typography>}
                  />
                ) : null}
              </Stack>
              <TextField fullWidth size="small" multiline minRows={2} placeholder="Permanent residential address"
                value={form.permanentAddress} onChange={setField('permanentAddress')} disabled={isView || sameAddress}
                sx={inputSx(SECTIONS.address.c)} />
            </Grid>

            {/* Row 19 */}
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Additional Info" />
              <TextField fullWidth size="small" multiline minRows={2} placeholder="Any extra notes about the student"
                value={form.additionalInfo} onChange={setField('additionalInfo')} disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldLabel text="Health Allergies" />
              <TextField fullWidth size="small" multiline minRows={2} placeholder="Food, medicine, or environmental allergies"
                value={form.healthAllergies} onChange={setField('healthAllergies')} disabled={isView} sx={inputSx(SECTIONS.address.c)} />
            </Grid>

            {/* Row 20 */}
            <Grid item xs={12} sm={6}>
              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.4 }}>
                <HealthAndSafety sx={{ fontSize: 13, color: '#e11d48' }} />
                <Typography component="label" sx={{ ...labelSx, mb: 0 }}>Recent Medical Issues</Typography>
              </Stack>
              <TextField fullWidth size="small" multiline minRows={2} placeholder="Recent surgeries, conditions, or medications"
                value={form.recentMedicalIssues} onChange={setField('recentMedicalIssues')} disabled={isView} sx={inputSx('#e11d48')} />
            </Grid>
          </Grid>

          {/* Footer Submit Bar */}
          {!isView ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }}
              spacing={1.2} sx={{ pt: 1.8, borderTop: '1px solid #e2e8f0' }}>
              {!isEdit ? (
                <FormControlLabel
                  control={<Checkbox size="small" checked={saveAndNew} onChange={(e) => setSaveAndNew(e.target.checked)} sx={{ p: 0.3, mr: 0.5 }} />}
                  label={<Typography sx={{ fontSize: '11px', color: '#475569', fontWeight: 600 }}>Stay on form to admit next student immediately</Typography>}
                />
              ) : <Box />}

              <Stack direction="row" spacing={1}>
                {onCancel ? (
                  <Button size="small" variant="outlined" onClick={onCancel} disabled={submitLoading}
                    sx={{ textTransform: 'none', fontSize: '11.5px', fontWeight: 700, borderRadius: R, px: 2, color: '#64748b', borderColor: '#cbd5e1' }}>
                    Cancel
                  </Button>
                ) : null}
                <Button type="submit" size="small" variant="contained" disableElevation disabled={submitLoading}
                  startIcon={submitLoading ? <CircularProgress size={13} color="inherit" /> : <Save sx={{ fontSize: 15 }} />}
                  sx={{
                    textTransform: 'none', fontSize: '12px', fontWeight: 700, borderRadius: R, px: 3.2, py: 0.85,
                    background: 'linear-gradient(135deg, #f97316, #ea580c)',
                    boxShadow: '0 4px 14px rgba(234, 88, 12, 0.32)',
                    '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                  }}>
                  {submitLoading ? 'Saving…' : isEdit ? 'Update Student' : 'Submit'}
                </Button>
              </Stack>
            </Stack>
          ) : null}
        </Box>
      </Paper>

      <LoginDetailsDialog
        open={loginModalOpen && Boolean(loginCredentials)}
        onClose={() => { setLoginModalOpen(false); dispatch(clearLoginCredentials()); }}
        studentName={loginCredentials?.studentName || form.name || ''}
        loginCredentials={loginCredentials}
      />
    </Box>
  );
}

AddStudentAdmissionForm.propTypes = {
  student: PropTypes.object,
  mode: PropTypes.oneOf(['add', 'edit', 'view']),
  onSuccess: PropTypes.func,
  onCancel: PropTypes.func,
};