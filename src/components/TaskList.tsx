"use client";

import { useState, useMemo } from "react";
import type { Task, Account } from "@/types/tasktop";
import { TaskRow } from "./TaskRow";

const CATEGORY_LABELS: Record<string, string> = {
  question: "Question",
  use_case_discovery: "Use case discovery",
  troubleshooting: "Troubleshooting",
  demo: "Demo",
  poc: "POC",
  follow_up: "Follow-up",
  other: "Other",
};

export function TaskList({
  tasks,
  accounts,
  onUpdate,
}: {
  tasks: Task[];
  accounts: Account[];
  onUpdate: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "todo" | "done">("all");
  const [filterAccountId, setFilterAccountId] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<string>("");

  const filtered = useMemo(() => {
    let list =
      filter === "all"
        ? tasks
        : filter === "done"
          ? tasks.filter((t) => t.status === "done")
          : tasks.filter((t) => t.status !== "done");
    if (filterAccountId) {
      const id = Number(filterAccountId);
      list = list.filter((t) => t.accountId === id);
    }
    if (filterCategory) {
      list = list.filter((t) => t.category === filterCategory);
    }
    return list;
  }, [tasks, filter, filterAccountId, filterCategory]);

  if (tasks.length === 0) {
    return (
      <p className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 text-center text-zinc-500">
        No tasks yet. Add one manually or paste meeting notes to extract tasks.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "todo", "done"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded px-2 py-1 text-sm ${
              filter === f ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {f === "all" ? "All" : f === "todo" ? "To do" : "Done"}
          </button>
        ))}
        <span className="mx-1 text-zinc-600">|</span>
        <select
          value={filterAccountId}
          onChange={(e) => setFilterAccountId(e.target.value)}
          className="rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm text-zinc-300"
        >
          <option value="">All accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm text-zinc-300"
        >
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <ul className="divide-y divide-zinc-800 rounded-lg border border-zinc-800 bg-[#18181b]">
        {filtered.map((task) => (
          <TaskRow key={task.id} task={task} onUpdate={onUpdate} />
        ))}
      </ul>
    </div>
  );
}
