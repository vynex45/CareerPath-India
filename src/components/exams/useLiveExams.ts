import { useQuery } from "@tanstack/react-query";
import { exams as localExams } from "@/data/exams";
import { supabase } from "@/integrations/supabase/client";

export type LiveExam = {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  board: string;
  category: string;
  description: string | null;
  eligibility: string | null;
  official_url: string | null;
  apply_url: string | null;
  notification_date: string | null;
  registration_start: string | null;
  registration_end: string | null;
  exam_date: string | null;
  result_date: string | null;
  status: string;
  priority: string;
  tags: string[];
  is_active: boolean;
  updated_at: string;
  schedule?: string;
};

export function useLiveExams() {
  return useQuery({
    queryKey: ["exams_live"],
    queryFn: async (): Promise<LiveExam[]> => {
      try {
        const { data, error } = await supabase
          .from("exams_live")
          .select("*")
          .eq("is_active", true)
          .order("exam_date", { ascending: true, nullsFirst: false });
        if (error) throw error;
        if (data?.length) {
          return (data as LiveExam[]).map((exam) => ({
            ...exam,
            schedule: exam.tags
              ?.find((tag) => tag.startsWith("Schedule: "))
              ?.slice("Schedule: ".length),
          }));
        }
      } catch (error) {
        console.warn("Using the built-in exam catalog:", error);
      }

      return localExams.map((exam): LiveExam => ({
        id: exam.slug,
        slug: exam.slug,
        name: exam.name.en,
        short_name: exam.name.en,
        board:
          ["NTA", "UPSC", "SSC", "IBPS", "RRB"].find((board) =>
            exam.conducting.toUpperCase().includes(board),
          ) ?? "Other",
        category: exam.slug.includes("neet")
          ? "Medical"
          : exam.slug.includes("clat")
            ? "Law"
            : exam.slug.includes("cat")
              ? "Management"
              : ["upsc", "ssc"].some((prefix) => exam.slug.startsWith(prefix))
                ? "Government"
                : "Engineering",
        description: exam.description.en,
        eligibility: exam.eligibility.en,
        official_url: exam.website,
        apply_url: exam.website,
        notification_date: null,
        registration_start: null,
        registration_end: null,
        exam_date: null,
        result_date: null,
        status: "upcoming",
        priority: "Medium",
        tags: [...exam.syllabus],
        is_active: true,
        updated_at: "",
        schedule: exam.dates,
      }));
    },
    staleTime: 5 * 60_000,
  });
}
