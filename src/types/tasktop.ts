export type Task = {
  id: number;
  title: string;
  description: string | null;
  source: string | null;
  sourceType: string | null;
  owner: string | null;
  dueDate: string | null;
  status: string | null;
  assignedAgent: string | null;
  accountId: number | null;
  category: string | null;
  accountName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Account = {
  id: number;
  name: string;
  aeName: string | null;
  createdAt: string;
  updatedAt: string;
};
