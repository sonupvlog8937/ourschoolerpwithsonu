import React, { useEffect } from 'react';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { clearCurrentStudent, clearMessages, fetchStudentById } from '../../../state/studentAdmissionSlice';
import AddStudentAdmissionForm from './AddStudentAdmissionForm';

const StudentAdmissionForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id, mode } = useParams();
  const resolvedMode = mode === 'edit' ? 'edit' : mode === 'view' ? 'view' : 'add';

  const { currentStudent, loading } = useSelector((state) => state.studentAdmission);

  useEffect(() => {
    if (id) dispatch(fetchStudentById(id));
    return () => {
      dispatch(clearCurrentStudent());
      dispatch(clearMessages());
    };
  }, [dispatch, id]);

  return (
    <Box sx={{
      p: { xs: 1.2, sm: 2.2 },
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)',
    }}>
      <Stack direction="row" sx={{ maxWidth: 1180, mx: 'auto', mb: 1.4 }}>
        <Button size="small" variant="outlined" startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
          onClick={() => navigate('/school/students/admission')}
          sx={{ textTransform: 'none', fontSize: '11.5px', fontWeight: 700, borderRadius: '4px', bgcolor: '#fff', borderColor: '#cbd5e1', color: '#475569' }}>
          Back to Admission
        </Button>
      </Stack>

      {id && loading && !currentStudent ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <AddStudentAdmissionForm
          student={id ? currentStudent : null}
          mode={resolvedMode}
          onSuccess={() => navigate('/school/students/admission')}
          onCancel={() => navigate('/school/students/admission')}
        />
      )}
    </Box>
  );
};

export default StudentAdmissionForm;
