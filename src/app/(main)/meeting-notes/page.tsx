"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MeetingNotesInput } from "@/components/MeetingNotesInput";
import type { Account } from "@/types/tasktop";

export default function MeetingNotesPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    fetch("/api/accounts")
      .then((r) => r.ok ? r.json() : [])
      .then(setAccounts)
      .catch(() => {});
  }, []);

  const handleExtracted = (count: number) => {
    if (count > 0) router.push("/");
  };

  return <MeetingNotesInput accounts={accounts} onExtracted={handleExtracted} />;
}
