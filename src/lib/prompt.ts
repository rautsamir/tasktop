/**
 * Build prompt text for a task (for Copy prompt or Cursor deeplink).
 */
export function buildPromptForTask(task: {
  title: string;
  description?: string | null;
  owner?: string | null;
  dueDate?: string | null;
  source?: string | null;
  accountName?: string | null;
  category?: string | null;
}) {
  const parts: string[] = [
    `Task: ${task.title}`,
    "",
    task.accountName ? `Account: ${task.accountName}` : "",
    task.category ? `Category: ${task.category.replace(/_/g, " ")}` : "",
    task.description ? `Description: ${task.description}` : "",
    task.owner ? `Owner: ${task.owner}` : "",
    task.dueDate ? `Due: ${task.dueDate}` : "",
    task.source ? `Source: ${task.source}` : "",
  ].filter(Boolean);
  parts.push("", "Please implement or address this task. Confirm when done.");
  return parts.join("\n");
}
