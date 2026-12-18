import React, { useMemo, useState } from "react";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar, FSelect, DeleteConfirmDialog, cellText, useExamResource
} from "./examShared";

const RESOURCE = "terms";
const STATUSES = ["Active", "Inactive"];

// Standard exam terms — user can also type a custom one (freeSolo)
const TERM_OPTIONS = [
  "Term 1", "Term 2", "Term 3", "Term 4",
  "Half Yearly", "Pre-Board", "Board Exam", "Annual", "Final Exam",
];

export default function Terms() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", status: "Active" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  // dropdown options: standard terms + any custom terms already saved
  const termOptions = useMemo(() => {
    const existing = records.map((r) => r.name).filter(Boolean);
    return [...new Set([...TERM_OPTIONS, ...existing])];
  }, [records]);

  const visible = useMemo(() => records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!search.trim()) return true;
    return ["name", "session", "status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const defaultSession = () => optionList("sessions")?.[0]?.value || "";

  const openCreate = () => { setEditing(null); setForm({ name: "", status: "Active" }); setFormError(""); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ name: record.name || "", status: record.status || "Active" });
    setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    const name = typeof form.name === "string" ? form.name.trim() : "";
    if (!name) { setFormError("Please select an Exam Term"); return; }
    save({
      name,
      session: editing?.session || defaultSession(),
      status: form.status,
    }, editing?._id);
    setOpen(false); setForm({ name: "", status: "Active" }); setEditing(null);
  };

  const columns = [
    { key: "name", label: "Exam Term" },
    { key: "session", label: "Session" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Exam Terms" description="Select the exam terms (e.g. Term 1, Term 2, Annual) for the current session." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Exam Term" : "Add Exam Term"} onSubmit={submit} saving={saving} error={formError}>
        <FSelect label="Exam Term" required value={form.name} onChange={set("name")} options={termOptions} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={STATUSES} />
      </ExamFormDialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
