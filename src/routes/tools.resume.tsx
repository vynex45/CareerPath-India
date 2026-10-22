import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Download, Sparkles, Copy } from "lucide-react";
import { generateResume } from "@/lib/ai/tools.functions";

export const Route = createFileRoute("/tools/resume")({
  head: () => ({
    meta: [
      { title: "AI Resume Builder — CareerPath India" },
      {
        name: "description",
        content: "Generate an ATS-friendly resume in seconds with AI.",
      },
    ],
  }),
  component: ResumePage,
});

function ResumePage() {
  const call = useServerFn(generateResume);
  const [form, setForm] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
    city: "",
    education: "",
    skills: "",
    experience: "",
    projects: "",
    achievements: "",
    language: "en" as "en" | "hi" | "mr",
  });
  const [markdown, setMarkdown] = useState("");
  const [loading, setLoading] = useState(false);

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await call({ data: form });
      setMarkdown(res.markdown);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.name || "resume"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold md:text-4xl">
          AI Resume Builder
        </h1>
        <p className="mt-2 text-muted-foreground">
          Fill your details — get an ATS-friendly resume with score & tips.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={onGenerate}
          className="rounded-2xl border border-border/60 bg-card p-6 shadow-soft space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Full name"
              v={form.name}
              set={(v) => setForm({ ...form, name: v })}
              req
            />
            <Field
              label="Target role"
              v={form.role}
              set={(v) => setForm({ ...form, role: v })}
              req
            />
            <Field
              label="Email"
              v={form.email}
              set={(v) => setForm({ ...form, email: v })}
            />
            <Field
              label="Phone"
              v={form.phone}
              set={(v) => setForm({ ...form, phone: v })}
            />
            <Field
              label="City"
              v={form.city}
              set={(v) => setForm({ ...form, city: v })}
            />
          </div>
          <Area
            label="Education"
            v={form.education}
            set={(v) => setForm({ ...form, education: v })}
          />
          <Area
            label="Skills (comma separated)"
            v={form.skills}
            set={(v) => setForm({ ...form, skills: v })}
          />
          <Area
            label="Experience / Internships"
            v={form.experience}
            set={(v) => setForm({ ...form, experience: v })}
          />
          <Area
            label="Projects"
            v={form.projects}
            set={(v) => setForm({ ...form, projects: v })}
          />
          <Area
            label="Achievements"
            v={form.achievements}
            set={(v) => setForm({ ...form, achievements: v })}
          />
          <div>
            <Label>Language</Label>
            <select
              className="mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.language}
              onChange={(e) =>
                setForm({
                  ...form,
                  language: e.target.value as "en" | "hi" | "mr",
                })
              }
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full shadow-glow"
          >
            <Sparkles className="mr-2 size-4" />
            {loading ? "Generating…" : "Generate Resume"}
          </Button>
        </form>

        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Preview</h2>
            {markdown && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(markdown);
                    toast.success("Copied");
                  }}
                >
                  <Copy className="mr-1 size-3.5" /> Copy
                </Button>
                <Button size="sm" onClick={download}>
                  <Download className="mr-1 size-3.5" /> Download
                </Button>
              </div>
            )}
          </div>
          {markdown ? (
            <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap rounded-lg bg-muted/40 p-4 text-sm leading-relaxed">
              {markdown}
            </pre>
          ) : (
            <p className="text-sm text-muted-foreground">
              Your generated resume will appear here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  v,
  set,
  req,
}: {
  label: string;
  v: string;
  set: (v: string) => void;
  req?: boolean;
}) {
  return (
    <div>
      <Label>
        {label}
        {req && " *"}
      </Label>
      <Input value={v} onChange={(e) => set(e.target.value)} required={req} />
    </div>
  );
}
function Area({
  label,
  v,
  set,
}: {
  label: string;
  v: string;
  set: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Textarea rows={3} value={v} onChange={(e) => set(e.target.value)} />
    </div>
  );
}
