import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";

const outputPath = resolve(
  process.argv[2] ??
    "supabase/migrations/20261021000000_seed_reference_catalog.sql",
);

async function loadCatalog(path, exportName) {
  const source = await readFile(resolve(path), "utf8");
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
  const records = catalogModule.exports[exportName];
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`No ${exportName} records were found in ${path}.`);
  }
  return records;
}

const sqlString = (value) => `'${String(value).replaceAll("'", "''")}'`;
const sqlTextArray = (values) =>
  `ARRAY[${values.map(sqlString).join(", ")}]::text[]`;

const colleges = await loadCatalog("src/data/colleges.ts", "colleges");
const exams = await loadCatalog("src/data/exams.ts", "exams");

const collegeColumns = [
  "slug",
  "name",
  "short_name",
  "city",
  "state",
  "type",
  "category",
  "branches",
  "fees_inr",
  "avg_package_inr",
  "nirf_rank",
  "nirf_category",
  "website",
  "description",
  "entrance_exams",
  "facilities",
];
const collegeRows = colleges.map((college) => {
  const entranceExams =
    college.cutoff.match(/JEE|NEET|CUET|MHT CET|BITSAT|CLAT|UGEE/gi) ?? [];
  const values = [
    sqlString(college.slug),
    sqlString(college.name.en),
    sqlString(college.name.en),
    sqlString(college.city),
    sqlString(college.state),
    sqlString(college.type === "Private" ? "private" : "government"),
    sqlString(college.type),
    sqlTextArray(college.courses),
    sqlString(college.feesPerYearINR),
    sqlString(college.placement),
    college.nirfRank == null ? "NULL" : String(college.nirfRank),
    college.nirfCategory == null ? "NULL" : sqlString(college.nirfCategory),
    sqlString(college.website),
    sqlString(college.description.en),
    sqlTextArray([...new Set(entranceExams)]),
    sqlTextArray([college.hostel]),
  ];
  return `  (${values.join(", ")})`;
});

const examColumns = [
  "slug",
  "name",
  "short_name",
  "board",
  "category",
  "description",
  "eligibility",
  "official_url",
  "apply_url",
  "status",
  "priority",
  "tags",
];
const examRows = exams.map((exam) => {
  const board =
    ["NTA", "UPSC", "SSC", "IBPS", "RRB"].find((name) =>
      exam.conducting.toUpperCase().includes(name),
    ) ?? "Other";
  const slug = exam.slug.toLowerCase();
  const category = slug.includes("neet")
    ? "Medical"
    : slug.includes("clat")
      ? "Law"
      : slug.includes("cat")
        ? "Management"
        : ["upsc", "ssc"].some((name) => slug.startsWith(name))
          ? "Government"
          : "Engineering";
  const values = [
    sqlString(exam.slug),
    sqlString(exam.name.en),
    sqlString(exam.name.en),
    sqlString(board),
    sqlString(category),
    sqlString(exam.description.en),
    sqlString(exam.eligibility.en),
    sqlString(exam.website),
    sqlString(exam.website),
    sqlString("upcoming"),
    sqlString(["NTA", "UPSC"].includes(board) ? "High" : "Medium"),
    sqlTextArray([
      `Level: ${exam.level}`,
      `Schedule: ${exam.dates}`,
      ...exam.syllabus,
    ]),
  ];
  return `  (${values.join(", ")})`;
});

const sql = [
  "-- Generated from src/data/colleges.ts and src/data/exams.ts.",
  "-- Re-run with: node scripts/generate-reference-catalog-seed.mjs <output.sql>",
  "-- Conflict handling preserves admin-managed fields and refreshes Maharashtra NIRF category metadata.",
  "ALTER TABLE public.colleges ADD COLUMN IF NOT EXISTS nirf_category TEXT;",
  "",
  `INSERT INTO public.colleges (${collegeColumns.join(", ")})`,
  "VALUES",
  `${collegeRows.join(",\n")}\nON CONFLICT (slug) DO UPDATE SET nirf_category = EXCLUDED.nirf_category WHERE public.colleges.state = 'Maharashtra';`,
  "",
  `INSERT INTO public.exams_live (${examColumns.join(", ")})`,
  "VALUES",
  `${examRows.join(",\n")}\nON CONFLICT (slug) DO NOTHING;`,
  "",
].join("\n");

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, sql, "utf8");
console.log(
  `Wrote ${colleges.length} colleges and ${exams.length} exams to ${outputPath}`,
);
