export type Status = "draft" | "submitted";

export type Incident = {
  id: string;
  description: string;
  category: string | null;
  cause: string | null;
  status: Status;
  anonymous: boolean;
  createdAt: string;
};

export type Experience = {
  id: string;
  description: string;
  category: string | null;
  status: Status;
  anonymous: boolean;
  createdAt: string;
};
