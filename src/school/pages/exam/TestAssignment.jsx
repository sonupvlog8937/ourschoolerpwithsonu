import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Card, CardContent, Chip, Slide, Snackbar, Stack, Tab, Tabs, Typography,
} from "@mui/material";
import { AddTask, Assignment, Refresh } from "@mui/icons-material";
import { fetchExamOptions } from "../../../state/examSlice";
import ExamFx from "./examFx";
import { themeFor } from "./examShared";
import api from "./testAssignment/api";
import { C, R, FONT, btnSx } from "./testAssignment/shared";
import AssignmentsList from "./testAssignment/AssignmentsList";
import AssignTestWizard from "./testAssignment/AssignTestWizard";
import AssignmentDetail from "./testAssignment/AssignmentDetail";

export default function TestAssignment() {
  const dispatch = useDispatch();
  const options = useSelector((state) => state.exam.options);
  const theme = useMemo(() => themeFor("Test Assignment"), []);

  const [tab, setTab] = useState(0); // 0 = Assignments List / Detail, 1 = Assign / Edit Test
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);

  const notify = useCallback((message, severity = "info") => {
    setNotice({ message, severity });
  }, []);

  const optionList = useCallback((source) => (source && options?.[source]) || [], [options]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.list();
      setRecords(res.data || []);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!options) dispatch(fetchExamOptions());
  }, [dispatch, options]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const handleRefresh = () => {
    dispatch(fetchExamOptions());
    loadRecords();
    notify("Test assignments refreshed", "success");
  };

  const handleOpenDetail = (id) => {
    setSelectedId(id);
    setTab(0);
  };

  const handleEdit = (record) => {
    setEditing(record);
    setTab(1);
  };

  const handleCreated = (created) => {
    loadRecords();
    if (created?._id) {
      setSelectedId(created._id);
      setTab(0);
    }
  };

  const handleUpdated = (updated) => {
    setEditing(null);
    loadRecords();
    if (updated?._id) setSelectedId(updated._id);
    setTab(0);
  };

  return (
    <Box className="exam-ui" sx={{ p: { xs: 1.5, md: 3 }, background: theme.page, minHeight: "calc(100vh - 64px)" }}>
      <ExamFx />
      <Card sx={{ maxWidth: 1440, mx: "auto", borderRadius: R, border: `1px solid ${theme.c1}22`, boxShadow: `0 4px 24px ${theme.c1}14`, overflow: "hidden" }}>
        <Box sx={{ height: 4, background: `linear-gradient(90deg, ${theme.c1}, ${theme.c2})` }} />
        <CardContent sx={{ p: { xs: 1.5, md: 2.2 }, "&:last-child": { pb: 2.2 } }}>
          {/* Header */}
          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} gap={1.5} sx={{ mb: 1.8 }}>
            <Stack direction="row" alignItems="center" spacing={1.4}>
              <Box sx={{ width: 6, height: 36, borderRadius: R, background: theme.grad }} />
              <Box>
                <Typography sx={{ fontSize: 16.5, fontWeight: 800, background: theme.grad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.2 }}>
                  Test Assignment
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: C.muted, mt: 0.2 }}>
                  Assign Question Bank, Online, or External tests with unique per-student links, live tracking, auto-grading, and Exam Marks sync
                </Typography>
              </Box>
            </Stack>
            <Button size="small" startIcon={<Refresh />} onClick={handleRefresh}
              sx={{ ...btnSx, color: theme.c1, border: `1px solid ${theme.c1}44`, background: theme.tint, "&:hover": { background: `${theme.c1}18`, borderColor: theme.c1 } }}>
              Refresh
            </Button>
          </Stack>

          {/* Tabs */}
          <Box sx={{ borderBottom: `1px solid ${C.line}`, mb: 2 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => { setTab(v); if (v === 0) setEditing(null); }}
              sx={{
                minHeight: 40,
                "& .MuiTabs-indicator": { height: 3, background: theme.grad, borderRadius: "3px 3px 0 0" },
                "& .MuiTab-root": { minHeight: 40, textTransform: "none", fontSize: 12.5, fontWeight: 700, color: C.muted, py: 0.8, px: 1.8 },
                "& .Mui-selected": { color: `${theme.c1} !important` },
              }}
            >
              <Tab
                icon={<Assignment sx={{ fontSize: 17 }} />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={0.8} alignItems="center">
                    <span>{selectedId ? "Live Tracker & Links" : "Assignments"}</span>
                    <Chip size="small" label={records.length} sx={{ height: 18, fontSize: 10, fontWeight: 700, background: theme.tint, color: theme.c1 }} />
                  </Stack>
                }
              />
              <Tab
                icon={<AddTask sx={{ fontSize: 17 }} />}
                iconPosition="start"
                label={editing ? "Edit Assignment" : "Assign New Test"}
              />
            </Tabs>
          </Box>

          {tab === 0 ? (
            selectedId ? (
              <AssignmentDetail
                theme={theme}
                assignmentId={selectedId}
                optionList={optionList}
                onBack={() => setSelectedId("")}
                onEdit={handleEdit}
                onChanged={loadRecords}
                notify={notify}
              />
            ) : (
              <AssignmentsList
                theme={theme}
                optionList={optionList}
                records={records}
                loading={loading}
                onOpenDetail={handleOpenDetail}
                onEdit={handleEdit}
                onCreateNew={() => { setEditing(null); setTab(1); }}
                onReload={loadRecords}
                notify={notify}
              />
            )
          ) : (
            <AssignTestWizard
              theme={theme}
              optionList={optionList}
              editing={editing}
              onCancelEdit={() => { setEditing(null); setTab(0); }}
              onCreated={handleCreated}
              onUpdated={handleUpdated}
              notify={notify}
            />
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={4200}
        onClose={() => setNotice(null)}
        TransitionComponent={Slide}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={notice?.severity || "info"} variant="filled" onClose={() => setNotice(null)}
          sx={{ fontSize: FONT, borderRadius: R, boxShadow: "0 8px 24px rgba(15,23,42,.22)" }}>
          {notice?.message || ""}
        </Alert>
      </Snackbar>
    </Box>
  );
}
