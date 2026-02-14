export default function HelpPage() {
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-900/60 p-6 text-sm text-zinc-300">
      <p className="mb-3 font-medium text-white">Use cases</p>
      <ul className="list-inside list-disc space-y-1 text-zinc-400">
        <li><strong className="text-zinc-300">Central task list</strong> — One place for everything from meetings, Slack, and docs.</li>
        <li><strong className="text-zinc-300">Meeting notes → tasks</strong> — Paste notes from customer calls; AI extracts action items (or add tasks manually).</li>
        <li><strong className="text-zinc-300">Slack → tasks</strong> — Paste a Slack message URL to create a task linked to that thread.</li>
        <li><strong className="text-zinc-300">Google Docs → tasks</strong> — Sign in with Google, pick a Doc, extract action items as tasks.</li>
        <li><strong className="text-zinc-300">Feed tasks to AI agents</strong> — Use &quot;Open in Cursor&quot; (deeplink) or &quot;Copy prompt&quot; for Copilot/Windsurf/CLI.</li>
        <li><strong className="text-zinc-300">Accounts &amp; AEs</strong> — Add accounts (customers) and the AE you work with; tie tasks to an account and category.</li>
      </ul>
      <p className="mt-4 font-medium text-white">How to use</p>
      <ol className="mt-1 list-inside list-decimal space-y-1 text-zinc-400">
        <li>Under <strong className="text-zinc-300">Accounts</strong>, add your accounts and the AE for each.</li>
        <li>Add tasks via <strong className="text-zinc-300">Add task</strong>, <strong className="text-zinc-300">Meeting notes</strong>, <strong className="text-zinc-300">From Slack</strong>, or <strong className="text-zinc-300">Google Docs</strong>; optionally pick an account and category.</li>
        <li>Open <strong className="text-zinc-300">Task list</strong> to filter by account/category and mark done.</li>
        <li>Click <strong className="text-zinc-300">Open in Cursor</strong> or <strong className="text-zinc-300">Copy prompt</strong> to hand off to an AI tool.</li>
      </ol>
    </div>
  );
}
