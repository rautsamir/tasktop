"use client";

import { useEffect, useState } from "react";
import { AccountsManager } from "@/components/AccountsManager";
import type { Account } from "@/types/tasktop";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    fetch("/api/accounts")
      .then((r) => r.ok ? r.json() : [])
      .then(setAccounts)
      .catch(() => {});
  }, []);

  const refresh = async () => {
    try {
      const res = await fetch("/api/accounts");
      if (res.ok) setAccounts(await res.json());
    } catch {
      // ignore
    }
  };

  return <AccountsManager accounts={accounts} onUpdate={refresh} />;
}
