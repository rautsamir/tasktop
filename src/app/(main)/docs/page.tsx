"use client";

import { useRouter } from "next/navigation";
import { GoogleDocsImport } from "@/components/GoogleDocsImport";

export default function DocsPage() {
  const router = useRouter();

  const handleExtracted = (count: number) => {
    if (count > 0) router.push("/");
  };

  return <GoogleDocsImport onExtracted={handleExtracted} />;
}
