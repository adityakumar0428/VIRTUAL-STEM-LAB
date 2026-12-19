
import { supabase } from "../lib/supabase";
import type { Experiment } from "../types/experiment";

export async function getExperiments(): Promise<Experiment[]> {
  const { data, error } = await supabase
    .from("experiments")
    .select(`
      id,
      title,
      slug,
      subject,
      description,
      difficulty,
      duration_minutes,
      materials,
      procedure,
      safety_notes,
      image_url,
      status,
      created_at,
      updated_at
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching experiments:", error.message);
    throw new Error(error.message);
  }

  return (data ?? []) as unknown as Experiment[];
}


export async function getExperimentBySlug(
  slug: string
): Promise<Experiment> {
  const { data, error } = await supabase
    .from("experiments")
    .select(`
      id,
      title,
      slug,
      subject,
      description,
      difficulty,
      duration_minutes,
      materials,
      procedure,
      safety_notes,
      image_url,
      status,
      created_at,
      updated_at
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Error fetching experiment:", error.message);
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Experiment not found.");
  }

  return data as unknown as Experiment;
}
