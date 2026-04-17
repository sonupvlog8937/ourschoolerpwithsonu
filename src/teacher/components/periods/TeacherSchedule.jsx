import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { baseUrl } from "../../../environment";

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

const TeacherSchedule = () => {
  const [events, setEvents] = useState([]);
  const [allClasses, setAllClasses] = useState([]);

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
      setEvents(periodsResp.data.periods || []);
    } catch (error) {
      console.error("Error fetching teacher schedule data", error);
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

  return (
    <Box sx={{ px: { xs: 1.25, md: 2 }, py: 2 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
        Weekly Schedule
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Horizontal: classes, Vertical: periods.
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
                        <Stack alignItems="flex-start" spacing={0.25} sx={{ textAlign: "left" }}>
                          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {period.subject?.subject_name || "Subject"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {period.teacher?.name || "Teacher"}
                          </Typography>
                        </Stack>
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
    </Box>
  );
};

export default TeacherSchedule;
