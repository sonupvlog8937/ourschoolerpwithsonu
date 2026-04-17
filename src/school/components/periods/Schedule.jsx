import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import { baseUrl } from "../../../environment";
import AssignPeriod2 from "../../../school/components/assign period/AssignPeriod2";
import PageHeader from "../../../school/ui/PageHeader";
import SectionCard from "../../../school/ui/SectionCard";

const PERIOD_SLOTS = [
  { id: 1, label: "1st Period", startHour: 10, endHour: 11 },
  { id: 2, label: "2nd Period", startHour: 11, endHour: 12 },
  { id: 3, label: "3rd Period", startHour: 12, endHour: 13 },
  { id: 4, label: "4th Period", startHour: 13, endHour: 14 },
  { id: 5, label: "5th Period", startHour: 14, endHour: 15 },
  { id: 6, label: "6th Period", startHour: 15, endHour: 16 },
];

const getSlotIdFromDate = (dateValue) => {
  const hour = new Date(dateValue).getHours();
  return PERIOD_SLOTS.find((slot) => slot.startHour === hour)?.id || null;
};

const Schedule = () => {
  const [events, setEvents] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedClassForAdd, setSelectedClassForAdd] = useState("");

  const fetchData = async () => {
    try {
      const [classesResp, periodsResp] = await Promise.all([
        axios.get(`${baseUrl}/class/fetch-all`),
        axios.get(`${baseUrl}/period/all`),
      ]);

      const sortedClasses = [...(classesResp.data.data || [])].sort(
        (a, b) => (a.class_num || 0) - (b.class_num || 0)
      );
      setAllClasses(sortedClasses);
      if (!selectedClassForAdd && sortedClasses.length > 0) {
        setSelectedClassForAdd(sortedClasses[0]._id);
      }
      setEvents(periodsResp.data.periods || []);
    } catch (error) {
      console.error("Error fetching schedule data", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const periodMap = useMemo(() => {
    const map = new Map();
    (events || []).forEach((period) => {
      const slotId = getSlotIdFromDate(period.startTime);
      const classId = period.class?._id || period.class;
      if (!slotId || !classId) return;
      map.set(`${slotId}-${classId}`, period);
    });
    return map;
  }, [events]);

  const handleCellClick = (period) => {
    if (!period?._id) return;
    setSelectedEventId(period._id);
    setOpenEditDialog(true);
  };

  const closeEditDialog = () => {
    setOpenEditDialog(false);
    setSelectedEventId(null);
    fetchData();
  };

  const closeAddDialog = () => {
    setOpenAddDialog(false);
    fetchData();
  };

  return (
    <Box sx={{ px: { xs: 1.25, md: 2 }, py: 2 }}>
      <PageHeader
        title="Class Schedule"
        subtitle="Horizontal: classes, Vertical: periods (1st to 6th)."
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenAddDialog(true)}
            sx={{ textTransform: "none", borderRadius: 2, boxShadow: "none", fontWeight: 700 }}
          >
            Add Period
          </Button>
        }
      />

      <SectionCard>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Tap any filled slot to edit that assigned period.
        </Typography>
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ minWidth: 170, fontWeight: 900 }}>Period</TableCell>
                {allClasses.map((classItem) => (
                  <TableCell key={classItem._id} align="center" sx={{ fontWeight: 900, minWidth: 170 }}>
                    {classItem.class_text}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {PERIOD_SLOTS.map((slot) => (
                <TableRow key={slot.id}>
                  <TableCell sx={{ fontWeight: 800 }}>
                    <Stack spacing={0.25}>
                      <Typography sx={{ fontWeight: 800 }}>{slot.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {slot.startHour}:00 - {slot.endHour}:00
                      </Typography>
                    </Stack>
                  </TableCell>
                  {allClasses.map((classItem) => {
                    const period = periodMap.get(`${slot.id}-${classItem._id}`);
                    return (
                      <TableCell key={`${slot.id}-${classItem._id}`} align="center">
                        {period ? (
                          <Button
                            variant="outlined"
                            onClick={() => handleCellClick(period)}
                            startIcon={<EditIcon fontSize="small" />}
                            sx={{ textTransform: "none", borderRadius: 2 }}
                          >
                            <Stack alignItems="flex-start" spacing={0.25} sx={{ textAlign: "left" }}>
                              <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                                {period.subject?.subject_name || "Subject"}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {period.teacher?.name || "Teacher"}
                              </Typography>
                            </Stack>
                          </Button>
                        ) : (
                          <Chip
                            size="small"
                            label="Free"
                            variant="outlined"
                            color="default"
                            sx={{ borderStyle: "dashed" }}
                          />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>

      <Dialog open={openEditDialog} onClose={closeEditDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Period</DialogTitle>
        <DialogContent dividers>
          {selectedEventId ? (
            <AssignPeriod2
              isEdit={true}
              periodId={selectedEventId}
              close={closeEditDialog}
            />
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeEditDialog}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAddDialog} onClose={closeAddDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Period</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="schedule-class-select-label">Class</InputLabel>
              <Select
                labelId="schedule-class-select-label"
                label="Class"
                value={selectedClassForAdd}
                onChange={(e) => setSelectedClassForAdd(e.target.value)}
              >
                {allClasses.map((classItem) => (
                  <MenuItem key={classItem._id} value={classItem._id}>
                    {classItem.class_text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {selectedClassForAdd ? (
              <AssignPeriod2 classId={selectedClassForAdd} close={closeAddDialog} />
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAddDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Schedule;
