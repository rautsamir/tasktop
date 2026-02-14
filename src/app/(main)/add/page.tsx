"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TaskForm } from "@/components/TaskForm";
import type { Account } from "@/types/tasktop";

export default function AddTaskPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    fetch("/api/accounts")
      .then((r) => r.ok ? r.json() : [])
      .then(setAccounts)
      .catch(() => {});
  }, []);

  const handleCreated = () => {
    router.push("/");
  };

  return (
    <TaskForm
      accounts={accounts}
      onCreated={handleCreated}
      onAccountsChange={async () => {
        try {
          const r = await fetch("/api/accounts");
          if (r.ok) setAccounts(await r.json());
        } catch {
          // ignore
        }
      }}
    />
  );
}
