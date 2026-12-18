import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, IconButton, InputAdornment, LinearProgress,
  Paper, Slide, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow,
  TableSortLabel, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  ArrowForward as ArrowIcon,
  Close as ClearIcon,
  ContentCopy as CopyIcon,
  InboxOutlined as EmptyIcon,
  KeyboardArrowDown,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  TrendingUp as PromoteIcon,
  WhatsApp as WhatsAppIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchDropdownOptions } from '../../../state/studentAdmissionSlice';
import {
  studentClassLabel, studentContact, studentFullName, studentUsername,
} from './currentStudentsExport';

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
  session: '',
  class: '',
  section: '',
  username: '',
  admissionNo: '',
  rollNumber: '',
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

export default function PromotePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dropdownOptions = useSelector((s) => s.studentAdmission?.dropdownOptions || {});

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [toSession, setToSession] = useState('');
  const [toClass, setToClass] = useState('');
  const [toSection, setToSection] = useState('');

  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [students, setStudents] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, severity = 'success') => setNotice({ message, severity }), []);

  const defaultSession = useMemo(
    () => dropdownOptions.currentSession || dropdownOptions.defaultSession || dropdownOptions.sessions?.[0] || '',
    [dropdownOptions.currentSession, dropdownOptions.defaultSession, dropdownOptions.sessions]
  );

  useEffect(() => {
    dispatch(fetchDropdownOptions());
  }, [dispatch]);

  // Pre-select current active session in "From Session" once DB options load
  useEffect(() => {
    if (!defaultSession) return;
    setFilters((prev) => (prev.session ? prev : { ...prev, session: defaultSession }));
  }, [defaultSession]);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const serverSort = sortBy === 'class' ? 'createdAt' : sortBy;
      const raw = {
        ...appliedFilters,
        ...(appliedFilters.session && appliedFilters.session === defaultSession ? { includeUnassignedSession: 'true' } : {}),
        statusMode: 'active',
        studentStatus: 'CURRENTLY STUDYING',
        sortBy: serverSort,
        sortOrder,
        page: 1,
        limit: 5000,
      };
      const params = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== '' && v !== null && v !== undefined));
      const res = await axios.get('/api/students/all', { params });
      setStudents(res.data?.data || []);
      setSelectedIds(new Set());
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to load students', 'error');
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, defaultSession, sortBy, sortOrder, notify]);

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
    setSelectedIds(new Set());
    setAppliedFilters({ ...filters });
    setHasSearched(true);
    setSearchTrigger((n) => n + 1);
  };

  const handleReset = () => {
    const resetF = { ...INITIAL_FILTERS, session: defaultSession };
    setFilters(resetF);
    setAppliedFilters(resetF);
    setSelectedIds(new Set());
    setHasSearched(false);
    setStudents([]);
  };

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const allSelected = displayStudents.length > 0 && displayStudents.every((s) => selectedIds.has(s._id));
  const someSelected = displayStudents.some((s) => selectedIds.has(s._id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(displayStudents.map((s) => s._id)));
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sessionOptions = useMemo(() => dropdownOptions.sessions || [], [dropdownOptions.sessions]);
  const classOptions = useMemo(() => (dropdownOptions.classes || []).map((c) => ({ value: c._id, label: c.name })), [dropdownOptions.classes]);
  const sectionOptions = useMemo(() => (dropdownOptions.sections || []).map((s) => s.name), [dropdownOptions.sections]);

  const toClassLabel = useMemo(
    () => classOptions.find((c) => String(c.value) === String(toClass))?.label || '',
    [classOptions, toClass]
  );

  const selectedStudentDocs = useMemo(
    () => displayStudents.filter((s) => selectedIds.has(s._id)),
    [displayStudents, selectedIds]
  );

  const handleRequestPromote = () => {
    if (!selectedIds.size) {
      notify('Please select at least one student from the list to promote.', 'warning');
      return;
    }
    if (!toClass) {
      notify('Please select target Class in the "To:" section.', 'warning');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmPromote = async () => {
    if (!selectedIds.size || !toClass) return;
    setPromoting(true);
    try {
      const promotions = [...selectedIds].map((studentId) => ({
        studentId,
        toSession: toSession || '',
        toClassId: toClass,
        toClassName: toClassLabel,
        toSection: toSection || '',
      }));
      const res = await axios.post('/api/student-info/promote', { promotions });
      notify(res.data?.message || `${promotions.length} student(s) promoted to ${toClassLabel}.`);
      setConfirmOpen(false);
      setSelectedIds(new Set());
      loadStudents();
    } catch (err) {
      notify(err.response?.data?.message || 'Unable to promote selected students', 'error');
    } finally {
      setPromoting(false);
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

  const selectedCount = selectedIds.size;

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
                  PROMOTE STUDENT
                </Typography>
                {hasSearched ? (
                  <Chip size="small" label={`${displayStudents.length} Student${displayStudents.length === 1 ? '' : 's'}`}
                    sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe' }} />
                ) : null}
                {selectedCount > 0 ? (
                  <Chip size="small" label={`${selectedCount} Selected`} onDelete={() => setSelectedIds(new Set())}
                    sx={{ height: 19, fontSize: '9.8px', fontWeight: 800, borderRadius: '3px', bgcolor: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }} />
                ) : null}
              </Stack>
              <Typography sx={{ fontSize: '10.5px', color: '#64748b', mt: 0.15 }}>
                Filter source students under &ldquo;From:&rdquo;, select rows, choose destination session/class/section under &ldquo;To:&rdquo;, and promote in bulk
              </Typography>
            </Box>
          </Stack>

          {hasSearched ? (
            <Tooltip title="Refresh list">
              <IconButton size="small" onClick={loadStudents}
                sx={{ border: '1px solid #dbe2ea', borderRadius: R, bgcolor: '#fff', '&:hover': { bgcolor: '#eef2ff' } }}>
                <RefreshIcon sx={{ fontSize: 16, color: '#4f46e5' }} />
              </IconButton>
            </Tooltip>
          ) : null}
        </Stack>

        <Box sx={{ p: { xs: 1.4, sm: 2 } }}>
          {/* ═══════════ FROM / TO PROMOTION CONTROL CARD (EXACT REFERENCE LAYOUT) ═══════════ */}
          <Box sx={{
            p: 1.5, mb: 1.5, borderRadius: R,
            background: 'linear-gradient(180deg, #fafbff 0%, #ffffff 100%)',
            border: '1px solid #e2e8f0', borderLeft: '3.5px solid #f97316',
          }}>
            {/* FROM SECTION */}
            <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1.2, alignItems: { md: 'flex-start' } }}>
              <Box sx={{ minWidth: 68, pt: { md: 0.7 } }}>
                <Chip size="small" label="From:" sx={{
                  height: 22, fontSize: '11px', fontWeight: 800, borderRadius: '4px',
                  bgcolor: '#eef2ff', color: '#4338ca', border: '1px solid #c7d2fe',
                }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Grid container spacing={1.05} alignItems="center">
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={sessionOptions} value={filters.session} placeholder="From Session" accent="#7c3aed"
                      onChange={(v) => setFilters((p) => ({ ...p, session: v }))} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={classOptions} value={filters.class} placeholder="Select Class" accent="#0284c7"
                      onChange={(v) => setFilters((p) => ({ ...p, class: v }))} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={sectionOptions} value={filters.section} placeholder="Select Section" accent="#0d9488"
                      onChange={(v) => setFilters((p) => ({ ...p, section: v }))} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth size="small" placeholder="Username" value={filters.username}
                      onChange={(e) => setFilters((p) => ({ ...p, username: e.target.value }))} sx={inputSx('#6366f1')} />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth size="small" placeholder="Admission No." value={filters.admissionNo}
                      onChange={(e) => setFilters((p) => ({ ...p, admissionNo: e.target.value }))} sx={inputSx('#6366f1')} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth size="small" placeholder="Roll No." value={filters.rollNumber}
                      onChange={(e) => setFilters((p) => ({ ...p, rollNumber: e.target.value }))} sx={inputSx('#7c3aed')} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField fullWidth size="small" placeholder="Search Student Name" value={filters.search}
                      onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))} sx={inputSx('#0284c7')}
                      InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 15, color: '#64748b' }} /></InputAdornment> }} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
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
                      {hasSearched || filters.class || filters.section || filters.username || filters.admissionNo || filters.rollNumber || filters.search ? (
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
            </Box>

            <Divider sx={{ my: 1.5, borderStyle: 'dashed', borderColor: '#cbd5e1' }} />

            {/* TO SECTION */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1.2, alignItems: { md: 'center' } }}>
              <Box sx={{ minWidth: 68 }}>
                <Chip size="small" label="To:" sx={{
                  height: 22, fontSize: '11px', fontWeight: 800, borderRadius: '4px',
                  bgcolor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0',
                }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Grid container spacing={1.05} alignItems="center">
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={sessionOptions} value={toSession} placeholder="To Session" accent="#059669"
                      onChange={setToSession} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={classOptions} value={toClass} placeholder="Select Class" accent="#0284c7"
                      onChange={setToClass} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <FilterSelect options={sectionOptions} value={toSection} placeholder="Select Section" accent="#0d9488"
                      onChange={setToSection} />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Button
                      fullWidth
                      size="small"
                      variant="contained"
                      disableElevation
                      disabled={promoting}
                      startIcon={<PromoteIcon sx={{ fontSize: 15 }} />}
                      onClick={handleRequestPromote}
                      sx={{
                        ...btnSx, height: 33,
                        background: selectedCount && toClass
                          ? 'linear-gradient(135deg, #059669, #10b981)'
                          : 'linear-gradient(135deg, #f97316, #ea580c)',
                        boxShadow: selectedCount && toClass
                          ? '0 3px 10px rgba(5,150,105,0.28)'
                          : '0 3px 10px rgba(234,88,12,0.24)',
                        '&:hover': {
                          background: selectedCount && toClass
                            ? 'linear-gradient(135deg, #047857, #059669)'
                            : 'linear-gradient(135deg, #ea580c, #c2410c)',
                        },
                      }}
                    >
                      {selectedCount ? `Promote Student (${selectedCount})` : 'Promote Student'}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </Box>
          </Box>

          {/* ═══════════ 10-COLUMN CHECKBOX TABLE (NO PAGINATION) ═══════════ */}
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
              <Table size="small" stickyHeader sx={{ width: '100%', minWidth: 880 }}>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox" sx={{ ...thSx, width: 38, textAlign: 'center', px: 0.4 }}>
                      <Checkbox
                        size="small"
                        checked={allSelected}
                        indeterminate={!allSelected && someSelected}
                        disabled={!displayStudents.length}
                        onChange={toggleSelectAll}
                        sx={{ p: 0.25, color: '#e0e7ff', '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: '#fde047' } }}
                      />
                    </TableCell>
                    <TableCell sx={{ ...thSx, width: 46, textAlign: 'center' }}>S.no</TableCell>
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
                  </TableRow>
                </TableHead>

                <TableBody>
                  {displayStudents.length ? displayStudents.map((s, idx) => {
                    const checked = selectedIds.has(s._id);
                    const secTone = SECTION_PILL[s.section] || { bg: '#f1f5f9', fg: '#475569' };
                    const name = studentFullName(s);
                    const uname = studentUsername(s);
                    const classLbl = studentClassLabel(s);
                    const contact = studentContact(s);
                    const waDigits = String(s.whatsappNumber || contact || '').replace(/\D/g, '');
                    const waHref = waDigits ? `https://wa.me/${waDigits.length === 10 ? `91${waDigits}` : waDigits}` : '';
                    const rowBg = checked ? '#ecfdf5' : idx % 2 === 1 ? '#f8faff' : '#ffffff';

                    return (
                      <TableRow key={s._id} hover selected={checked} sx={{
                        bgcolor: rowBg,
                        transition: 'background .15s ease, box-shadow .15s ease',
                        boxShadow: checked ? 'inset 3px 0 0 #10b981' : 'none',
                        '&:hover': { bgcolor: checked ? '#d1fae5 !important' : '#eef2ff !important', boxShadow: checked ? 'inset 3px 0 0 #059669' : 'inset 3px 0 0 #4f46e5' },
                        '&.Mui-selected': { bgcolor: '#ecfdf5 !important' },
                      }}>
                        <TableCell padding="checkbox" sx={{ ...tdSx, textAlign: 'center', px: 0.4 }}>
                          <Checkbox size="small" checked={checked} onChange={() => toggleRow(s._id)}
                            sx={{ p: 0.25, color: '#cbd5e1', '&.Mui-checked': { color: '#059669' } }} />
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
                              <Chip size="small" label={uname} onClick={() => handleCopy(uname, 'Username')}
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
                          {s.rollNumber || <MutedDash />}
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
                      </TableRow>
                    );
                  }) : !loading ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ py: 7.5, border: 0 }}>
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
                            ? 'Try adjusting or clearing filters, then click Search again'
                            : 'Select filters under "From:" (or leave blank) and click Search to load students'}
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
                  {selectedCount > 0
                    ? `${selectedCount} student(s) selected — choose target class under "To:" and click Promote Student`
                    : 'Check student rows to promote them to the next session / class / section'}
                </Typography>
                <Typography sx={{ fontSize: '11px', fontWeight: 800, color: '#4338ca' }}>
                  Showing all {displayStudents.length} student{displayStudents.length === 1 ? '' : 's'}
                </Typography>
              </Stack>
            ) : null}
          </Box>
        </Box>
      </Paper>

      {/* ═══════════ PROMOTION CONFIRMATION MODAL ═══════════ */}
      <Dialog open={confirmOpen} onClose={() => !promoting && setConfirmOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: R, overflow: 'hidden' } }}>
        <Box sx={{ height: 4, background: RAINBOW }} />
        <DialogTitle sx={{ fontSize: '13.5px', fontWeight: 800, py: 1.2, bgcolor: '#ecfdf5', color: '#047857', borderBottom: '1px solid #a7f3d0' }}>
          Confirm Student Promotion ({selectedCount} student{selectedCount === 1 ? '' : 's'})
        </DialogTitle>
        <DialogContent sx={{ pt: 1.8 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{
            p: 1.1, mb: 1.3, borderRadius: R, bgcolor: '#f8fafc', border: '1px solid #e2e8f0',
          }}>
            <Chip size="small" label={`From: ${appliedFilters.session || 'Current Session'}`}
              sx={{ height: 22, fontSize: '10.5px', fontWeight: 700, bgcolor: '#eef2ff', color: '#4338ca' }} />
            <ArrowIcon sx={{ fontSize: 16, color: '#059669' }} />
            <Chip size="small" label={`To Class: ${toClassLabel}`}
              sx={{ height: 22, fontSize: '10.5px', fontWeight: 800, bgcolor: '#dcfce7', color: '#15803d' }} />
            {toSection ? (
              <Chip size="small" label={`Section: ${toSection}`}
                sx={{ height: 22, fontSize: '10.5px', fontWeight: 700, bgcolor: '#e0f2fe', color: '#0369a1' }} />
            ) : (
              <Typography sx={{ fontSize: '10.5px', color: '#64748b' }}>(keeping existing section)</Typography>
            )}
            {toSession ? (
              <Chip size="small" label={`Session: ${toSession}`}
                sx={{ height: 22, fontSize: '10.5px', fontWeight: 700, bgcolor: '#f5f3ff', color: '#6d28d9' }} />
            ) : null}
          </Stack>

          <Typography sx={{ fontSize: FONT, color: '#334155', mb: 0.9 }}>
            Selected students to promote:
          </Typography>
          <Stack direction="row" spacing={0.6} flexWrap="wrap" useFlexGap sx={{ maxHeight: 160, overflow: 'auto', p: 1, borderRadius: R, bgcolor: '#fafbff', border: '1px solid #e2e8f0' }}>
            {selectedStudentDocs.map((st) => (
              <Chip key={st._id} size="small" label={`${studentFullName(st)} (${st.admissionNo || '-'} · ${studentClassLabel(st)})`}
                sx={{ height: 21, fontSize: '10.5px', fontWeight: 700, bgcolor: '#fff', border: '1px solid #cbd5e1' }} />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2, py: 1.2, borderTop: '1px solid #e2e8f0' }}>
          <Button size="small" disabled={promoting} onClick={() => setConfirmOpen(false)} sx={{ ...btnSx, color: '#64748b' }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation disabled={promoting} onClick={handleConfirmPromote}
            startIcon={promoting ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <PromoteIcon sx={{ fontSize: 14 }} />}
            sx={{ ...btnSx, background: 'linear-gradient(135deg, #059669, #10b981)' }}>
            {promoting ? 'Promoting…' : `Promote ${selectedCount} Student${selectedCount === 1 ? '' : 's'}`}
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
