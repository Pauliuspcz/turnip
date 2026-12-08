export type Status = "draft" | "submitted";

export type Incident = {
  id: string;
  reference: string;
  description: string;
  category: string | null;
  cause: string | null;
  project: string | null;
  status: Status;
  anonymous: boolean;
  reporterName: string | null;
  image: string | null;
  createdAt: string;
};

export type Experience = {
  id: string;
  reference: string;
  description: string;
  category: string | null;
  project: string | null;
  status: Status;
  anonymous: boolean;
  reporterName: string | null;
  image: string | null;
  createdAt: string;
};
