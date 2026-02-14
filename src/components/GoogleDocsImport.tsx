"use client";

import { useState, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

type DocFile = { id: string; name: string; webViewLink?: string };

export function GoogleDocsImport({
  onExtracted,
}: {
  onExtracted: (count: number) => void;
}) {
  const { data: session, status } = useSession();
  const [docs, setDocs] = useState<DocFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleConfigured, setGoogleConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/config")
      .then((r) => r.json())
      .then((data) => setGoogleConfigured(data.googleConfigured === true))
      .catch(() => setGoogleConfigured(false));
  }, []);

  useEffect(() => {
    if (session) {
      setLoading(true);
      fetch("/api/google/docs")
        .then((r) => r.json())
        .then((data) => {
          if (data.files) setDocs(data.files);
          if (data.error) setError(data.error);
        })
        .finally(() => setLoading(false));
    } else {
      setDocs([]);
      setError(null);
    }
  }, [session]);

  const handleExtract = async (doc: DocFile) => {
    setExtracting(true);
    setError(null);
    try {
      const res = await fetch("/api/google/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docId: doc.id,
          docUrl: doc.webViewLink ?? `https://docs.google.com/document/d/${doc.id}/edit`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to extract tasks");
        return;
      }
      const count = data.created ?? 0;
      onExtracted(count);
    } finally {
      setExtracting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="rounded-lg border border-zinc-800 bg-[#18181b] p-6">
        <p className="text-zinc-500">Loading…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-6">
        <p className="text-sm text-zinc-400">
          Sign in with Google to list your Docs and extract tasks from them.
        </p>
        {googleConfigured === false && (
          <div className="rounded border border-amber-800 bg-amber-950/40 p-4 text-sm text-amber-200">
            <p className="font-medium">Google sign-in is not configured yet.</p>
            <p className="mt-2 text-amber-200/90">
              Add your Google OAuth credentials to <code className="rounded bg-zinc-800 px-1">.env.local</code> and restart the dev server:
            </p>
            <pre className="mt-2 overflow-x-auto rounded bg-zinc-900 p-3 text-xs">
{`GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret`}
            </pre>
            <p className="mt-2 text-amber-200/90">
              In Google Cloud Console: create an OAuth 2.0 Client ID (Web application), add authorized redirect URI{" "}
              <code className="rounded bg-zinc-800 px-1">http://localhost:3000/api/auth/callback/google</code>, and enable the Drive API.
            </p>
          </div>
        )}
        {googleConfigured === true && (
          <button
            onClick={() => signIn("google")}
            className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
          >
            Sign in with Google
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-lg border border-zinc-800 bg-[#18181b] p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">
          Select a Google Doc to extract action items as tasks.
        </p>
        <button
          onClick={() => signOut()}
          className="text-sm text-zinc-500 hover:text-white"
        >
          Sign out
        </button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {loading ? (
        <p className="text-zinc-500">Loading your docs…</p>
      ) : docs.length === 0 ? (
        <p className="text-zinc-500">No Google Docs found.</p>
      ) : (
        <ul className="space-y-2">
          {docs.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center justify-between rounded border border-zinc-700 bg-zinc-900 px-3 py-2"
            >
              <span className="truncate text-white">{doc.name}</span>
              <div className="flex shrink-0 gap-2">
                {doc.webViewLink && (
                  <a
                    href={doc.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:underline"
                  >
                    Open
                  </a>
                )}
                <button
                  onClick={() => handleExtract(doc)}
                  disabled={extracting}
                  className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Extract tasks
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
