import React, { useMemo, useState } from "react";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar, FSelect, FText, DeleteConfirmDialog, cellText, useExamResource
} from "./examShared";

const RESOURCE = "co-scholastic-grade";
const STATUSES = ["Active","Inactive"];
const FIXED = { statuses: STATUSES, examResults: ["Pass","Fail","Absent"] };

export default function CoScholasticGrade() {
  const { records, loading, saving, error, success, optionList, save, remove, refresh, dispatch } = useExamResource(RESOURCE);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: "Active" });
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const visible = useMemo(() => records.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (!search.trim()) return true;
    return ["name","gradePoint","description","status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active" }); setFormError(""); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ name: record.name, gradePoint: record.gradePoint, description: record.description, status: record.status || "Active" });
    setFormError(""); setOpen(true);
  };

  const submit = () => {
    setFormError("");
    if ((form.name === undefined || form.name === null || form.name === "" || (Array.isArray(form.name) && !form.name.length))) { setFormError("Please fill all required fields"); return; }
    save({ ...form }, editing?._id);
    setOpen(false); setForm({ status: "Active" }); setEditing(null);
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "gradePoint", label: "Grade Point" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Co-Scholastic Grading" description="Define co-scholastic grading scale and grade points." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Co-Scholastic Grading" : "Add Co-Scholastic Grading"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Grade Name" required value={form.name ?? ""} onChange={set("name")} />
        <FText label="Grade Point" type="number" value={form.gradePoint} onChange={set("gradePoint")} />
        <FText label="Description" multiline value={form.description ?? ""} onChange={set("description")} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={FIXED.statuses} />
      </ExamFormDialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
