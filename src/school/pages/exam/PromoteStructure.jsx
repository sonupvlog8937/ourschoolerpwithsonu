import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Typography,
} from "@mui/material";
import { DriveFileMove } from "@mui/icons-material";
import {
  ExamNotices, ExamPageShell, FSelect, themeFor,
} from "./examShared";
import {
  clearExamNotice, fetchExamOptions, promoteStructureExecute,
} from "../../../state/examSlice";

export default function PromoteStructure() {
  const dispatch = useDispatch();
  const { saving, error, success, options } = useSelector((state) => state.exam);
  const [fromSession, setFromSession] = useState("");
  const [toSession, setToSession] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!options) dispatch(fetchExamOptions());
  }, [dispatch, options]);

  const sessions = options?.sessions || [];
  const toSessionOptions = sessions.filter((s) => s.value !== fromSession);
  const t = themeFor("Promote Exam Structure");

  const promote = () => {
    setFormError("");
    if (!fromSession || !toSession) { setFormError("Please select both From Session and To Session"); return; }
    if (fromSession === toSession) { setFormError("From and To sessions must be different"); return; }
    setConfirmOpen(true);
  };

  const execute = () => {
    setConfirmOpen(false);
    dispatch(promoteStructureExecute({ fromSession, toSession }));
  };

  return (
    <>
      <ExamPageShell
        title="Promote Exam Structure"
        description="Copy exam systems, grading systems and terms from one session to another."
        onRefresh={() => dispatch(fetchExamOptions())}
      >
        <Grid container spacing={1.6} sx={{ mt: 1, maxWidth: 760 }}>
          <FSelect label="From Session" required value={fromSession} onChange={setFromSession} options={sessions} />
          <FSelect label="To Session" required value={toSession} onChange={setToSession} options={toSessionOptions} />
        </Grid>
        {formError ? <Alert severity="error" sx={{ mt: 1.5, fontSize: 12, borderRadius: "3px" }}>{formError}</Alert> : null}
        <Box sx={{ mt: 2.5, display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="contained" disableElevation size="small"
            startIcon={<DriveFileMove />}
            disabled={saving}
            onClick={promote}
            sx={{
              textTransform: "none", fontSize: 12, fontWeight: 700, borderRadius: "3px", px: 2.4,
              background: t.grad, boxShadow: `0 4px 12px ${t.c1}40`,
              "&:hover": { transform: "translateY(-1px)", boxShadow: `0 8px 18px ${t.c1}55`, filter: "brightness(1.06)" },
            }}
          >
            {saving ? "Promoting..." : "Promote"}
          </Button>
        </Box>
      </ExamPageShell>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontSize: 13, fontWeight: 800, color: t.c1 }}>Promote Exam Structure?</DialogTitle>
        <DialogContent sx={{ fontSize: 12, color: "#475569" }}>
          This will copy exam systems, grading systems and terms from{" "}
          <b>{fromSession}</b> to <b>{toSession}</b>. Existing records in the target session are kept.
        </DialogContent>
        <DialogActions sx={{ px: 2, pb: 1.5 }}>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ textTransform: "none", fontSize: 12, color: "#64748b" }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation onClick={execute}
            sx={{ textTransform: "none", fontSize: 12, fontWeight: 700, background: t.grad, "&:hover": { filter: "brightness(1.06)" } }}>
            Promote
          </Button>
        </DialogActions>
      </Dialog>

      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
