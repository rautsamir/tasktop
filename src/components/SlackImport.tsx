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
];

export function SlackImport({
  accounts,
  onCreated,
}: {
  accounts: Account[];
  onCreated: () => void;
}) {
  const [slackUrl, setSlackUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [accountId, setAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slackUrl.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/slack/task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slackUrl: slackUrl.trim(),
          title: title.trim() || undefined,
          description: description.trim() || undefined,
          accountId: accountId ? Number(accountId) : null,
          category: category || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to create task");
        return;
      }
      setSlackUrl("");
      setTitle("");
      setDescription("");
      setAccountId("");
      setCategory("");
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-6"
    >
      <p className="text-sm text-zinc-400">
        Paste a Slack message link to create a task linked to that conversation.
      </p>
      <div>
        <label htmlFor="slackUrl" className="mb-1 block text-sm font-medium text-zinc-400">
          Slack message URL
        </label>
        <input
          id="slackUrl"
          type="url"
          value={slackUrl}
          onChange={(e) => setSlackUrl(e.target.value)}
          placeholder="https://your-workspace.slack.com/archives/C01234/p0123456789012345"
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          required
        />
      </div>
      <div>
        <label htmlFor="slackTitle" className="mb-1 block text-sm font-medium text-zinc-400">
          Task title (optional)
        </label>
        <input
          id="slackTitle"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Follow up on security question"
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="slackDesc" className="mb-1 block text-sm font-medium text-zinc-400">
          Description (optional)
        </label>
        <textarea
          id="slackDesc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="slackAccount" className="mb-1 block text-sm font-medium text-zinc-400">
            Account (optional)
          </label>
          <select
            id="slackAccount"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">— None —</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="slackCategory" className="mb-1 block text-sm font-medium text-zinc-400">
            Category (optional)
          </label>
          <select
            id="slackCategory"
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
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add task from Slack"}
      </button>
    </form>
  );
}
