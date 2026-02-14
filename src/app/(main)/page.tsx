"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TaskList } from "@/components/TaskList";
import type { Task, Account } from "@/types/tasktop";

export default function TaskListPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/tasks", { signal: controller.signal });
      if (res.ok) setTasks(await res.json());
    } catch {
      // ignore
    } finally {
      clearTimeout(t);
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const res = await fetch("/api/accounts");
      if (res.ok) setAccounts(await res.json());
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchAccounts();
  }, []);

  return (
    <div className="relative">
      {loading && (
        <p className="absolute right-0 top-0 text-xs text-zinc-500">Updating…</p>
      )}
      <TaskList tasks={tasks} accounts={accounts} onUpdate={fetchTasks} />
    </div>
  );
}
