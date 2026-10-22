import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Briefcase,
  Compass,
  Mail,
  MapPin,
  Sparkles,
  Video,
} from "lucide-react";

export const Route = createFileRoute("/mentors")({
  head: () => ({
    meta: [
      { title: "Mentor Directory — CareerPath India" },
      {
        name: "description",
        content:
          "A modern CareerPath India mentorship experience is coming soon. Explore current mentor profiles in the meantime.",
      },
    ],
  }),
  component: MentorsPage,
});

type Mentor = {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  expertise: string[] | null;
  languages: string[] | null;
  experience_years: number | null;
  hourly_rate_inr: number | null;
  avatar_url: string | null;
  contact_email: string | null;
  city: string | null;
  is_available: boolean;
};

function MentorsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["mentors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentors")
        .select("*")
        .eq("is_active", true)
        .order("experience_years", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Mentor[];
    },
  });

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10">
      <div className="text-xs font-medium uppercase tracking-wider text-primary">
        Mentors
      </div>
      <h1 className="font-display text-3xl font-semibold md:text-4xl">
        Learn from people who've done it
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Practical guidance for the decisions that shape your future.
      </p>

      <section className="relative mt-8 overflow-hidden rounded-[2rem] border border-orange-200/70 bg-gradient-to-br from-orange-50 via-white to-fuchsia-50 p-6 shadow-soft sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-orange-200/30 blur-3xl"
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/85 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-700 shadow-sm">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full rounded-full bg-orange-400 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Coming soon
            </div>
            <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              A little guidance can change your whole path.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              We’re creating a thoughtful way to meet people who have already
              taken the next step. The new mentor experience is on its way.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link to="/careers">
                  Explore career paths <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <a
                href="#mentor-directory"
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Browse current mentors
              </a>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur">
              <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-primary">
                <Video className="size-5" />
              </span>
              <h3 className="mt-3 text-sm font-semibold">Real conversations</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Learn from people with first-hand experience.
              </p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur sm:mt-6">
              <span className="grid size-10 place-items-center rounded-xl bg-fuchsia-100 text-fuchsia-700">
                <Compass className="size-5" />
              </span>
              <h3 className="mt-3 text-sm font-semibold">Clear next steps</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Get perspective on courses, exams, and careers.
              </p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm backdrop-blur sm:col-span-2 sm:mr-12">
              <span className="grid size-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
                <Sparkles className="size-5" />
              </span>
              <h3 className="mt-3 text-sm font-semibold">
                Made for your journey
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Guidance designed around your goals and where you are today.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="mentor-directory" className="mt-12 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold">
              Current mentor directory
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse the profiles currently available on CareerPath India.
            </p>
          </div>
          {data && data.length > 0 && (
            <Badge variant="outline" className="rounded-full px-3 py-1">
              {data.length} {data.length === 1 ? "mentor" : "mentors"}
            </Badge>
          )}
        </div>

        {isError && (
          <div
            className="mb-5 rounded-2xl border border-border/60 bg-card p-4 text-sm text-muted-foreground"
            role="status"
          >
            Mentor profiles couldn’t be loaded right now. Please try again
            shortly.
          </div>
        )}

        {isLoading && (
          <div
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading mentor profiles"
            role="status"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-48 rounded-3xl border border-border/60 bg-card/60 motion-safe:animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && !isError && data?.length === 0 && (
          <div className="rounded-3xl border border-dashed border-orange-200 bg-orange-50/60 px-6 py-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-primary shadow-sm">
              <Sparkles className="size-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold">
              Mentor profiles are on the way
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              We’re preparing the first mentor profiles for this directory.
              Check back soon for updates.
            </p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data ?? []).map((m) => (
            <div
              key={m.id}
              className="rounded-3xl border border-border/60 bg-card/60 p-5 shadow-soft backdrop-blur"
            >
              <div className="flex items-start gap-3">
                <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-fuchsia-500 font-display text-lg font-semibold text-white">
                  {m.name
                    .split(" ")
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold leading-tight">
                      {m.name}
                    </h3>
                    {m.is_available && (
                      <Badge
                        variant="outline"
                        className="text-[10px] text-emerald-600"
                      >
                        Available
                      </Badge>
                    )}
                  </div>
                  {m.title && (
                    <p className="text-xs text-muted-foreground">{m.title}</p>
                  )}
                </div>
              </div>
              {m.bio && (
                <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                  {m.bio}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-1">
                {(m.expertise ?? []).slice(0, 4).map((x) => (
                  <Badge key={x} variant="secondary" className="text-[10px]">
                    {x}
                  </Badge>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                {m.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" /> {m.city}
                  </span>
                )}
                {m.experience_years != null && (
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="size-3" /> {m.experience_years}y exp
                  </span>
                )}
                {m.hourly_rate_inr != null && (
                  <span>₹{m.hourly_rate_inr}/hr</span>
                )}
              </div>
              {m.contact_email && (
                <Button asChild size="sm" className="mt-3 w-full">
                  <a href={`mailto:${m.contact_email}`}>
                    <Mail className="size-3" /> Contact
                  </a>
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
