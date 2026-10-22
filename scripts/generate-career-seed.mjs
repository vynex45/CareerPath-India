import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";

const sourcePath = resolve("src/data/careers.ts");
const outputPath = resolve(
  process.argv[2] ??
    "supabase/migrations/20261020000000_seed_career_catalog.sql",
);

const source = await readFile(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

const catalogModule = { exports: {} };
vm.runInNewContext(compiled, {
  module: catalogModule,
  exports: catalogModule.exports,
  Object,
  Array,
});

const careers = catalogModule.exports.careers;
if (!Array.isArray(careers) || careers.length === 0) {
  throw new Error("No career records were found in src/data/careers.ts.");
}

const sqlString = (value) => `'${String(value).replaceAll("'", "''")}'`;
const sqlJson = (value) => `${sqlString(JSON.stringify(value))}::jsonb`;
const sqlTextArray = (values) =>
  `ARRAY[${values.map(sqlString).join(", ")}]::text[]`;
const demandScores = { "Very High": 90, High: 80, Medium: 65 };

const columns = [
  "slug",
  "name",
  "category",
  "sector",
  "emoji",
  "tagline",
  "description",
  "min_education",
  "required_skills",
  "courses",
  "salary",
  "demand_score",
  "future_proof",
  "ai_automation_risk",
  "promotion_path",
  "roadmap",
  "related_slugs",
  "tags",
  "seo_title",
  "seo_description",
];

const rows = careers.map((career) => {
  const relatedSlugs = careers
    .filter(
      (item) => item.category === career.category && item.slug !== career.slug,
    )
    .slice(0, 4)
    .map((item) => item.slug);

  const values = [
    sqlString(career.slug),
    sqlString(career.name.en),
    sqlString(career.category),
    sqlString(career.category === "government" ? "government" : "both"),
    sqlString(career.emoji),
    sqlString(career.tagline.en),
    sqlString(career.description.en),
    sqlString("Graduate"),
    sqlTextArray(career.skills),
    sqlJson(career.courses),
    sqlJson({ entry: career.salaryINR }),
    String(demandScores[career.demand] ?? 65),
    career.growth === "High" || career.growth === "Very High"
      ? "true"
      : "false",
    sqlString("medium"),
    sqlTextArray(career.path),
    sqlJson(
      career.path.map((title, index) => ({ title, when: `Step ${index + 1}` })),
    ),
    sqlTextArray(relatedSlugs),
    sqlTextArray([career.category, ...career.skills]),
    sqlString(`${career.name.en} career guide in India`),
    sqlString(career.tagline.en),
  ];

  return `  (${values.join(", ")})`;
});

const sql = [
  "-- Generated from src/data/careers.ts.",
  `-- Re-run with: node scripts/generate-career-seed.mjs`,
  `-- Conflict handling preserves any existing admin-managed career record.`,
  `INSERT INTO public.careers_live (${columns.join(", ")})`,
  "VALUES",
  `${rows.join(",\n")}
ON CONFLICT (slug) DO NOTHING;`,
  "",
].join("\n");

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, sql, "utf8");
console.log(`Wrote ${careers.length} career records to ${outputPath}`);
