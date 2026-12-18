import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Chip, Slide, Snackbar, Stack, Tab, Tabs, Typography,
} from "@mui/material";
import {
  CalendarMonth, FactCheck, History, Refresh,
} from "@mui/icons-material";
import { fetchExamOptions } from "../../../state/examSlice";
import ExamFx from "./examFx";
import { themeFor } from "./examShared";
import api from "./bulkAttendance/api";
import { C, R, FONT, btnSx, canManageLocks } from "./bulkAttendance/shared";
import AttendanceSheet from "./bulkAttendance/AttendanceSheet";
import WorkingDaysTemplates from "./bulkAttendance/WorkingDaysTemplates";
import SavedSheets from "./bulkAttendance/SavedSheets";

export default function BulkAttendanceUpdate() {
  const dispatch = useDispatch();
  const options = useSelector((state) => state.exam.options);
  const theme = useMemo(() => themeFor("Bulk Attendance Update"), []);
  const canLock = useMemo(() => canManageLocks(), []);

  const [tab, setTab] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [openRequest, setOpenRequest] = useState(null);
  const [sheetDirty, setSheetDirty] = useState(false);
  const [notice, setNotice] = useState(null); // { message, severity }

  const notify = useCallback((message, severity = "info") => {
    setNotice({ message, severity });
  }, []);

  const optionList = useCallback((source) => (source && options?.[source]) || [], [options]);

  const loadTemplates = useCallback(async () => {
    setTemplatesLoading(true);
    try {
      const res = await api.templates();
      setTemplates(res.data || []);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setTemplatesLoading(false);
    }
  }, [notify]);

  const loadRecords = useCallback(async () => {
    setRecordsLoading(true);
    try {
      const res = await api.records();
      setRecords(res.data || []);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setRecordsLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!options) dispatch(fetchExamOptions());
  }, [dispatch, options]);

  useEffect(() => {
    loadTemplates();
    loadRecords();
  }, [loadTemplates, loadRecords]);

  const handleRefreshAll = () => {
    dispatch(fetchExamOptions());
    loadTemplates();
    loadRecords();
    notify("Data refreshed", "success");
  };

  const handleOpenSheet = (record) => {
    if (sheetDirty && !window.confirm("You have unsaved changes in the Attendance Entry tab. Discard them and open this sheet?")) {
      return;
    }
    setOpenRequest({ ...record, _ts: Date.now() });
    setTab(0);
  };

  return (
    <Box className="exam-ui" sx={{ p: { xs: 1.5, md: 3 }, background: theme.page, minHeight: "calc(100vh - 64px)" }}>
      <ExamFx />
      <Card sx={{ maxWidth: 1440, mx: "auto", borderRadius: R, border: `1px solid ${theme.c1}22`, boxShadow: `0 4px 24px ${theme.c1}14`, overflow: "hidden" }}>
        {/* Accent top bar */}
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${theme.c1}, ${theme.c2})` }} />

        <CardContent sx={{ p: { xs: 1.5, md: 2.2 }, "&:last-child": { pb: 2.2 } }}>
          {/* Header */}
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={{ mb: 1.8 }}>
            <Stack direction="row" alignItems="center" spacing={1.4}>
              <Box sx={{ width: 6, height: 36, borderRadius: R, background: theme.grad }} />
              <Box>
                <Typography sx={{ fontSize: 16.5, fontWeight: 800, background: theme.grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.2 }}>
                  Bulk Attendance Update
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.2 }}>
                  Manage term-wise working days templates, update class exam attendance in bulk, and sync automatically with report cards
                </Typography>
              </Box>
            </Stack>
            <Button size="small" startIcon={<Refresh />} onClick={handleRefreshAll}
              sx={{ ...btnSx, color: theme.c1, border: `1px solid ${theme.c1}44`, background: theme.tint, "&:hover": { background: `${theme.c1}18`, borderColor: theme.c1 } }}>
              Refresh
            </Button>
          </Stack>

          {/* Navigation tabs */}
          <Box sx={{ borderBottom: `1px solid ${C.line}`, mb: 2 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                minHeight: 40,
                "& .MuiTabs-indicator": { height: 3, background: theme.grad, borderRadius: "3px 3px 0 0" },
                "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontSize: 12.5, fontWeight: 700, color: C.muted, py: 0.8, px: 1.8 },
                "& .Mui-selected": { color: `${theme.c1} !important` },
              }}
            >
              <Tab
                icon={<FactCheck sx={{ fontSize: 17 }} />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <span>Attendance Entry</span>
                    {sheetDirty ? (
                      <Chip size="small" label="Unsaved" sx={{ height: 18, fontSize: 9.5, fontWeight: 800, background: "#fff7ed", color: "#c2410c", border: "1px solid #fdba74" }} />
                    ) : null}
                  </Stack>
                }
              />
              <Tab
                icon={<CalendarMonth sx={{ fontSize: 17 }} />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <span>Working Days Templates</span>
                    <Chip size="small" label={templates.length} sx={{ height: 18, fontSize: 10, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                  </Stack>
                }
              />
              <Tab
                icon={<History sx={{ fontSize: 17 }} />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <span>Saved Sheets</span>
                    <Chip size="small" label={records.length} sx={{ height: 18, fontSize: 10, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                  </Stack>
                }
              />
            </Tabs>
          </Box>

          {/* Keep AttendanceSheet mounted so switching tabs preserves unsaved work */}
          <Box sx={{ display: tab === 0 ? "block" : "none" }}>
            <AttendanceSheet
              theme={theme}
              optionList={optionList}
              notify={notify}
              canLock={canLock}
              openRequest={openRequest}
              onSaved={loadRecords}
              onDirtyChange={setSheetDirty}
            />
          </Box>

          {tab === 1 ? (
            <WorkingDaysTemplates
              theme={theme}
              optionList={optionList}
              templates={templates}
              loading={templatesLoading}
              onReload={loadTemplates}
              notify={notify}
            />
          ) : null}

          {tab === 2 ? (
            <SavedSheets
              theme={theme}
              optionList={optionList}
              records={records}
              loading={recordsLoading}
              canLock={canLock}
              onOpenSheet={handleOpenSheet}
              onReload={loadRecords}
              notify={notify}
            />
          ) : null}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={4200}
        onClose={() => setNotice(null)}
        TransitionComponent={Slide}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={notice?.severity || "info"}
          variant="filled"
          onClose={() => setNotice(null)}
          sx={{ fontSize: FONT, borderRadius: R, boxShadow: "0 8px 24px rgba(15,23,42,.22)" }}
        >
          {notice?.message || ""}
        </Alert>
      </Snackbar>
    </Box>
  );
}
