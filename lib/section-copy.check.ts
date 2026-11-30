// Self-check for the copy formatters. Run: npx tsx --tsconfig tsconfig.json lib/section-copy.check.ts
import assert from "node:assert/strict";
import { asciiHeatmap, sectionCopy, type Activity } from "./section-copy";

// 2024-01-03 is a Wednesday → three blank cells before the first day in week one.
const days: Activity[] = Array.from({ length: 45 }, (_, i) => ({
  date: new Date(Date.UTC(2024, 0, 3 + i)).toISOString().slice(0, 10),
  count: i,
  level: i % 5,
}));
const lines = asciiHeatmap(days).split("\n");
assert.equal(lines.length, 9, "month row + 7 weekday rows + legend");
assert.equal(lines[1].slice(5, 6), " ", "Sunday of week one is padding");
assert.equal(lines[4].slice(5, 6), "·", "Wednesday of week one is the first day, level 0");
assert.equal(lines[5].slice(5, 6), "░", "Thursday is level 1");
assert.ok(lines[0].includes("Feb"), "month label appears");

assert.doesNotThrow(() => JSON.parse(sectionCopy.skills()), "skills.json is valid JSON");
assert.match(sectionCopy.services(), /^\/\/ services\.ts[\s\S]*export const services = \[[\s\S]*\] as const;\n$/);
assert.match(sectionCopy.certificates([{ title: "T", issuer: "I", date: "2024" }]), /BEGIN CERTIFICATE[\s\S]*Subject: T[\s\S]*END CERTIFICATE/);

console.log("section-copy: ok");
