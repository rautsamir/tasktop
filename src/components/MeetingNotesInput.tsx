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

export function MeetingNotesInput({
  accounts,
  onExtracted,
}: {
  accounts: Account[];
  onExtracted: (count: number) => void;
}) {
  const [notes, setNotes] = useState("");
  const [sourceLink, setSourceLink] = useState("");
  const [accountId, setAccountId] = useState("");
  const [category, setCategory] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    setExtracting(true);
    setError(null);
    try {
      const res = await fetch("/api/extract-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: notes.trim(),
          sourceLink: sourceLink.trim() || null,
          accountId: accountId ? Number(accountId) : null,
          category: category || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to extract tasks");
        return;
      }
      const count = data.created ?? 0;
      onExtracted(count);
      if (count > 0) {
        setNotes("");
        setSourceLink("");
      }
    } finally {
      setExtracting(false);
    }
  };

  return (
    <form
      onSubmit={handleExtract}
      className="space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-6"
    >
      <p className="text-sm text-zinc-400">
        Paste meeting notes below. We’ll use AI to extract action items as tasks.
      </p>
      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium text-zinc-400">
          Meeting notes
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste notes from your customer call... e.g.&#10;- John to follow up on POC by Friday&#10;- We agreed to add SSO in Q2&#10;- Sarah will send architecture doc"
          rows={10}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="notesAccount" className="mb-1 block text-sm font-medium text-zinc-400">
            Account (optional)
          </label>
          <select
            id="notesAccount"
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
          <label htmlFor="notesCategory" className="mb-1 block text-sm font-medium text-zinc-400">
            Category (optional)
          </label>
          <select
            id="notesCategory"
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
      <div>
        <label htmlFor="sourceLink" className="mb-1 block text-sm font-medium text-zinc-400">
          Source link (optional, e.g. Google Doc)
        </label>
        <input
          id="sourceLink"
          type="url"
          value={sourceLink}
          onChange={(e) => setSourceLink(e.target.value)}
          placeholder="https://docs.google.com/..."
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}
      <button
        type="submit"
        disabled={extracting || !notes.trim()}
        className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {extracting ? "Extracting…" : "Extract tasks"}
      </button>
    </form>
  );
}
