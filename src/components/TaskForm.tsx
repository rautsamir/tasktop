"use client";

import { useState } from "react";
import type { Account } from "@/types/tasktop";

const CATEGORIES = [
  { value: "question", label: "Question" },
  { value: "use_case_discovery", label: "Use case discovery" },
  { value: "troubleshooting", label: "Troubleshooting" },
  { value: "demo", label: "Demo" },
  { value: "poc", label: "POC" },
  { value: "follow_up", label: "Follow-up" },
  { value: "other", label: "Other" },
] as const;

export function TaskForm({
  accounts,
  onCreated,
  onAccountsChange,
}: {
  accounts: Account[];
  onCreated: () => void;
  onAccountsChange?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [source, setSource] = useState("");
  const [accountId, setAccountId] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          owner: owner.trim() || null,
          dueDate: dueDate || null,
          source: source.trim() || null,
          sourceType: "manual",
          accountId: accountId ? Number(accountId) : null,
          category: category || null,
        }),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setOwner("");
        setDueDate("");
        setSource("");
        setAccountId("");
        setCategory("");
        onCreated();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-6"
    >
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-zinc-400">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Add retry logic to sync job"
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          required
        />
      </div>
      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-zinc-400">
          Description (optional)
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Context, acceptance criteria..."
          rows={3}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="account" className="mb-1 block text-sm font-medium text-zinc-400">
            Account
          </label>
          <select
            id="account"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">— None —</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}{a.aeName ? ` (AE: ${a.aeName})` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-zinc-400">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">— None —</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="owner" className="mb-1 block text-sm font-medium text-zinc-400">
            Owner
          </label>
          <input
            id="owner"
            type="text"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="dueDate" className="mb-1 block text-sm font-medium text-zinc-400">
            Due date
          </label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label htmlFor="source" className="mb-1 block text-sm font-medium text-zinc-400">
          Source link (Google Doc, Slack, etc.)
        </label>
        <input
          id="source"
          type="url"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="https://..."
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add task"}
      </button>
    </form>
  );
}
