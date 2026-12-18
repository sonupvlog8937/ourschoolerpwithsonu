import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, IconButton, InputAdornment, LinearProgress, Paper,
  Radio, RadioGroup, FormControlLabel, Slide, Snackbar, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  AutoStories as SubjectIcon,
  Close as ClearIcon,
  DoneAll as ApplyAllIcon,
  InfoOutlined as InfoIcon,
  KeyboardArrowDown,
  OpenInNew as LinkIcon,
  Refresh as RefreshIcon,
  Restore as DiscardIcon,
  Save as SaveIcon,
  Search as SearchIcon,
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
  px: 1.4, py: 0.55, whiteSpace: 'nowrap', transition: 'all .18s ease',
};

const SECTION_PILL = {
  A: { bg: '#ede9fe', fg: '#5b21b6' },
  B: { bg: '#e0f2fe', fg: '#0369a1' },
  C: { bg: '#d1fae5', fg: '#047857' },
  D: { bg: '#fef3c7', fg: '#b45309' },
  E: { bg: '#fce7f3', fg: '#be185d' },
};

const SUBJECT_TONE = (type) => (
  type === 'Optional'
    ? { bg: '#f5f3ff', fg: '#6d28d9', bd: '#ddd6fe', dot: '#7c3aed' }
    : { bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0', dot: '#10b981' }
);

const serializeKeys = (arr = []) =>
  [...new Set((arr || []).map((s) => String(s?.subjectName || s || '').trim().toLowerCase()).filter(Boolean))]
    .sort()
    .join('|');

const MutedDash = () => (
  <Typography component="span" sx={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 500 }}>—</Typography>
);

/* ───────────── Compact Searchable Single Dropdown ───────────── */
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

export default function AdditionalSubjectsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});

  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [studentQuery, setStudentQuery] = useState('');

  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [classInfo, setClassInfo] = useState(null);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  // Map studentId -> array of subject objects ({ subjectId, subjectName, type })
  const [drafts, setDrafts] = useState({});

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applySubjects, setApplySubjects] = useState([]);
  const [applyMode, setApplyMode] = useState('add'); // 'add' | 'replace' | 'clear'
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

  const fetchClassSheet = useCallback(async (cId, sec) => {
    if (!cId) {
      notify('Please select a class first.', 'warning');
      return;
    }
    setLoading(true);
    try {
      const params = { classId: cId };
      if (sec) params.section = sec;
      const res = await axios.get('/api/student-info/additional-subjects/class-sheet', { params });
      const payload = res.data?.data || {};
      const list = payload.students || [];
      setClassInfo(payload.classInfo || null);
      setAvailableSubjects(payload.availableSubjects || []);
      setStudents(list);

      const initialDrafts = {};
      list.forEach((st) => {
        initialDrafts[st._id] = st.additionalSubjects || [];
      });
      setDrafts(initialDrafts);
      setHasSearched(true);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load students for this class.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    fetchClassSheet(selectedClass, selectedSection);
  };

  // Client-side live filter ("Find a student")
  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      String(s.name || '').toLowerCase().includes(q)
      || String(s.admissionNo || '').toLowerCase().includes(q)
      || String(s.rollNumber || '').toLowerCase().includes(q)
      || String(s.section || '').toLowerCase().includes(q)
    );
  }, [students, studentQuery]);

  // Dirty / unsaved change tracking
  const dirtyStudents = useMemo(() => (
    students.filter((st) => serializeKeys(drafts[st._id] || []) !== serializeKeys(st.additionalSubjects || []))
  ), [students, drafts]);

  const dirtyIdSet = useMemo(() => new Set(dirtyStudents.map((s) => s._id)), [dirtyStudents]);

  // Live subject assignment counts for legend strip
  const subjectCounts = useMemo(() => {
    const map = {};
    students.forEach((st) => {
      (drafts[st._id] || []).forEach((sub) => {
        const k = String(sub.subjectName || '').trim().toLowerCase();
        if (k) map[k] = (map[k] || 0) + 1;
      });
    });
    return map;
  }, [students, drafts]);

  const assignedStudentCount = useMemo(
    () => students.filter((st) => (drafts[st._id] || []).length > 0).length,
    [students, drafts]
  );

  const handleRowChange = (studentId, newSubjectList) => {
    setDrafts((prev) => ({ ...prev, [studentId]: newSubjectList }));
  };

  const handleDiscardChanges = () => {
    const reset = {};
    students.forEach((st) => {
      reset[st._id] = st.additionalSubjects || [];
    });
    setDrafts(reset);
    notify('Unsaved changes discarded.', 'info');
  };

  const handleSaveChanges = async () => {
    if (!dirtyStudents.length) return;
    setSaving(true);
    try {
      const updates = dirtyStudents.map((st) => ({
        studentId: st._id,
        subjects: (drafts[st._id] || []).map((sub) => ({
          subjectId: sub.subjectId || null,
          subjectName: sub.subjectName,
          type: sub.type === 'Optional' ? 'Optional' : 'Additional',
        })),
      }));
      const res = await axios.put('/api/student-info/additional-subjects/bulk-save', {
        classId: classInfo?.id || selectedClass,
        updates,
      });
      // Commit saved values into baseline state
      setStudents((prev) => prev.map((st) => (
        dirtyIdSet.has(st._id)
          ? { ...st, additionalSubjects: drafts[st._id] || [] }
          : st
      )));
      notify(res.data?.message || `Saved changes for ${updates.length} student(s).`);
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmApplyAll = () => {
    if (applyMode !== 'clear' && !applySubjects.length) {
      notify('Please pick at least one subject to apply.', 'warning');
      return;
    }
    setDrafts((prev) => {
      const next = { ...prev };
      filteredStudents.forEach((st) => {
        if (applyMode === 'clear') {
          next[st._id] = [];
        } else if (applyMode === 'replace') {
          next[st._id] = [...applySubjects];
        } else {
          // merge without duplicates
          const existing = next[st._id] || [];
          const mergedMap = new Map();
          existing.forEach((s) => mergedMap.set(String(s.subjectName).toLowerCase(), s));
          applySubjects.forEach((s) => mergedMap.set(String(s.subjectName).toLowerCase(), s));
          next[st._id] = [...mergedMap.values()];
        }
      });
      return next;
    });
    setApplyModalOpen(false);
    setApplySubjects([]);
    notify(
      applyMode === 'clear'
        ? `Cleared subjects for ${filteredStudents.length} listed student(s) — click Save changes to persist.`
        : `Applied to ${filteredStudents.length} listed student(s) — click Save changes to persist.`,
      'info'
    );
  };

  const thSx = {
    fontSize: '9.8px', fontWeight: 800, color: '#f8fafc', py: 1.0, px: 1.0,
    whiteSpace: 'nowrap', letterSpacing: 0.4, textTransform: 'uppercase',
    borderBottom: '2px solid #818cf8',
    borderRight: '1px solid rgba(255,255,255,0.09)',
    background: 'linear-gradient(180deg, #4338ca 0%, #3730a3 100%)',
    '&:last-of-type': { borderRight: 0 },
  };
  const tdSx = {
    fontSize: FONT, py: 0.55, px: 1.0, borderColor: '#edf2f7',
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

        {/* ═══════════ COLORFUL HEADER ═══════════ */}
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }}
          spacing={1.2} sx={{ px: 2.2, py: 1.4, background: 'linear-gradient(90deg, #fff7ed 0%, #fdf2f8 48%, #eef2ff 100%)', borderBottom: '1px solid #e2e8f0' }}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ width: 5, height: 32, borderRadius: R, background: 'linear-gradient(180deg, #f97316, #ec4899, #6366f1)' }} />
            <Box>
              <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography sx={{
                  fontSize: '14px', fontWeight: 800, letterSpacing: 0.45, textTransform: 'uppercase',
                  background: 'linear-gradient(90deg, #ea580c, #db2777, #4f46e5)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  ASSIGN ADDITIONAL / OPTIONAL SUBJECTS
                </Typography>
                {hasSearched && classInfo ? (
                  <>
                    <Chip size="small" label={`Class: ${classInfo.name}${selectedSection ? ` (${selectedSection})` : ''}`}
                      sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }} />
                    <Chip size="small" label={`${assignedStudentCount}/${students.length} Assigned`}
                      sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }} />
                  </>
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Assign class-configured Optional &amp; Additional subjects from Exam System to individual students or in bulk
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.8} alignItems="center">
            {hasSearched ? (
              <Tooltip title="Reload class sheet">
                <IconButton size="small" onClick={() => fetchClassSheet(selectedClass, selectedSection)}
                  sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                  <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
                </IconButton>
              </Tooltip>
            ) : null}
            <Button size="small" variant="outlined" endIcon={<LinkIcon sx={{ fontSize: 13 }} />}
              onClick={() => navigate('/school/exam/system')}
              sx={{ ...btnSx, color: '#4338ca', borderColor: '#c7d2fe', bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
              Exam System Subject
            </Button>
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ FILTER & ACTION TOOLBAR (MATCHING REFERENCE) ═══════════ */}
          <Stack
            component="form"
            onSubmit={handleSearch}
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ md: 'center' }}
            spacing={1}
            sx={{
              p: 1.25, mb: 1.35, borderRadius: R,
              background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
              border: '1px solid #e2e8f0', borderLeft: '3.5px solid #f97316',
            }}
          >
            <Stack direction="row" spacing={0.9} alignItems="center" flexWrap="wrap" useFlexGap sx={{ flex: 1 }}>
              <Box sx={{ width: { xs: '100%', sm: 175 } }}>
                <CompactSelect options={classOptions} value={selectedClass} onChange={setSelectedClass}
                  placeholder="Select Class" accent="#4f46e5" />
              </Box>
              <Box sx={{ width: { xs: '100%', sm: 145 } }}>
                <CompactSelect options={sectionOptions} value={selectedSection} onChange={setSelectedSection}
                  placeholder="All sections" accent="#0d9488" />
              </Box>
              <Button type="submit" size="small" variant="contained" disableElevation disabled={loading}
                startIcon={loading ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <SearchIcon sx={{ fontSize: 14 }} />}
                sx={{
                  ...btnSx, height: 33, px: 1.8,
                  background: 'linear-gradient(135deg, #f97316, #ea580c)',
                  boxShadow: '0 3px 10px rgba(234,88,12,0.24)',
                  '&:hover': { background: 'linear-gradient(135deg, #ea580c, #c2410c)' },
                }}>
                Search
              </Button>

              <Box sx={{ width: { xs: '100%', sm: 205 } }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Find a student"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  sx={inputSx('#0284c7')}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {studentQuery ? (
                          <IconButton size="small" onClick={() => setStudentQuery('')} sx={{ p: 0.2 }}>
                            <ClearIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        ) : (
                          <SearchIcon sx={{ fontSize: 14, color: '#94a3b8' }} />
                        )}
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {hasSearched ? (
                <Button
                  size="small"
                  variant={availableSubjects.length && filteredStudents.length ? 'outlined' : 'contained'}
                  disableElevation
                  disabled={!availableSubjects.length || !filteredStudents.length}
                  startIcon={<ApplyAllIcon sx={{ fontSize: 14 }} />}
                  onClick={() => { setApplySubjects([]); setApplyMode('add'); setApplyModalOpen(true); }}
                  sx={{
                    ...btnSx, height: 33,
                    ...(availableSubjects.length && filteredStudents.length
                      ? { color: '#4f46e5', borderColor: '#a5b4fc', bgcolor: '#eef2ff', '&:hover': { bgcolor: '#e0e7ff', borderColor: '#6366f1' } }
                      : { bgcolor: '#f1f5f9', color: '#94a3b8' }),
                  }}
                >
                  Apply to all listed
                </Button>
              ) : null}
            </Stack>

            {/* Right: Discard + Save changes */}
            <Stack direction="row" spacing={0.75} alignItems="center" flexShrink={0}>
              {dirtyStudents.length > 0 ? (
                <Tooltip title="Discard unsaved changes">
                  <IconButton size="small" onClick={handleDiscardChanges} disabled={saving}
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
                onClick={handleSaveChanges}
                sx={{
                  ...btnSx, height: 33, px: 1.7,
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
                {dirtyStudents.length ? `Save changes (${dirtyStudents.length})` : 'Save changes'}
              </Button>
            </Stack>
          </Stack>

          {/* ═══════════ CONTEXTUAL INFO / CONFIGURED SUBJECTS BANNER ═══════════ */}
          {hasSearched && !loading && availableSubjects.length === 0 ? (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              spacing={1}
              sx={{
                mb: 1.4, px: 1.6, py: 1.15, borderRadius: R,
                bgcolor: '#e0f2fe', border: '1px solid #7dd3fc', borderLeft: '4px solid #0284c7',
              }}
            >
              <Stack direction="row" spacing={1.1} alignItems="flex-start">
                <InfoIcon sx={{ fontSize: 18, color: '#0284c7', mt: 0.15, flexShrink: 0 }} />
                <Box>
                  <Typography sx={{ fontSize: '11.5px', fontWeight: 800, color: '#0c4a6e' }}>
                    No optional or additional subjects are configured for this class.
                  </Typography>
                  <Typography sx={{ fontSize: '10.8px', color: '#0369a1', mt: 0.15 }}>
                    Set a subject&apos;s type to <b>Optional</b> or <b>Additional</b> on its exam system first, under Exam System Subject.
                  </Typography>
                </Box>
              </Stack>
              <Button size="small" variant="contained" disableElevation endIcon={<LinkIcon sx={{ fontSize: 13 }} />}
                onClick={() => navigate('/school/exam/system')}
                sx={{ ...btnSx, bgcolor: '#0284c7', color: '#fff', flexShrink: 0, '&:hover': { bgcolor: '#0369a1' } }}>
                Configure in Exam System
              </Button>
            </Stack>
          ) : null}

          {hasSearched && !loading && availableSubjects.length > 0 ? (
            <Stack
              direction="row"
              spacing={0.7}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{
                mb: 1.35, px: 1.4, py: 0.85, borderRadius: R,
                background: 'linear-gradient(90deg, #f5f3ff 0%, #f0f9ff 50%, #ecfdf5 100%)',
                border: '1px solid #ddd6fe',
              }}
            >
              <Stack direction="row" spacing={0.45} alignItems="center" sx={{ mr: 0.4 }}>
                <SubjectIcon sx={{ fontSize: 15, color: '#6d28d9' }} />
                <Typography sx={{ fontSize: '10px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: 0.4 }}>
                  Configured Subjects ({availableSubjects.length}):
                </Typography>
              </Stack>
              {availableSubjects.map((sub) => {
                const tone = SUBJECT_TONE(sub.type);
                const cnt = subjectCounts[sub.key] || 0;
                return (
                  <Chip
                    key={sub.key}
                    size="small"
                    icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: tone.dot, ml: '6px !important' }} />}
                    label={`${sub.subjectName} · ${sub.type} (${cnt})`}
                    sx={{
                      height: 21, fontSize: '10px', fontWeight: 700, borderRadius: '999px',
                      bgcolor: tone.bg, color: tone.fg, border: `1px solid ${tone.bd}`,
                    }}
                  />
                );
              })}
            </Stack>
          ) : null}

          {/* ═══════════ STUDENTS ASSIGNMENT TABLE (NO PAGINATION) ═══════════ */}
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
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: 740 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ ...thSx, width: 120 }}>Adm No</TableCell>
                    <TableCell sx={{ ...thSx, width: 82, textAlign: 'center' }}>Roll No</TableCell>
                    <TableCell sx={{ ...thSx, width: 220 }}>Name</TableCell>
                    <TableCell sx={{ ...thSx, width: 85, textAlign: 'center' }}>Section</TableCell>
                    <TableCell sx={thSx}>Additional / Optional Subjects</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {!hasSearched ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5.5, border: 0 }}>
                        <Typography sx={{ fontSize: '11.5px', fontWeight: 600, color: '#94a3b8' }}>
                          Choose a class and press Search.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : filteredStudents.length ? filteredStudents.map((st, idx) => {
                    const secTone = SECTION_PILL[st.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const isDirty = dirtyIdSet.has(st._id);
                    const rowSubjects = drafts[st._id] || [];
                    const rowBg = isDirty ? '#f0fdf4' : idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <TableRow key={st._id} hover sx={{
                        bgcolor: rowBg,
                        transition: 'background .15s ease, box-shadow .15s ease',
                        boxShadow: isDirty ? 'inset 3px 0 0 #10b981' : 'none',
                        '&:hover': {
                          bgcolor: isDirty ? '#dcfce7 !important' : '#eef2ff !important',
                          boxShadow: isDirty ? 'inset 3px 0 0 #059669' : 'inset 3px 0 0 #4f46e5',
                        },
                      }}>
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

                        <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                          {st.rollNumber ? (
                            <Box component="span" sx={{
                              display: 'inline-block', minWidth: 24, px: 0.55, py: '1px', borderRadius: '4px',
                              fontSize: '10.5px', fontWeight: 800, bgcolor: '#eef2ff', color: '#4338ca',
                            }}>
                              {st.rollNumber}
                            </Box>
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, whiteSpace: 'nowrap' }}>
                          <Stack direction="row" spacing={0.6} alignItems="center">
                            <Typography
                              onClick={() => navigate(`/school/students/admission/view/${st._id}`)}
                              sx={{
                                fontSize: FONT, fontWeight: 800, color: '#1d4ed8', cursor: 'pointer',
                                textTransform: 'uppercase', letterSpacing: 0.15,
                                '&:hover': { textDecoration: 'underline', color: '#4338ca' },
                              }}
                            >
                              {st.name}
                            </Typography>
                            {isDirty ? (
                              <Chip size="small" label="Modified" sx={{ height: 16, fontSize: '8.8px', fontWeight: 800, bgcolor: '#dcfce7', color: '#15803d' }} />
                            ) : null}
                          </Stack>
                        </TableCell>

                        <TableCell sx={{ ...tdSx, textAlign: 'center' }}>
                          {st.section ? (
                            <Chip size="small" label={st.section} sx={{
                              height: 20, minWidth: 24, fontSize: '10px', fontWeight: 800,
                              borderRadius: '4px', bgcolor: secTone.bg, color: secTone.fg,
                            }} />
                          ) : <MutedDash />}
                        </TableCell>

                        <TableCell sx={{ ...tdSx, py: 0.45 }}>
                          {availableSubjects.length === 0 ? (
                            <Box sx={{
                              px: 1.2, py: 0.55, borderRadius: R,
                              bgcolor: '#f1f5f9', border: '1px solid #e2e8f0', color: '#94a3b8',
                              fontSize: '11px', fontWeight: 500, userSelect: 'none',
                            }}>
                              No opt-in subjects for this class
                            </Box>
                          ) : (
                            <Autocomplete
                              multiple
                              size="small"
                              disableCloseOnSelect
                              options={availableSubjects}
                              value={rowSubjects}
                              getOptionLabel={(o) => o?.subjectName || ''}
                              isOptionEqualToValue={(o, v) =>
                                String(o?.subjectName || '').toLowerCase() === String(v?.subjectName || '').toLowerCase()
                              }
                              onChange={(_, val) => handleRowChange(st._id, val)}
                              renderOption={(props, option, { selected }) => {
                                const tone = SUBJECT_TONE(option.type);
                                return (
                                  <li {...props} key={option.key}>
                                    <Checkbox size="small" checked={selected} sx={{ p: 0.3, mr: 0.6, '&.Mui-checked': { color: tone.dot } }} />
                                    <Typography sx={{ fontSize: FONT, fontWeight: 600, flex: 1 }}>{option.subjectName}</Typography>
                                    <Chip size="small" label={option.type} sx={{
                                      height: 18, fontSize: '9px', fontWeight: 800,
                                      bgcolor: tone.bg, color: tone.fg, border: `1px solid ${tone.bd}`,
                                    }} />
                                  </li>
                                );
                              }}
                              renderTags={(tagValue, getTagProps) =>
                                tagValue.map((option, tagIdx) => {
                                  const tone = SUBJECT_TONE(option.type);
                                  const { key, ...tagProps } = getTagProps({ index: tagIdx });
                                  return (
                                    <Chip
                                      key={key}
                                      {...tagProps}
                                      size="small"
                                      label={`${option.subjectName} (${option.type === 'Optional' ? 'Opt' : 'Add'})`}
                                      sx={{
                                        height: 20, fontSize: '10px', fontWeight: 700, borderRadius: '4px',
                                        bgcolor: tone.bg, color: tone.fg, border: `1px solid ${tone.bd}`,
                                        '& .MuiChip-deleteIcon': { fontSize: 13, color: tone.fg },
                                      }}
                                    />
                                  );
                                })
                              }
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  placeholder={rowSubjects.length ? '' : 'Select optional / additional subjects…'}
                                  sx={{
                                    ...inputSx(isDirty ? '#059669' : '#6366f1'),
                                    '& .MuiInputBase-root': {
                                      fontSize: FONT, borderRadius: R, minHeight: 30, py: '2px !important',
                                      bgcolor: isDirty ? '#ecfdf5' : '#fff',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': isDirty ? { borderColor: '#10b981', borderWidth: 1.5 } : {},
                                  }}
                                />
                              )}
                            />
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 6, border: 0 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>
                          {students.length ? 'No students match your search filter.' : 'No active students found in this class.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : null}
                </TableBody>
              </Table>
            </Box>

            {/* Footer Summary Strip (No Pagination) */}
            {hasSearched && students.length > 0 ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center"
                sx={{ px: 1.4, py: 0.75, bgcolor: '#fafbff', borderTop: '1px solid #e2e8f0' }}>
                <Typography sx={{ fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                  {dirtyStudents.length
                    ? `${dirtyStudents.length} student(s) modified — click Save changes to update database`
                    : `${assignedStudentCount} of ${students.length} students have optional/additional subjects assigned`}
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing {filteredStudents.length} of {students.length} student{students.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

      {/* ═══════════ APPLY TO ALL LISTED MODAL ═══════════ */}
      <Dialog open={applyModalOpen} onClose={() => setApplyModalOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.2, bgcolor: '#fafbff', borderBottom: '1px solid #e2e8f0' }}>
          Apply to All Listed Students ({filteredStudents.length})
        </DialogTitle>
        <DialogContent sx={{ pt: 1.8 }}>
          <Typography sx={{ fontSize: FONT, color: '#475569', mb: 1.2 }}>
            Choose how to update Optional / Additional subjects for all <b>{filteredStudents.length}</b> currently listed students:
          </Typography>

          <RadioGroup row value={applyMode} onChange={(e) => setApplyMode(e.target.value)} sx={{ mb: 1.4 }}>
            <FormControlLabel value="add" control={<Radio size="small" />}
              label={<Typography sx={{ fontSize: FONT, fontWeight: 700 }}>Add to existing</Typography>} />
            <FormControlLabel value="replace" control={<Radio size="small" />}
              label={<Typography sx={{ fontSize: FONT, fontWeight: 700 }}>Replace existing</Typography>} />
            <FormControlLabel value="clear" control={<Radio size="small" color="error" />}
              label={<Typography sx={{ fontSize: FONT, fontWeight: 700, color: '#e11d48' }}>Clear all</Typography>} />
          </RadioGroup>

          {applyMode !== 'clear' ? (
            <>
              <Divider sx={{ mb: 1.4 }} />
              <Autocomplete
                multiple
                size="small"
                disableCloseOnSelect
                options={availableSubjects}
                value={applySubjects}
                getOptionLabel={(o) => o?.subjectName || ''}
                isOptionEqualToValue={(o, v) => o?.key === v?.key}
                onChange={(_, val) => setApplySubjects(val)}
                renderOption={(props, option, { selected }) => {
                  const tone = SUBJECT_TONE(option.type);
                  return (
                    <li {...props} key={option.key}>
                      <Checkbox size="small" checked={selected} sx={{ p: 0.3, mr: 0.6 }} />
                      <Typography sx={{ fontSize: FONT, fontWeight: 600, flex: 1 }}>{option.subjectName}</Typography>
                      <Chip size="small" label={option.type} sx={{ height: 18, fontSize: '9px', fontWeight: 800, bgcolor: tone.bg, color: tone.fg }} />
                    </li>
                  );
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select Optional / Additional subjects…" sx={inputSx('#4f46e5')} />
                )}
              />
            </>
          ) : (
            <Alert severity="warning" sx={{ fontSize: FONT, borderRadius: R }}>
              This will clear all assigned Optional / Additional subjects from the {filteredStudents.length} listed students (click <b>Save changes</b> afterward to commit).
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.2, borderTop: '1px solid #e2e8f0' }}>
          <Button size="small" onClick={() => setApplyModalOpen(false)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={handleConfirmApplyAll}
            sx={{
              ...btnSx,
              background: applyMode === 'clear'
                ? 'linear-gradient(135deg, #e11d48, #be123c)'
                : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            }}>
            {applyMode === 'clear' ? 'Clear Listed' : `Apply to ${filteredStudents.length} Students`}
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
