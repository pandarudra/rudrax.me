// Copy-to-clipboard text for each portfolio section, in the format its header
// names (about.md → markdown, services.ts → TypeScript, skills.json → JSON …).
// The markdown bodies are also reused by /llms-full.txt (lib/llms.ts), so both stay in sync.
import {
  SITE_URL,
  profile,
  socials,
  education,
  experiences,
  services,
  skillCategories,
  codingStats,
  milestones,
  projects,
} from "@/constants";

export type MdRepo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
};

export type MdCert = { title: string; issuer: string; date: string; url?: string };

export type MdLeetCode = {
  totalSolved: number;
  easySolved: number;
  totalEasy: number;
  mediumSolved: number;
  totalMedium: number;
  hardSolved: number;
  totalHard: number;
  totalParticipants: number;
  acceptanceRate: number;
  ranking: number;
  contestRating: number;
  contestGlobalRanking: number;
  contestAttend: number;
  contestTopPercentage: number;
};

export const bullets = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
export const stat = (s: (typeof codingStats)[number]) =>
  `${s.label}${s.highlight ? `: ${s.highlight}` : ""} (${s.value})`;

// ── Bodies reused verbatim by /llms-full.txt ────────────────────────────────

export const servicesBody = () => services.map((s) => `### ${s.title}\n\n${s.desc}`).join("\n\n");

export const skillsBody = () =>
  skillCategories.map((c) => `### ${c.title}\n\n${bullets(c.skills)}`).join("\n\n");

export const projectsBody = () =>
  projects
    .map(
      (p) => `### ${p.name}

${p.desc}

- Category: ${p.category}
- Problem it solves: ${p.problem}
- Status: ${p.live ? "Live" : "Source available on GitHub"}
${p.live ? `- Website: ${p.live}\n` : ""}- GitHub: ${p.github}

Key features:
${bullets(p.features)}

Technology stack: ${p.stack.join(", ")}`
    )
    .join("\n\n");

export const experienceBody = () =>
  experiences
    .map(
      (e) => `### ${e.role}, ${e.company}

- Dates: ${e.date}
- Location: ${e.location}
- Company page: ${e.companyUrl}
- Technologies: ${e.tech.join(", ")}

Responsibilities and contributions:
${bullets(e.desc)}`
    )
    .join("\n\n");

export const reposList = (repos: MdRepo[]) =>
  repos
    .map(
      (r) =>
        `- [${r.name}](${r.html_url})${r.language ? ` (${r.language})` : ""}${
          r.description ? `: ${r.description.trim()}` : ""
        }`
    )
    .join("\n");

// ── Whole sections, one format per file name ────────────────────────────────

export type Activity = { date: string; count: number; level: number };

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const n = (v: number) => v.toLocaleString("en-US");
const ts = (v: unknown) => JSON.stringify(v, null, 2).replace(/^(\s*)"(\w+)":/gm, "$1$2:");
const rows = (pairs: [string, string][]) => {
  const w = Math.max(...pairs.map(([k]) => k.length)) + 2;
  return pairs.map(([k, v]) => `${k.padEnd(w)}${v}`).join("\n");
};
const tree = (items: string[][]) =>
  items
    .map((lines, i) => {
      const last = i === items.length - 1;
      const [head, ...rest] = lines;
      return [`${last ? "└──" : "├──"} ${head}`, ...rest.map((l) => `${last ? " " : "│"}       ${l}`)].join("\n");
    })
    .join("\n");

/** GitHub-style contribution heatmap as text: one column per week, one row per weekday. */
export const asciiHeatmap = (days: Activity[]) => {
  const shade = ["·", "░", "▒", "▓", "█"];
  const offset = new Date(days[0].date).getUTCDay();
  const cols = Math.ceil((days.length + offset) / 7);
  const grid = Array.from({ length: 7 }, () => Array<string>(cols).fill(" "));
  const months = Array<string>(cols + 3).fill(" ");
  let lastMonth = -1;
  days.forEach((d, i) => {
    const p = i + offset;
    const col = Math.floor(p / 7);
    grid[p % 7][col] = shade[Math.min(4, d.level)];
    const m = new Date(d.date).getUTCMonth();
    if (m !== lastMonth && p % 7 === 0) {
      const label = new Date(d.date).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
      if (months.slice(Math.max(0, col - 1), col + 3).every((c) => c === " ")) months.splice(col, 3, ...label);
      lastMonth = m;
    }
  });
  const day = ["", "Mon", "", "Wed", "", "Fri", ""];
  return [
    `     ${months.join("").trimEnd()}`,
    ...grid.map((r, i) => `${day[i].padEnd(5)}${r.join("")}`),
    `     less ${shade.join(" ")} more`,
  ].join("\n");
};

export const sectionCopy = {
  about: () => `## About me

${profile.philosophy}

### Education

- ${education.degree}, ${education.school}
- CGPA: ${education.cgpa}

### Competitive programming

${bullets(codingStats.map(stat))}

### Milestones

${bullets(milestones.map((m) => `${m.title}: ${m.desc}`))}
`,

  services: () => `// services.ts — ${profile.name}
export const services = ${ts(services)} as const;
`,

  experience: () =>
    experiences
      .map((e) => {
        const when = `[${e.date.replace(" - ", " → ")}]`;
        return [
          `${when} INFO  ${e.role} @ ${e.company} (${e.location})`,
          `${when} INFO  url=${e.companyUrl}`,
          `${when} INFO  stack=${e.tech.join(",")}`,
          ...e.desc.map((d) => `${when} DONE  ${d}`),
        ].join("\n");
      })
      .join("\n\n") + "\n",

  skills: () => JSON.stringify(Object.fromEntries(skillCategories.map((c) => [c.title, c.skills])), null, 2) + "\n",

  leetcode: (d: MdLeetCode, username: string) => `# leetcode.stats — leetcode.com/u/${username}
${rows([
  ["solved", n(d.totalSolved)],
  ["  easy", `${n(d.easySolved)} / ${n(d.totalEasy)}`],
  ["  medium", `${n(d.mediumSolved)} / ${n(d.totalMedium)}`],
  ["  hard", `${n(d.hardSolved)} / ${n(d.totalHard)}`],
  ["acceptance", `${d.acceptanceRate}%`],
  ["ranking", n(d.ranking)],
  ["contest.rating", n(Math.round(d.contestRating))],
  ["contest.rank", `${n(d.contestGlobalRanking)} / ${n(d.totalParticipants)}`],
  ["contest.attended", n(d.contestAttend)],
  ["contest.top", `${d.contestTopPercentage}%`],
])}
`,

  projects: () => `~/projects
${tree(
  projects.map((p) => [
    `${slug(p.name)}.tsx  # ${p.name} — ${p.category}`,
    p.desc,
    `stack:  ${p.stack.join(", ")}`,
    `github: ${p.github}`,
    ...(p.live ? [`live:   ${p.live}`] : []),
  ])
)}

${projects.length} files
`,

  others: (repos: MdRepo[]) =>
    repos.length
      ? `others/
${tree(
  repos.map((r) => [
    `${r.name}/${r.language ? `  (${r.language})` : ""}`,
    ...(r.description ? [r.description.trim()] : []),
    r.html_url,
  ])
)}

${repos.length} directories
`
      : `others/  → ${socials.github}?tab=repositories\n`,

  openSource: (days: Activity[] | null, year: number | "last") => {
    const span = year === "last" ? "last 12 months" : String(year);
    if (!days?.length) return `# commits.graph — ${socials.github} (${span})\n`;
    const total = days.reduce((a, d) => a + d.count, 0);
    return `# commits.graph — ${socials.github} (${span})
# ${n(total)} contributions

${asciiHeatmap(days)}
`;
  },

  certificates: (certs: MdCert[]) =>
    certs
      .map(
        (c) => `-----BEGIN CERTIFICATE-----
Subject: ${c.title}
Issuer:  ${c.issuer}${c.date ? `\nIssued:  ${c.date}` : ""}${c.url ? `\nVerify:  ${c.url}` : ""}
-----END CERTIFICATE-----`
      )
      .join("\n") + "\n",

  contact: () => `#!/usr/bin/env bash
# contact.sh — get in touch with ${profile.name}

EMAIL="${profile.email}"
GITHUB="${socials.github}"
LINKEDIN="${socials.linkedin}"
X="${socials.x}"
SITE="${SITE_URL}"

echo "Say hi: $EMAIL"
open "mailto:$EMAIL" 2>/dev/null || xdg-open "mailto:$EMAIL"
`,
};
