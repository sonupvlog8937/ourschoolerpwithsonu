import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, Grid } from "@mui/material";
import { ExamNotices, ExamPageShell, FSelect } from "./examShared";
import { fetchExamOptions } from "../../../state/examSlice";
import ReportCardSettingsForm from "./reportCardSettingsForm";

export default function ReportCardSettings() {
  const dispatch = useDispatch();
  const { error, success } = useSelector((s) => s.exam);
  const options = useSelector((s) => s.exam.options);
  const [scope, setScope] = useState({ className: "", section: "", session: "" });

  const setF = (key) => (value) => setScope((p) => ({ ...p, [key]: value }));

  useEffect(() => { dispatch(fetchExamOptions()); }, [dispatch]);

  return (
    <>
      <ExamPageShell title="Report Card Settings" description="Configure fields, grading conversion, weightage, formats & design — saved per class/section/session or globally." onRefresh={() => dispatch(fetchExamOptions())}>
        <Card elevation={0} sx={{ mb: 1.5, borderRadius: "3px", border: "1px solid #e2e8f0" }}>
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Grid container spacing={1.2} alignItems="center">
              <FSelect label="Class (blank = all)" value={scope.className} onChange={setF("className")} options={options?.classes || []} />
              <FSelect label="Section" value={scope.section} onChange={setF("section")} options={options?.sections || []} />
              <FSelect label="Session" value={scope.session} onChange={setF("session")} options={options?.sessions || []} />
            </Grid>
          </CardContent>
        </Card>
        <ReportCardSettingsForm scope={scope} />
      </ExamPageShell>
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
