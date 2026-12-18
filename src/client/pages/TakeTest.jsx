import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid, LinearProgress, Radio, Stack, TextField, Typography,
} from "@mui/material";
import {
  AccessTime, ArrowBack, ArrowForward, CheckCircle, EmojiEvents, ErrorOutline, OpenInNew,
  PlayArrow, Quiz, Send,
} from "@mui/icons-material";
import api from "../../school/pages/exam/testAssignment/api";
import { C, R, fmtDateTime, fmtSeconds } from "../../school/pages/exam/testAssignment/shared";

const formatClock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
};

export default function TakeTest() {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState(null);
  const [stage, setStage] = useState("lobby"); // lobby | active | submitted
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [answers, setAnswers] = useState({}); // { questionId: answer     }
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const submittedRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.publicGet(token);
      const data = res.data;
      setPayload(data);
      const totalSec = (data.assignment?.durationMinutes || 30) * 60;
      if (data.student?.status === "Completed" && !data.canAttempt) {
        setResult(data.student);
        setStage("submitted");
      } else if (data.student?.status === "In Progress" && data.window?.ok) {
        const spent = data.student.startedAt
          ? Math.max(0, Math.floor((Date.now() - new Date(data.student.startedAt).getTime()) / 1000))
          : 0;
        setElapsed(spent);
        setRemaining(Math.max(0, totalSec - spent));
        setStage("active");
      } else {
        setRemaining(totalSec);
        setElapsed(0);
        setStage("lobby");
      }
    } catch (e) {
      setError(e.message || "Unable to load test data. Please check your test link or contact your teacher.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = useCallback(async (auto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setConfirmOpen(false);
    setSubmitting(true);
    setError("");
    try {
      const answerList = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
      const res = await api.publicSubmit(token, { answers: answerList, timeSpentSeconds: elapsed });
      setResult(res.data);
      setStage("submitted");
    } catch (e) {
      submittedRef.current = false;
      setError(auto ? `Time is up — auto-submit failed: ${e.message}` : e.message);
    } finally {
      setSubmitting(false);
    }
  }, [answers, elapsed, token]);

  // Live countdown timer during active test
  useEffect(() => {
    if (stage !== "active") return undefined;
    const id = setInterval(() => {
      setElapsed((e) => e + 1);
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(id);
          handleSubmit(true);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, handleSubmit]);

  const handleStart = async () => {
    setStarting(true);
    setError("");
    try {
      await api.publicStart(token);
      submittedRef.current = false;
      setAnswers({});
      setCurrentIdx(0);
      setElapsed(0);
      setRemaining((payload?.assignment?.durationMinutes || 30) * 60);
      setStage("active");
    } catch (e) {
      setError(e.message);
    } finally {
      setStarting(false);
    }
  };

  const questions = useMemo(() => payload?.questions || [], [payload]);
  const answeredCount = useMemo(
    () => questions.filter((q) => String(answers[q._id] || "").trim() !== "").length,
    [questions, answers],
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#eef2ff 0%,#f5f3ff 50%,#ecfeff 100%)" }}>
        <Stack alignItems="center" spacing={1.5}>
          <CircularProgress size={36} />
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.muted }}>Loading your personalized test…</Typography>
        </Stack>
      </Box>
    );
  }

  if (error && !payload) {
    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2, background: "#f8fafc" }}>
        <Card sx={{ maxWidth: 460, width: "100%", borderRadius: R, textAlign: "center", p: 3 }}>
          <ErrorOutline sx={{ fontSize: 48, color: "#dc2626", mb: 1 }} />
          <Typography sx={{ fontSize: 16, fontWeight: 800, color: C.ink }}>Test Link Unavailable</Typography>
          <Typography sx={{ fontSize: 13, color: C.muted, mt: 0.8 }}>{error}</Typography>
        </Card>
      </Box>
    );
  }

  const { school, assignment, student, window: win, canAttempt } = payload;
  const currentQ = questions[currentIdx];
  const lowTime = remaining > 0 && remaining <= 300;
  const criticalTime = remaining > 0 && remaining <= 60;

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(135deg,#eef2ff 0%,#f8fafc 55%,#f0fdfa 100%)", py: { xs: 2, md: 3 }, px: { xs: 1.5, md: 3 } }}>
      <Box sx={{ maxWidth: 1060, mx: "auto" }}>
        {/* Header Bar */}
        <Card sx={{ mb: 2, borderRadius: R, border: "1px solid #c7d2fe", overflow: "hidden" }}>
          <Box sx={{ height: 4, background: "linear-gradient(90deg,#4f46e5,#0d9488)" }} />
          <CardContent sx={{ py: 1.5, px: 2, "&:last-child": { pb: 1.5 } }}>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={1.2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                {school?.logo ? (
                  <Avatar src={school.logo} alt={school.name} sx={{ width: 40, height: 40 }} />
                ) : (
                  <Avatar sx={{ width: 40, height: 40, bgcolor: "#4f46e5" }}><Quiz fontSize="small" /></Avatar>
                )}
                <Box>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#4f46e5", textTransform: "uppercase", letterSpacing: 0.4 }}>
                    {school?.name || "Online Examination Portal"}
                  </Typography>
                  <Typography sx={{ fontSize: 16, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>
                    {assignment.title}
                  </Typography>
                  <Typography sx={{ fontSize: 11.5, color: C.muted }}>
                    {[assignment.testCode, assignment.subject, assignment.className && `Class ${assignment.className}`].filter(Boolean).join(" · ")}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: C.ink }}>{student.studentName}</Typography>
                  <Typography sx={{ fontSize: 11, color: C.muted }}>
                    {[student.rollNumber && `Roll ${student.rollNumber}`, student.admissionNo && `Adm ${student.admissionNo}`].filter(Boolean).join(" · ")}
                  </Typography>
                </Box>
                {stage === "active" ? (
                  <Chip
                    icon={<AccessTime sx={{ fontSize: 16 }} />}
                    label={formatClock(remaining)}
                    sx={{
                      height: 34, px: 0.6, fontSize: 14, fontWeight: 800, fontFamily: "monospace", borderRadius: R,
                      background: criticalTime ? "#fee2e2" : lowTime ? "#fef3c7" : "#eef2ff",
                      color: criticalTime ? "#b91c1c" : lowTime ? "#b45309" : "#4338ca",
                      border: `1.5px solid ${criticalTime ? "#f87171" : lowTime ? "#fbbf24" : "#818cf8"}`,
                    }}
                  />
                ) : null}
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {error ? <Alert severity="error" sx={{ mb: 2, borderRadius: R }}>{error}</Alert> : null}

        {/* ── LOBBY STAGE ── */}
        {stage === "lobby" ? (
          <Card sx={{ borderRadius: R, border: `1px solid ${C.line}` }}>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Grid container spacing={2} sx={{ mb: 2.5 }}>
                {[
                  { label: "Duration", val: `${assignment.durationMinutes} min` },
                  { label: "Questions", val: assignment.questionsCount || (assignment.sourceType === "QuestionBank" ? 0 : "External") },
                  { label: "Total Marks", val: assignment.totalMarks || "-" },
                  { label: "Attempts Used", val: `${student.attempts || 0} / ${assignment.maxAttempts}` },
                ].map((item) => (
                  <Grid item xs={6} sm={3} key={item.label}>
                    <Box sx={{ p: 1.5, borderRadius: R, bgcolor: "#f8fafc", border: `1px solid ${C.line}`, textAlign: "center" }}>
                      <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#4f46e5" }}>{item.val}</Typography>
                      <Typography sx={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{item.label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {assignment.startAt || assignment.dueAt ? (
                <Alert severity="info" sx={{ mb: 2, borderRadius: R, fontSize: 12.5 }}>
                  {assignment.startAt ? <>Opens: <b>{fmtDateTime(assignment.startAt)}</b> &nbsp;|&nbsp; </> : null}
                  {assignment.dueAt ? <>Deadline: <b>{fmtDateTime(assignment.dueAt)}</b></> : null}
                </Alert>
              ) : null}

              <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: C.ink, mb: 0.8 }}>Instructions</Typography>
              <Typography sx={{ fontSize: 13, color: C.text, whiteSpace: "pre-line", mb: 3 }}>
                {assignment.instructions || "Read each question carefully before answering. Your timer begins as soon as you click Start Test, and answers are automatically submitted if time runs out."}
              </Typography>

              {!win.ok ? (
                <Alert severity="warning" sx={{ borderRadius: R }}>{win.message}</Alert>
              ) : !canAttempt ? (
                <Alert severity="info" sx={{ borderRadius: R }}>You have completed all allowed attempts for this test.</Alert>
              ) : (
                <Button size="large" variant="contained" disableElevation onClick={handleStart} disabled={starting}
                  startIcon={starting ? <CircularProgress size={16} color="inherit" /> : <PlayArrow />}
                  sx={{ textTransform: "none", fontWeight: 700, px: 4, borderRadius: R, background: "linear-gradient(135deg,#4f46e5,#7c3aed)" }}>
                  {starting ? "Starting Test…" : "Start Test Now"}
                </Button>
              )}
            </CardContent>
          </Card>
        ) : null}

        {/* ── ACTIVE STAGE ── */}
        {stage === "active" ? (
          questions.length > 0 ? (
            <Grid container spacing={2}>
              {/* Question Area */}
              <Grid item xs={12} md={8.5}>
                <Card sx={{ borderRadius: R, border: `1px solid ${C.line}` }}>
                  <LinearProgress variant="determinate" value={(answeredCount / questions.length) * 100}
                    sx={{ height: 5, background: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "#4f46e5" } }} />
                  <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Chip size="small" label={`Question ${currentIdx + 1} of ${questions.length}`} sx={{ fontWeight: 700, background: "#eef2ff", color: "#4f46e5" }} />
                      <Chip size="small" label={`${currentQ.marks} mark${currentQ.marks === 1 ? "" : "s"}`} variant="outlined" sx={{ fontWeight: 700 }} />
                    </Stack>

                    <Typography sx={{ fontSize: 15, fontWeight: 700, color: C.ink, mb: 2, whiteSpace: "pre-line" }}>
                      {currentQ.question}
                    </Typography>

                    {currentQ.image ? (
                      <Box component="img" src={currentQ.image} alt="Question attachment"
                        sx={{ maxWidth: "100%", maxHeight: 280, borderRadius: R, border: `1px solid ${C.line}`, mb: 2, display: "block" }} />
                    ) : null}

                    {/* Options / Answer Input */}
                    {(currentQ.questionType === "MCQ" || currentQ.questionType === "TrueFalse") && (currentQ.options?.length > 0 || currentQ.questionType === "TrueFalse") ? (
                      <Stack spacing={1.2}>
                        {(currentQ.options?.length ? currentQ.options : [{ text: "True" }, { text: "False" }]).map((opt, oIdx) => {
                          const selected = answers[currentQ._id] === opt.text;
                          return (
                            <Box
                              key={oIdx}
                              onClick={() => setAnswers((p) => ({ ...p, [currentQ._id]: opt.text }))}
                              sx={{
                                p: 1.3, borderRadius: R, cursor: "pointer", display: "flex", alignItems: "center", gap: 1,
                                border: `1.5px solid ${selected ? "#4f46e5" : C.line}`,
                                background: selected ? "#eef2ff" : "#fff",
                                "&:hover": { borderColor: "#818cf8" },
                              }}
                            >
                              <Radio size="small" checked={selected} sx={{ p: 0.3 }} />
                              <Typography sx={{ fontSize: 13.5, fontWeight: selected ? 700 : 500, color: C.ink }}>{opt.text}</Typography>
                            </Box>
                          );
                        })}
                      </Stack>
                    ) : (
                      <TextField
                        fullWidth
                        multiline={currentQ.questionType !== "FillBlank"}
                        minRows={currentQ.questionType === "Long" ? 5 : 2}
                        placeholder="Type your answer here…"
                        value={answers[currentQ._id] || ""}
                        onChange={(e) => setAnswers((p) => ({ ...p, [currentQ._id]: e.target.value }))}
                      />
                    )}

                    <Divider sx={{ my: 2.5 }} />
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Button variant="outlined" startIcon={<ArrowBack />} disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))} sx={{ textTransform: "none", borderRadius: R }}>
                        Previous
                      </Button>
                      {currentIdx < questions.length - 1 ? (
                        <Button variant="contained" disableElevation endIcon={<ArrowForward />}
                          onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                          sx={{ textTransform: "none", borderRadius: R, background: "#4f46e5" }}>
                          Next Question
                        </Button>
                      ) : (
                        <Button variant="contained" disableElevation color="success" endIcon={<Send />}
                          onClick={() => setConfirmOpen(true)} disabled={submitting}
                          sx={{ textTransform: "none", fontWeight: 700, borderRadius: R }}>
                          Submit Test
                        </Button>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              {/* Question Navigator */}
              <Grid item xs={12} md={3.5}>
                <Card sx={{ borderRadius: R, border: `1px solid ${C.line}`, position: "sticky", top: 16 }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: C.ink, mb: 1 }}>
                      Question Palette ({answeredCount}/{questions.length})
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 0.8, mb: 2 }}>
                      {questions.map((q, idx) => {
                        const ans = String(answers[q._id] || "").trim() !== "";
                        const cur = idx === currentIdx;
                        return (
                          <Button
                            key={q._id}
                            size="small"
                            onClick={() => setCurrentIdx(idx)}
                            sx={{
                              minWidth: 0, py: 0.6, fontSize: 12, fontWeight: 700, borderRadius: R,
                              background: cur ? "#4f46e5" : ans ? "#dcfce7" : "#f1f5f9",
                              color: cur ? "#fff" : ans ? "#15803d" : C.muted,
                              border: `1px solid ${cur ? "#4f46e5" : ans ? "#86efac" : C.lineStrong}`,
                            }}
                          >
                            {idx + 1}
                          </Button>
                        );
                      })}
                    </Box>
                    <Button fullWidth variant="contained" disableElevation color="success" startIcon={<Send />}
                      onClick={() => setConfirmOpen(true)} disabled={submitting}
                      sx={{ textTransform: "none", fontWeight: 700, borderRadius: R }}>
                      {submitting ? "Submitting…" : "Submit Test"}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : (
            /* External / OnlineExam launcher */
            <Card sx={{ borderRadius: R, border: `1px solid ${C.line}` }}>
              <CardContent sx={{ p: { xs: 2.5, md: 4 }, textAlign: "center" }}>
                <Typography sx={{ fontSize: 16, fontWeight: 800, color: C.ink, mb: 1 }}>Your Test Session is Active</Typography>
                <Typography sx={{ fontSize: 13, color: C.muted, mb: 2.5, maxWidth: 520, mx: "auto" }}>
                  {assignment.externalLink
                    ? "Open the external test link below in a new tab. Once you have finished submitting your answers there, return here and click \"Mark Test Completed\"."
                    : "Complete the assigned test as instructed by your teacher, then click \"Mark Test Completed\" below."}
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
                  {assignment.externalLink ? (
                    <Button size="large" variant="contained" disableElevation component="a" href={assignment.externalLink} target="_blank" rel="noreferrer"
                      endIcon={<OpenInNew />} sx={{ textTransform: "none", fontWeight: 700, borderRadius: R, background: "#4f46e5" }}>
                      Open External Test Link
                    </Button>
                  ) : null}
                  <Button size="large" variant="contained" disableElevation color="success" startIcon={<CheckCircle />}
                    onClick={() => setConfirmOpen(true)} disabled={submitting}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: R }}>
                    {submitting ? "Submitting…" : "Mark Test Completed"}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          )
        ) : null}

        {/* ── SUBMITTED STAGE ── */}
        {stage === "submitted" ? (
          <Card sx={{ borderRadius: R, border: "1px solid #86efac", textAlign: "center" }}>
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <EmojiEvents sx={{ fontSize: 56, color: result?.passed === false ? "#d97706" : "#16a34a", mb: 1 }} />
              <Typography sx={{ fontSize: 20, fontWeight: 800, color: C.ink }}>Test Submitted Successfully!</Typography>
              <Typography sx={{ fontSize: 13, color: C.muted, mt: 0.5 }}>
                Submitted on {fmtDateTime(result?.submittedAt)} · Time taken: {fmtSeconds(result?.timeSpentSeconds)}
              </Typography>

              {result?.score !== null && result?.score !== undefined ? (
                <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3, mb: 2 }} flexWrap="wrap" useFlexGap>
                  <Box sx={{ px: 3, py: 1.5, borderRadius: R, bgcolor: "#eef2ff", border: "1px solid #c7d2fe" }}>
                    <Typography sx={{ fontSize: 24, fontWeight: 800, color: "#4f46e5" }}>
                      {result.score}{result.maxScore ? ` / ${result.maxScore}` : ""}
                    </Typography>
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted }}>SCORE</Typography>
                  </Box>
                  {result.percentage !== null && result.percentage !== undefined ? (
                    <Box sx={{ px: 3, py: 1.5, borderRadius: R, bgcolor: result.passed === false ? "#fee2e2" : "#dcfce7", border: `1px solid ${result.passed === false ? "#fca5a5" : "#86efac"}` }}>
                      <Typography sx={{ fontSize: 24, fontWeight: 800, color: result.passed === false ? "#b91c1c" : "#15803d" }}>
                        {result.percentage}%
                      </Typography>
                      <Typography sx={{ fontSize: 11, fontWeight: 700, color: C.muted }}>
                        {result.passed === false ? "NEEDS IMPROVEMENT" : "PASSED"}
                      </Typography>
                    </Box>
                  ) : null}
                </Stack>
              ) : (
                <Alert severity="info" sx={{ maxWidth: 480, mx: "auto", mt: 2.5, borderRadius: R }}>
                  Your response has been recorded. Your teacher will review and publish your score soon.
                </Alert>
              )}
            </CardContent>
          </Card>
        ) : null}
      </Box>

      {/* Confirm Submit Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: R } }}>
        <DialogTitle sx={{ fontSize: 15, fontWeight: 800 }}>Submit Test?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 13, color: C.text }}>
            {questions.length
              ? `You have answered ${answeredCount} of ${questions.length} question(s).${answeredCount < questions.length ? ` ${questions.length - answeredCount} question(s) are still unanswered.` : ""} Are you ready to submit?`
              : "Confirm that you have completed this test and want to mark your submission as final?"}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button size="small" onClick={() => setConfirmOpen(false)} sx={{ textTransform: "none" }}>Cancel</Button>
          <Button size="small" variant="contained" disableElevation color="success" onClick={() => handleSubmit(false)}
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: R }}>
            Confirm Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
