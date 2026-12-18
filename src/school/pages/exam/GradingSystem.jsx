import React, { useMemo, useState } from "react";
import {
  Alert, Box, Button, Chip, Grid, IconButton, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Add, Delete, Edit, Save } from "@mui/icons-material";
import {
  DeleteConfirmDialog, ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards,
  ExamToolbar, FCustomRows, FSelect, FText, themeFor, useExamResource,
} from "./examShared";

const RESOURCE = "grading-system";
const STATUSES = ["Active", "Inactive"];
const FONT = 12;

const bandPayload = (record, grades) => ({
  name: record.name,
  session: record.session || "",
  grades,
  status: record.status || "Active",
});

export default function GradingSystem() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Active" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [bandEdit, setBandEdit] = useState(null); // { record, index } index=-1 for add
  const [bandForm, setBandForm] = useState({ grade: "", minPercentage: "", gradePoint: "", description: "" });
  const [bandDelete, setBandDelete] = useState(null); // { record, index }

  const t = useMemo(() => themeFor("Grading System"), []);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setBand = (key) => (value) => setBandForm((prev) => ({ ...prev, [key]: value }));

  const visible = useMemo(() => records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const bandText = (r.grades || []).map((g) => `${g.grade} ${g.minPercentage} ${g.gradePoint} ${g.description || ""}`).join(" ");
    return [r.name, r.session, r.status, bandText].join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active" }); setFormError(""); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ name: record.name, session: record.session, grades: record.grades, status: record.status || "Active" });
    setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if (!form.name) { setFormError("Please fill all required fields"); return; }
    save({ ...form }, editing?._id);
    setOpen(false); setForm({ status: "Active" }); setEditing(null);
  };

  const openBandAdd = (record) => {
    setBandEdit({ record, index: -1 });
    setBandForm({ grade: "", minPercentage: "", gradePoint: "", description: "" });
  };
  const openBandEdit = (record, index) => {
    const g = (record.grades || [])[index] || {};
    setBandEdit({ record, index });
    setBandForm({ grade: g.grade ?? "", minPercentage: g.minPercentage ?? "", gradePoint: g.gradePoint ?? "", description: g.description ?? "" });
  };

  const submitBand = () => {
    if (!bandForm.grade) return;
    const { record, index } = bandEdit;
    const grades = [...(record.grades || [])];
    const band = {
      grade: bandForm.grade,
      minPercentage: bandForm.minPercentage === "" ? "" : Number(bandForm.minPercentage),
      gradePoint: bandForm.gradePoint === "" ? "" : Number(bandForm.gradePoint),
      description: bandForm.description || "",
    };
    if (index === -1) grades.push(band);
    else grades[index] = band;
    save(bandPayload(record, grades), record._id);
    setBandEdit(null);
  };

  const confirmBandDelete = () => {
    const { record, index } = bandDelete;
    const grades = (record.grades || []).filter((_, i) => i !== index);
    save(bandPayload(record, grades), record._id);
    setBandDelete(null);
  };

  const headCell = { fontSize: 10.5, fontWeight: 700, color: "#fff", py: 0.9, whiteSpace: "nowrap", letterSpacing: 0.4, textTransform: "uppercase", border: 0 };
  const headBg = `linear-gradient(135deg, ${t.c1}, ${t.c2})`;

  return (
    <>
      <ExamPageShell title="Grading System" description="Define grading patterns with mark ranges and remarks." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />

        {loading ? (
          <Box sx={{ display: "grid", placeItems: "center", minHeight: 220 }}>
            <Box sx={{ width: 30, height: 30, borderRadius: "50%", border: `3px solid ${t.tint}`, borderTopColor: t.c1, animation: "spin 0.8s linear infinite", "@keyframes spin": { to: { transform: "rotate(360deg)" } } }} />
          </Box>
        ) : visible.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 7, color: "#94a3b8" }}>
            <Typography sx={{ fontSize: FONT, fontWeight: 600 }}>No Data</Typography>
          </Box>
        ) : (
          <Stack spacing={1.5}>
            {visible.map((record) => {
              const grades = Array.isArray(record.grades) ? record.grades : [];
              const statusColor = record.status === "Active" ? "#16a34a" : "#64748b";
              return (
                <Box key={record._id} sx={{
                  borderRadius: "3px", border: `1px solid ${t.c1}22`, background: "#fff", overflow: "hidden",
                  transition: "box-shadow .2s, transform .2s",
                  "&:hover": { boxShadow: `0 6px 20px ${t.c1}1f`, transform: "translateY(-1px)" },
                }}>
                  {/* Pattern header */}
                  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1.8, py: 1.3, background: t.tint, borderBottom: `1px solid ${t.c1}18` }}>
                    <Box sx={{ width: 8, height: 26, borderRadius: "3px", background: headBg, flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0f172a" }}>{record.name || "-"}</Typography>
                      <Typography sx={{ fontSize: 10.5, color: "#64748b" }}>
                        {record.session ? `Session: ${record.session}` : ""}{record.session ? "  •  " : ""}{grades.length} grade(s)
                      </Typography>
                    </Box>
                    <Chip size="small" label={record.status || "Active"}
                      sx={{ height: 20, fontSize: 10.5, fontWeight: 700, borderRadius: "3px", background: `${statusColor}18`, color: statusColor, border: `1px solid ${statusColor}44` }} />
                    <Tooltip title="Edit Pattern" arrow>
                      <IconButton size="small" onClick={() => openEdit(record)}
                        sx={{ color: "#2563eb", background: "#eff6ff", borderRadius: "3px", transition: "all .2s", "&:hover": { background: "#2563eb", color: "#fff", transform: "translateY(-2px)" } }}>
                        <Edit sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Pattern" arrow>
                      <IconButton size="small" onClick={() => setConfirmDelete(record)}
                        sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: "3px", transition: "all .2s", "&:hover": { background: "#e11d48", color: "#fff", transform: "translateY(-2px)" } }}>
                        <Delete sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>

                  {/* Grade bands table */}
                  <Box sx={{ overflowX: "auto" }}>
                    <Table size="small" sx={{ "& .MuiTableCell-root": { fontSize: FONT, borderColor: `${t.c1}14`, color: "#334155" } }}>
                      <TableHead>
                        <TableRow sx={{ background: headBg }}>
                          <TableCell sx={headCell}>Grade</TableCell>
                          <TableCell sx={headCell}>Min %</TableCell>
                          <TableCell sx={headCell}>Points</TableCell>
                          <TableCell sx={headCell}>Description</TableCell>
                          <TableCell sx={{ ...headCell, textAlign: "center" }}>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {grades.length ? grades.map((g, i) => (
                          <TableRow key={i} hover sx={{ "&:nth-of-type(even)": { background: `${t.tint}66` }, transition: "background .2s" }}>
                            <TableCell sx={{ fontWeight: 700, color: t.c1 }}>{g.grade || "-"}</TableCell>
                            <TableCell>{g.minPercentage !== undefined && g.minPercentage !== null && g.minPercentage !== "" ? `${g.minPercentage}%` : "-"}</TableCell>
                            <TableCell>{g.gradePoint !== undefined && g.gradePoint !== null && g.gradePoint !== "" ? g.gradePoint : "-"}</TableCell>
                            <TableCell sx={{ color: "#64748b" }}>{g.description || "-"}</TableCell>
                            <TableCell sx={{ whiteSpace: "nowrap", textAlign: "center" }}>
                              <Tooltip title="Change Grade" arrow>
                                <IconButton size="small" onClick={() => openBandEdit(record, i)}
                                  sx={{ mr: 0.6, color: "#2563eb", background: "#eff6ff", borderRadius: "3px", transition: "all .2s", "&:hover": { background: "#2563eb", color: "#fff", transform: "translateY(-2px)" } }}>
                                  <Edit sx={{ fontSize: 13 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Grade" arrow>
                                <IconButton size="small" onClick={() => setBandDelete({ record, index: i })}
                                  sx={{ color: "#e11d48", background: "#fff1f2", borderRadius: "3px", transition: "all .2s", "&:hover": { background: "#e11d48", color: "#fff", transform: "translateY(-2px)" } }}>
                                  <Delete sx={{ fontSize: 13 }} />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        )) : (
                          <TableRow>
                            <TableCell colSpan={5} align="center" sx={{ py: 3, color: "#94a3b8", border: 0 }}>
                              No grades defined — click "Add Grade" below
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Box>

                  {/* Add grade */}
                  <Box sx={{ px: 1.8, py: 1, borderTop: `1px dashed ${t.c1}33`, display: "flex", justifyContent: "flex-end" }}>
                    <Button size="small" startIcon={<Add />} onClick={() => openBandAdd(record)}
                      sx={{ textTransform: "none", fontSize: FONT, fontWeight: 600, color: t.c1, border: `1px dashed ${t.c1}88`, borderRadius: "3px", background: "#fff", "&:hover": { background: `${t.c1}12`, borderColor: t.c1, transform: "translateY(-1px)" } }}>
                      Add Grade
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </ExamPageShell>

      {/* Whole-pattern create/edit dialog (unchanged) */}
      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Grading System" : "Add Grading System"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Pattern Name" required value={form.name ?? ""} onChange={set("name")} />
        <FSelect label="Session" value={form.session} onChange={set("session")} options={optionList("sessions")} />
        <FCustomRows label="Grading Pattern" rows={form.grades} onChange={set("grades")} columns={[{ key: "grade", label: "Grade", type: "text" }, { key: "minPercentage", label: "Min %", type: "num" }, { key: "gradePoint", label: "Points", type: "num" }, { key: "description", label: "Description", type: "text" }]} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={STATUSES} />
      </ExamFormDialog>

      {/* Single grade band add/edit dialog */}
      <ExamFormDialog
        open={Boolean(bandEdit)} onClose={() => setBandEdit(null)}
        title={bandEdit?.index === -1 ? "Add Grade" : "Change Grade"}
        onSubmit={submitBand} saving={saving} submitLabel="Save"
      >
        <FText label="Grade" required value={bandForm.grade} onChange={setBand("grade")} />
        <FText label="Min %" type="number" value={bandForm.minPercentage} onChange={setBand("minPercentage")} />
        <FText label="Points" type="number" value={bandForm.gradePoint} onChange={setBand("gradePoint")} />
        <FText label="Description" value={bandForm.description} onChange={setBand("description")} />
      </ExamFormDialog>

      {/* Grade band delete confirm */}
      {bandDelete ? (
        <ExamFormDialog open onClose={() => setBandDelete(null)} title="Delete Grade" onSubmit={confirmBandDelete} saving={saving} submitLabel="Delete">
          <Grid item xs={12}>
            <Alert severity="warning" sx={{ fontSize: FONT }}>Delete grade "{bandDelete.record?.grades?.[bandDelete.index]?.grade}" from "{bandDelete.record?.name}"? This cannot be undone.</Alert>
          </Grid>
        </ExamFormDialog>
      ) : null}

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
