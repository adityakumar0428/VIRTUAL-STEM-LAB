
import { supabase } from "../lib/supabase";

export type ProgressStatus = "started" | "completed";

export interface ExperimentProgress {
  id: string;
  user_id: string;
  experiment_id: string;
  status: ProgressStatus;
  started_at: string;
  completed_at: string | null;
}

// Get the logged-in student's progress for one experiment
export async function getExperimentProgress(
  experimentId: string
): Promise<ExperimentProgress | null> {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Please log in to view your progress.");

  const { data, error } = await supabase
    .from("experiment_progress")
    .select("*")
    .eq("user_id", user.id)
    .eq("experiment_id", experimentId)
    .maybeSingle();

  if (error) throw error;

  return data as ExperimentProgress | null;
}

// Start an experiment
export async function startExperiment(
  experimentId: string
): Promise<ExperimentProgress> {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Please log in first.");

  // Check whether progress already exists
  const existing = await getExperimentProgress(experimentId);

  if (existing) return existing;

  const { data, error } = await supabase
    .from("experiment_progress")
    .insert({
      user_id: user.id,
      experiment_id: experimentId,
      status: "started",
    })
    .select()
    .single();

  if (error) {
    // Handle a possible duplicate insert
    if (error.code === "23505") {
      const current = await getExperimentProgress(experimentId);
      if (current) return current;
    }

    throw error;
  }

  return data as ExperimentProgress;
}

// Mark an experiment as completed
export async function completeExperiment(
  experimentId: string
): Promise<ExperimentProgress> {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Please log in first.");

  const { data, error } = await supabase
    .from("experiment_progress")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("user_id", user.id)
    .eq("experiment_id", experimentId)
    .select()
    .single();

  if (error) throw error;

  return data as ExperimentProgress;
}
