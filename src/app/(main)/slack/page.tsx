"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SlackImport } from "@/components/SlackImport";
import type { Account } from "@/types/tasktop";

export default function SlackPage() {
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

  return <SlackImport accounts={accounts} onCreated={handleCreated} />;
}
