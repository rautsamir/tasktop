"use client";

import { useState } from "react";
import type { Account } from "@/types/tasktop";

export function AccountsManager({
  accounts,
  onUpdate,
}: {
  accounts: Account[];
  onUpdate: () => void;
}) {
  const [name, setName] = useState("");
  const [aeName, setAeName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), aeName: aeName.trim() || null }),
      });
      if (res.ok) {
        setName("");
        setAeName("");
        onUpdate();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-zinc-800 bg-[#18181b] p-6">
        <p className="mb-4 text-sm text-zinc-400">
          Add the accounts (customers) you work with and the Account Executive (AE) for each. Then tie tasks to an account when adding or editing them.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="accountName" className="mb-1 block text-sm font-medium text-zinc-400">
              Account name
            </label>
            <input
              id="accountName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Corp"
              className="w-56 rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="aeName" className="mb-1 block text-sm font-medium text-zinc-400">
              AE (Account Executive)
            </label>
            <input
              id="aeName"
              type="text"
              value={aeName}
              onChange={(e) => setAeName(e.target.value)}
              placeholder="e.g. Jane Smith"
              className="w-56 rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Adding…" : "Add account"}
          </button>
        </form>
      </div>
      {accounts.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-[#18181b] p-6">
          <p className="mb-3 text-sm font-medium text-zinc-400">Your accounts</p>
          <ul className="space-y-2">
            {accounts.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
              >
                <span className="font-medium text-white">{a.name}</span>
                {a.aeName && (
                  <span className="text-sm text-zinc-500">AE: {a.aeName}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
