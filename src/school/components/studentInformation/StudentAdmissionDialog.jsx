import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Typography,
  Box,
  IconButton,
  Alert,
  Avatar,
  FormControlLabel,
  Switch,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Collapse,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  Close as CloseIcon,
  Save as SaveIcon,
  CloudUpload as UploadIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import {
  addStudent,
  updateStudent,
  fetchDropdownOptions,
  clearMessages,
} from '../../../state/studentAdmissionSlice';
import { fetchCategories, fetchHouses } from '../../../state/studentSettingsSlice';

/* ───────────── Design tokens (Register Student dialog jaisa look) ───────────── */
const RADIUS = '4px';
const INDIGO = '#4f46e5';
const CRIMSON = '#e11d48';
const BORDER = '#d9dce3';
const RAINBOW = 'linear-gradient(90deg, #7c3aed, #ec4899, #f59e0b, #10b981, #3b82f6)';
const FS = '0.8rem';
const FS_SM = '0.75rem';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fieldSx = {
  '& .MuiInputBase-root': {
    borderRadius: RADIUS,
    backgroundColor: '#fff',
    transition: 'box-shadow .2s ease, background-color .2s ease',
  },
  '& .MuiInputBase-input': { fontSize: FS },
  '& .MuiInputLabel-root': { fontSize: FS, color: '#6b7280' },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: BORDER, transition: 'border-color .2s ease' },
  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#a5b4fc' },
  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: INDIGO, borderWidth: 1 },
  '& .MuiOutlinedInput-root.Mui-focused': { boxShadow: `0 0 0 3px ${INDIGO}1f` },
  '& .MuiInputLabel-root.Mui-focused': { color: INDIGO },
  '& .Mui-disabled': { WebkitTextFillColor: '#4b5563' },
};

const defaultForm = {
  admissionNo: '',
  rollNumber: '',
  firstName: '',
  lastName: '',
  photo: '',
  aadharNumber: '',
  class: '',
  section: '',
  gender: '',
  dateOfBirth: '',
  admissionDate: '',
  category: '',
  religion: '',
  caste: '',
  mobileNumber: '',
  alternateMobileNumber: '',
  email: '',
  bloodGroup: '',
  house: '',
  fatherName: '',
  motherName: '',
  guardianName: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  transportEnabled: false,
  route: '',
  pickupPoint: '',
  transportFeesMonth: '',
  hostelEnabled: false,
  hostel: '',
  roomNumber: '',
  feesDetails: [],
  status: 'Active',
};

const toInputDate = (date) => (date ? new Date(date).toISOString().slice(0, 10) : '');

/* ───────────── Small helpers ───────────── */
const SectionTitle = ({ children, index = 0 }) => (
  <Typography
    sx={{
      color: CRIMSON,
      fontWeight: 600,
      fontSize: '0.85rem',
      mb: 1.25,
      mt: index === 0 ? 0.5 : 2.25,
      animation: `${fadeUp} .4s ease both`,
      animationDelay: `${index * 50}ms`,
    }}
  >
    {children}
  </Typography>
);

const Opt = ({ value, children }) => (
  <MenuItem value={value} sx={{ fontSize: FS }}>
    {children}
  </MenuItem>
);

const Field = ({ xs = 12, sm = 6, md, ...props }) => (
  <Grid item xs={xs} sm={sm} md={md}>
    <TextField fullWidth size="small" sx={fieldSx} {...props} />
  </Grid>
);

const StudentAdmissionDialog = ({ open, onClose, student = null, mode = 'add' }) => {
  const dispatch = useDispatch();
  const { dropdownOptions, submitLoading, error } = useSelector((state) => state.studentAdmission);
  const { categories, houses } = useSelector((state) => state.studentSettings);
  const [formData, setFormData] = useState(defaultForm);

  const isEdit = mode === 'edit';
  const isView = mode === 'view';

  useEffect(() => {
    if (open) {
      dispatch(fetchDropdownOptions());
      dispatch(fetchCategories());
      dispatch(fetchHouses());
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (student && (isEdit || isView)) {
      setFormData({
        ...defaultForm,
        ...student,
        class: student.class?._id || student.class || '',
        dateOfBirth: toInputDate(student.dateOfBirth),
        admissionDate: toInputDate(student.admissionDate),
      });
    } else {
      setFormData(defaultForm);
    }
  }, [student, isEdit, isView]);

  const onChange = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData };

    // Log payload for debugging
    console.log('Submitting student data:', payload);

    if (isEdit) {
      dispatch(updateStudent({ id: student._id, data: payload }));
    } else {
      dispatch(addStudent(payload));
    }
  };

  const handleClose = () => {
    setFormData(defaultForm);
    dispatch(clearMessages());
    onClose();
  };

  const title = isView ? 'View Student' : isEdit ? 'Edit Student' : 'Add New Student';

  // text / select field shorthand bound to formData
  const text = (key, label, extra = {}) => (
    <Field
      key={key}
      label={label}
      value={formData[key] || ''}
      onChange={(e) => onChange(key, e.target.value)}
      disabled={isView}
      {...extra}
    />
  );

  const select = (key, label, options, extra = {}) => (
    <Field
      key={key}
      select
      label={label}
      value={formData[key] || ''}
      onChange={(e) => onChange(key, e.target.value)}
      disabled={isView}
      {...extra}
    >
      {options}
    </Field>
  );

  const switchLabel = (text) => <Typography sx={{ fontSize: FS }}>{text}</Typography>;
  const switchSx = {
    '& .MuiSwitch-switchBase.Mui-checked': { color: INDIGO },
    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: INDIGO },
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      transitionDuration={250}
      PaperProps={{
        sx: {
          borderRadius: RADIUS,
          maxHeight: '90vh',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(79,70,229,0.25)',
        },
      }}
    >
      {/* rainbow top strip */}
      <Box sx={{ height: 4, background: RAINBOW, flexShrink: 0 }} />

      <DialogTitle
        sx={{
          background: 'linear-gradient(90deg, #ede9fe 0%, #fdeaf3 100%)',
          color: INDIGO,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          py: 1.5,
        }}
      >
        <Typography sx={{ fontSize: '1.05rem', fontWeight: 600 }}>{title}</Typography>
        <IconButton
          onClick={handleClose}
          size="small"
          sx={{
            color: INDIGO,
            borderRadius: RADIUS,
            transition: 'transform .25s ease, background-color .2s ease',
            '&:hover': { backgroundColor: '#ffffff99', transform: 'rotate(90deg)' },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, sm: 2.5 }, backgroundColor: '#fff' }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, fontSize: FS, borderRadius: RADIUS }}>
            {error}
          </Alert>
        )}

        <Box component="form" id="student-form" onSubmit={handleSubmit}>
          {/* Personal Information */}
          <SectionTitle index={0}>Personal Information</SectionTitle>
          <Grid container spacing={1.5}>
            {/* Photo Upload */}
            <Grid item xs={12} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                src={formData.photo}
                alt={formData.firstName}
                variant="rounded"
                sx={{
                  width: 72,
                  height: 72,
                  borderRadius: RADIUS,
                  background: `linear-gradient(135deg, #7c3aed, ${CRIMSON})`,
                  fontSize: '1.5rem',
                  transition: 'transform .25s ease',
                  '&:hover': { transform: 'scale(1.04)' },
                }}
              >
                {formData.firstName?.charAt(0) || 'S'}
              </Avatar>
              <Button
                variant="outlined"
                component="label"
                size="small"
                startIcon={<UploadIcon sx={{ fontSize: '1rem !important' }} />}
                disabled={isView}
                sx={{
                  textTransform: 'none',
                  fontSize: FS,
                  borderColor: '#a5b4fc',
                  color: INDIGO,
                  borderRadius: RADIUS,
                  transition: 'all .2s ease',
                  '&:hover': { borderColor: INDIGO, backgroundColor: '#eef2ff', transform: 'translateY(-1px)' },
                }}
              >
                Upload Photo
                <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
              </Button>
            </Grid>

            {text('admissionNo', 'Admission No*')}
            {text('rollNumber', 'Roll Number')}
            {text('firstName', 'First Name*')}
            {text('lastName', 'Last Name')}
            {text('aadharNumber', 'Aadhar Number', {
              placeholder: 'XXXX-XXXX-XXXX',
              inputProps: { maxLength: 12 },
            })}

            <Field
              select
              label="Class*"
              value={formData.class}
              onChange={(e) => onChange('class', e.target.value)}
              disabled={isView}
            >
              {dropdownOptions.classes?.map((cls) => (
                <Opt key={cls._id} value={cls._id}>
                  {cls.name}
                </Opt>
              ))}
            </Field>

            {select(
              'section',
              'Section',
              ['A', 'B', 'C', 'D', 'E'].map((s) => (
                <Opt key={s} value={s}>
                  {s}
                </Opt>
              ))
            )}

            {select(
              'gender',
              'Gender',
              ['Male', 'Female', 'Other'].map((g) => (
                <Opt key={g} value={g}>
                  {g}
                </Opt>
              ))
            )}

            <Field
              type="date"
              label="Date of Birth"
              value={formData.dateOfBirth}
              onChange={(e) => onChange('dateOfBirth', e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              disabled={isView}
            />

            <Field
              type="date"
              label="Admission Date"
              value={formData.admissionDate}
              onChange={(e) => onChange('admissionDate', e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              disabled={isView}
            />

            <Field
              select
              label="Blood Group"
              value={formData.bloodGroup}
              onChange={(e) => onChange('bloodGroup', e.target.value)}
              disabled={isView}
            >
              {(dropdownOptions.bloodGroups || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map((group) => (
                <Opt key={group} value={group}>
                  {group}
                </Opt>
              ))}
            </Field>
          </Grid>

          {/* Category & Religion */}
          <SectionTitle index={1}>Category & Religion</SectionTitle>
          <Grid container spacing={1.5}>
            {select('category', 'Category', [
              <Opt key="" value="">Select Category</Opt>,
              ...categories.map((cat) => (
                <Opt key={cat._id} value={cat.name}>
                  {cat.name}
                </Opt>
              )),
            ])}

            {select('religion', 'Religion', [
              <Opt key="" value="">Select Religion</Opt>,
              ...['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'].map((r) => (
                <Opt key={r} value={r}>
                  {r}
                </Opt>
              )),
            ])}

            {text('caste', 'Caste')}

            {select('house', 'House', [
              <Opt key="" value="">Select House</Opt>,
              ...houses.map((h) => (
                <Opt key={h._id} value={h.name}>
                  {h.name}
                </Opt>
              )),
            ])}
          </Grid>

          {/* Contact Information */}
          <SectionTitle index={2}>Contact Information</SectionTitle>
          <Grid container spacing={1.5}>
            {text('mobileNumber', 'Mobile Number')}
            {text('alternateMobileNumber', 'Alternate Mobile Number')}
            {text('email', 'Email', { sm: 12 })}
          </Grid>

          {/* Parent/Guardian Information */}
          <SectionTitle index={3}>Parent/Guardian Information</SectionTitle>
          <Grid container spacing={1.5}>
            {text('fatherName', 'Father Name')}
            {text('motherName', 'Mother Name')}
            {text('guardianName', 'Guardian Name')}
          </Grid>

          {/* Address Information */}
          <SectionTitle index={4}>Address Information</SectionTitle>
          <Grid container spacing={1.5}>
            {text('address', 'Address', { sm: 12, multiline: true, rows: 2 })}
            {text('city', 'City', { sm: 4 })}

            {select(
              'state',
              'State',
              [
                <Opt key="" value="">Select State</Opt>,
                ...(
                  dropdownOptions.states || [
                    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
                    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
                    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
                    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
                    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
                    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
                    'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
                  ]
                ).map((s) => (
                  <Opt key={s} value={s}>
                    {s}
                  </Opt>
                )),
              ],
              { sm: 4 }
            )}

            {text('pincode', 'Pincode', { sm: 4 })}

            <Field
              select
              label="Status"
              value={formData.status}
              onChange={(e) => onChange('status', e.target.value)}
              disabled={isView}
            >
              {['Active', 'Inactive'].map((status) => (
                <Opt key={status} value={status}>
                  {status}
                </Opt>
              ))}
            </Field>
          </Grid>

          {/* Transport Details */}
          <SectionTitle index={5}>Transport Details</SectionTitle>
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.transportEnabled}
                    onChange={(e) => onChange('transportEnabled', e.target.checked)}
                    disabled={isView}
                    size="small"
                    sx={switchSx}
                  />
                }
                label={switchLabel('Enable Transport')}
              />
            </Grid>

            <Grid item xs={12} sx={{ py: '0 !important', pt: '0 !important' }}>
              <Collapse in={!!formData.transportEnabled} timeout={300} unmountOnExit>
                <Grid container spacing={1.5} sx={{ pt: 0.5 }}>
                  {select(
                    'route',
                    'Route',
                    [
                      <Opt key="" value="">Select Route</Opt>,
                      ...(dropdownOptions?.routes || []).map((route) => (
                        <Opt key={route._id} value={route._id}>
                          {route.name || route.routeName}
                        </Opt>
                      )),
                    ],
                    { sm: 4 }
                  )}

                  {text('pickupPoint', 'Pickup Point', { sm: 4 })}

                  {select(
                    'transportFeesMonth',
                    'Fees Month',
                    [
                      <Opt key="" value="">Select Month</Opt>,
                      ...['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month) => (
                        <Opt key={month} value={month}>
                          {month}
                        </Opt>
                      )),
                    ],
                    { sm: 4 }
                  )}
                </Grid>
              </Collapse>
            </Grid>
          </Grid>

          {/* Hostel Details */}
          <SectionTitle index={6}>Hostel Details</SectionTitle>
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.hostelEnabled}
                    onChange={(e) => onChange('hostelEnabled', e.target.checked)}
                    disabled={isView}
                    size="small"
                    sx={switchSx}
                  />
                }
                label={switchLabel('Enable Hostel')}
              />
            </Grid>

            <Grid item xs={12} sx={{ py: '0 !important', pt: '0 !important' }}>
              <Collapse in={!!formData.hostelEnabled} timeout={300} unmountOnExit>
                <Grid container spacing={1.5} sx={{ pt: 0.5 }}>
                  {select('hostel', 'Hostel', [
                    <Opt key="" value="">Select Hostel</Opt>,
                    ...(dropdownOptions?.hostels || []).map((hostel) => (
                      <Opt key={hostel._id} value={hostel._id}>
                        {hostel.name || hostel.hostelName}
                      </Opt>
                    )),
                  ])}

                  {select('roomNumber', 'Room No.', [
                    <Opt key="" value="">Select Room</Opt>,
                    ...(dropdownOptions?.rooms || []).map((room) => (
                      <Opt key={room._id || room} value={room.roomNumber || room}>
                        {room.roomNumber || room}
                      </Opt>
                    )),
                  ])}
                </Grid>
              </Collapse>
            </Grid>
          </Grid>

          {/* Fees Details */}
          <SectionTitle index={7}>Fees Details</SectionTitle>
          <Box sx={{ mb: 1 }}>
            {dropdownOptions?.feesStructure && dropdownOptions.feesStructure.length > 0 ? (
              dropdownOptions.feesStructure.map((feeClass, index) => (
                <Accordion
                  key={index}
                  disableGutters
                  sx={{
                    mb: 1,
                    borderRadius: `${RADIUS} !important`,
                    overflow: 'hidden',
                    '&:before': { display: 'none' },
                    boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
                    transition: 'box-shadow .25s ease',
                    '&:hover': { boxShadow: '0 3px 10px rgba(79,70,229,0.18)' },
                    animation: `${fadeUp} .4s ease both`,
                    animationDelay: `${index * 40}ms`,
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{
                      background: 'linear-gradient(90deg, #f5f3ff, #fff7fb)',
                      minHeight: '42px',
                      '& .MuiAccordionSummary-content': {
                        margin: '8px 0',
                        alignItems: 'center',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        width: '100%',
                        justifyContent: 'space-between',
                        pr: 2,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Checkbox
                          size="small"
                          sx={{ color: '#a5b4fc', '&.Mui-checked': { color: INDIGO } }}
                          checked={formData.feesDetails?.some((f) => f.className === feeClass.className) || false}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (e.target.checked) {
                              setFormData((prev) => ({
                                ...prev,
                                feesDetails: [
                                  ...(prev.feesDetails || []),
                                  {
                                    className: feeClass.className,
                                    totalAmount: feeClass.totalAmount,
                                    feeItems: feeClass.feeItems || [],
                                  },
                                ],
                              }));
                            } else {
                              setFormData((prev) => ({
                                ...prev,
                                feesDetails: (prev.feesDetails || []).filter((f) => f.className !== feeClass.className),
                              }));
                            }
                          }}
                          disabled={isView}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Typography sx={{ fontSize: FS, fontWeight: 600 }}>{feeClass.className}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: FS, fontWeight: 700, color: '#059669' }}>
                        ₹{feeClass.totalAmount?.toFixed(2) || '0.00'}
                      </Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 0 }}>
                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 0 }}>
                      <Table size="small">
                        <TableHead sx={{ background: 'linear-gradient(90deg, #ede9fe, #fdeaf3)' }}>
                          <TableRow>
                            <TableCell sx={{ fontSize: FS_SM, fontWeight: 600, py: 0.5, color: INDIGO }}>Fees Type</TableCell>
                            <TableCell sx={{ fontSize: FS_SM, fontWeight: 600, py: 0.5, color: INDIGO }}>Due Date</TableCell>
                            <TableCell sx={{ fontSize: FS_SM, fontWeight: 600, py: 0.5, color: INDIGO }} align="right">
                              Amount (₹)
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(feeClass.feeItems || []).map((item, idx) => (
                            <TableRow key={idx} hover sx={{ transition: 'background-color .2s ease' }}>
                              <TableCell sx={{ fontSize: FS_SM, py: 0.5 }}>{item.feesType}</TableCell>
                              <TableCell sx={{ fontSize: FS_SM, py: 0.5 }}>
                                {item.dueDate ? new Date(item.dueDate).toLocaleDateString('en-GB') : '-'}
                              </TableCell>
                              <TableCell sx={{ fontSize: FS_SM, py: 0.5 }} align="right">
                                {item.amount?.toFixed(2) || '0.00'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </AccordionDetails>
                </Accordion>
              ))
            ) : (
              <Typography sx={{ fontSize: FS, color: '#9ca3af', textAlign: 'center', py: 2 }}>
                No fees structure available
              </Typography>
            )}
          </Box>
        </Box>
      </DialogContent>

      {!isView && (
        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: '1px solid #eceef3', backgroundColor: '#fff' }}>
          <Button
            onClick={handleClose}
            size="small"
            sx={{
              textTransform: 'none',
              fontSize: FS,
              color: INDIGO,
              borderRadius: RADIUS,
              '&:hover': { backgroundColor: '#eef2ff' },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="student-form"
            variant="contained"
            disableElevation
            size="small"
            startIcon={<SaveIcon sx={{ fontSize: '1rem !important' }} />}
            disabled={submitLoading}
            sx={{
              textTransform: 'none',
              fontSize: FS,
              px: 2,
              borderRadius: RADIUS,
              background: `linear-gradient(135deg, ${INDIGO}, #7c3aed)`,
              transition: 'transform .2s ease, box-shadow .2s ease',
              '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 4px 12px ${INDIGO}55` },
              '&.Mui-disabled': { background: '#e5e7eb', color: '#9ca3af' },
            }}
          >
            {isEdit ? 'Update' : 'Save'}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default StudentAdmissionDialog;