
export type ExperimentSubject =
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Mathematics"
  | "Engineering";

export type ExperimentDifficulty =
  | "Beginner"
  | "Intermediate"
  | "Advanced";

export interface Experiment {
  id: string;
  title: string;
  slug: string;
  subject: ExperimentSubject;
  description: string;
  difficulty: ExperimentDifficulty;
  duration_minutes: number;
  materials: string[];
  procedure: string[];
  safety_notes: string | null;
  image_url: string | null;
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
}
