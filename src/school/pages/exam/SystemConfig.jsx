import React, { useMemo, useState } from "react";
import {
  ExamFormDialog, ExamNotices, ExamPageShell, ExamStatCards, ExamTable, ExamToolbar, FSelect, FText, DeleteConfirmDialog, cellText, useExamResource
} from "./examShared";

const RESOURCE = "system-config";
const STATUSES = ["Active","Inactive"];
const FIXED = { statuses: STATUSES, examResults: ["Pass","Fail","Absent"] };

export default function SystemConfig() {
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
    return ["name","key","value","description","status"].map((k) => cellText(r, k)).join(" ").toLowerCase().includes(search.trim().toLowerCase());
  }), [records, search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm({ status: "Active" }); setFormError(""); setOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    setForm({ name: record.name, key: record.key, value: record.value, description: record.description, status: record.status || "Active" });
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
    { key: "key", label: "Key" },
    { key: "value", label: "Value" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status" },
  ];

  return (
    <>
      <ExamPageShell title="Exam System Config" description="Configure exam system parameters like pass percentage and grading flags." onRefresh={refresh} onAdd={openCreate}>
        <ExamStatCards records={records} />
        <ExamToolbar search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} statuses={STATUSES} />
        <ExamTable columns={columns} records={visible} loading={loading} onEdit={openEdit} onDelete={setConfirmDelete} />
      </ExamPageShell>

      <ExamFormDialog open={open} onClose={() => setOpen(false)} title={editing ? "Edit Exam System Config" : "Add Exam System Config"} onSubmit={submit} saving={saving} error={formError}>
        <FText label="Config Name" required value={form.name ?? ""} onChange={set("name")} />
        <FText label="Key" value={form.key ?? ""} onChange={set("key")} />
        <FText label="Value" value={form.value ?? ""} onChange={set("value")} />
        <FText label="Description" multiline value={form.description ?? ""} onChange={set("description")} />
        <FSelect label="Status" value={form.status} onChange={set("status")} options={FIXED.statuses} />
      </ExamFormDialog>

      <DeleteConfirmDialog record={confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={() => { remove(confirmDelete._id); setConfirmDelete(null); }} />
      <ExamNotices error={error} success={success} dispatch={dispatch} />
    </>
  );
}
