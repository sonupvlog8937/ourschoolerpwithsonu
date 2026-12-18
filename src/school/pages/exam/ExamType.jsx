import React, { useMemo, useState } from "react";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar, FSelect, FText, DeleteConfirmDialog, cellText, useExamResource
} from "./examShared";

const RESOURCE = "type";
const STATUSES = ["Active","Inactive"];
const FIXED = { statuses: STATUSES, examResults: ["Pass","Fail","Absent"] };

export default function ExamType() {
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
    return ["name","code","commonType","maxMarks","duration","description","status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active" }); setFormError(""); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ name: record.name, code: record.code, commonType: record.commonType, maxMarks: record.maxMarks, duration: record.duration, description: record.description, status: record.status || "Active" });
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
    { key: "code", label: "Code" },
    { key: "commonType", label: "Common Type" },
    { key: "maxMarks", label: "Max Marks" },
    { key: "duration", label: "Duration (Min)" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Exam Type" description="Manage exam types like Unit Test, Half Yearly, Annual, etc." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Exam Type" : "Add Exam Type"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Exam Type" required value={form.name ?? ""} onChange={set("name")} />
        <FSelect label="Common Type" value={form.commonType} onChange={set("commonType")} options={optionList("commonTypes")} />
        <FText label="Max Marks" type="number" value={form.maxMarks ?? ""} onChange={set("maxMarks")} />
        <FText label="Duration (Min)" type="number" value={form.duration ?? ""} onChange={set("duration")} />
        <FText label="Code" value={form.code ?? ""} onChange={set("code")} />
        <FText label="Description" multiline value={form.description ?? ""} onChange={set("description")} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={FIXED.statuses} />
      </ExamFormDialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
