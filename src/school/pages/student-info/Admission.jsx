import React, { useEffect, useState } from 'react';
import { Box, Chip, Paper, Stack, Tab, Tabs } from '@mui/material';
import { People as PeopleIcon, PersonAdd as PersonAddIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import AddStudentAdmissionForm from '../../components/studentInformation/AddStudentAdmissionForm';
import StudentAdmissionList from '../../components/studentInformation/StudentAdmissionList';
import { fetchStudents, fetchStudentStats } from '../../../state/studentAdmissionSlice';

export default function Admission() {
  const dispatch = useDispatch();
  const totalStudents = useSelector((s) => s.studentAdmission?.stats?.totalStudents ?? s.studentAdmission?.pagination?.total ?? 0);
  const filters = useSelector((s) => s.studentAdmission?.filters || { page: 1, limit: 10 });

  const [tab, setTab] = useState(0); // 0 = Add/Edit Student Form, 1 = Admitted Students List
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => {
    dispatch(fetchStudentStats());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setTab(0);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setTab(0);
  };

  const handleSuccess = (_saved, savedMode) => {
    dispatch(fetchStudentStats());
    dispatch(fetchStudents(filters));
    if (savedMode === 'edit') {
      setEditingStudent(null);
      setTab(1);
    }
  };

  return (
    <Box sx={{
      p: { xs: 1.2, sm: 2 },
      minHeight: 'calc(100vh - 64px)',
      background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 50%, #fdf2f8 100%)',
    }}>
      {/* Colorful Compact Top Tab Switcher */}
      <Paper elevation={0} sx={{
        maxWidth: 1180, mx: 'auto', mb: 1.6, borderRadius: '4px', overflow: 'hidden',
        border: '1px solid #e2e8f0', bgcolor: '#fff', boxShadow: '0 2px 12px rgba(99,102,241,0.07)',
      }}>
        <Tabs
          value={tab}
          onChange={(_, v) => { setTab(v); if (v === 1) setEditingStudent(null); }}
          sx={{
            minHeight: 38,
            px: 1,
            '& .MuiTabs-indicator': { height: 3, background: 'linear-gradient(90deg, #f97316, #ec4899, #6366f1)', borderRadius: '3px 3px 0 0' },
            '& .MuiTab-root': { minHeight: 38, textTransform: 'none', fontSize: '12px', fontWeight: 700, color: '#64748b', py: 0.7, px: 2 },
            '& .Mui-selected': { color: '#ea580c !important' },
          }}
        >
          <Tab
            icon={<PersonAddIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label={editingStudent ? 'Edit Student' : 'Add Student'}
          />
          <Tab
            icon={<PeopleIcon sx={{ fontSize: 16 }} />}
            iconPosition="start"
            label={
              <Stack direction="row" spacing={0.7} alignItems="center">
                <span>Admitted Students</span>
                <Chip size="small" label={totalStudents} sx={{ height: 18, fontSize: '10px', fontWeight: 800, bgcolor: '#eef2ff', color: '#4f46e5' }} />
              </Stack>
            }
          />
        </Tabs>
      </Paper>

      {tab === 0 ? (
        <AddStudentAdmissionForm
          student={editingStudent}
          mode={editingStudent ? 'edit' : 'add'}
          onSuccess={handleSuccess}
          onCancel={editingStudent ? () => { setEditingStudent(null); setTab(1); } : undefined}
        />
      ) : (
        <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
          <StudentAdmissionList
            pageTitle="Admitted Students"
            onAddClick={handleOpenAdd}
            onEditClick={handleOpenEdit}
          />
        </Box>
      )}
    </Box>
  );
}
