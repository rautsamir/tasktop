"use client";

import { useState } from "react";
import type { Task } from "@/types/tasktop";

export function TaskRow({
  task,
  onUpdate,
}: {
  task: Task;
  onUpdate: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [updating, setUpdating] = useState(false);

  const openInCursor = async () => {
    const res = await fetch(
      `/api/prompt?taskId=${task.id}&cursor=1`
    );
    if (!res.ok) return;
    const { url } = await res.json();
    window.location.href = url;
    await updateStatus("sent_to_agent");
    onUpdate();
  };

  const copyPrompt = async () => {
    const res = await fetch(`/api/prompt?taskId=${task.id}`);
    if (!res.ok) return;
    const { promptText } = await res.json();
    await navigator.clipboard.writeText(promptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const updateStatus = async (status: string) => {
    if (updating) return;
    setUpdating(true);
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      onUpdate();
    } finally {
      setUpdating(false);
    }
  };

  const toggleDone = () => {
    const next = task.status === "done" ? "todo" : "done";
    updateStatus(next);
  };

  return (
    <li className="flex flex-col gap-2 px-4 py-3 hover:bg-zinc-800/50 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleDone}
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-600 transition-colors hover:border-zinc-500"
            aria-label={task.status === "done" ? "Mark not done" : "Mark done"}
          >
            {task.status === "done" ? (
              <span className="text-green-500">✓</span>
            ) : null}
          </button>
          <div>
            <span
              className={
                task.status === "done"
                  ? "text-zinc-500 line-through"
                  : "text-white"
              }
            >
              {task.title}
            </span>
            {(task.accountName || task.category) && (
              <span className="ml-2 inline-flex flex-wrap gap-1.5">
                {task.accountName && (
                  <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-xs text-zinc-300">
                    {task.accountName}
                  </span>
                )}
                {task.category && (
                  <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-xs text-zinc-400">
                    {task.category.replace(/_/g, " ")}
                  </span>
                )}
              </span>
            )}
            {task.source && (
              <a
                href={task.source}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 text-xs text-blue-400 hover:underline"
              >
                Source
              </a>
            )}
          </div>
        </div>
        {task.description && (
          <p className="mt-1 truncate pl-7 text-sm text-zinc-500">
            {task.description}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
        <button
          onClick={openInCursor}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Open in Cursor
        </button>
        <button
          onClick={copyPrompt}
          className="rounded border border-zinc-600 bg-zinc-800 px-3 py-1.5 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
      </div>
    </li>
  );
}
