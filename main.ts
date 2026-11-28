// Entry for the make.fun bounty "The Moon Finally Answers Back".
// This script sanity-checks the chosen one-liner against the bounty
// rules (one line, at most 240 characters, reads as a real sentence)
// and then saves it as entry.txt in the output directory.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line itself. Chosen by the internal jury; do not edit the wording.
const MOON_REPLY =
  "I heard every wish, every howl, every 2 a.m. promise. Verdict: the tides are staying. Your promises, however, are not my problem.";

const RULES = {
  maxChars: 240,
  minWords: 3,
} as const;

type Problem = string;

function charCount(text: string): number {
  return [...text].length;
}

function wordCount(text: string): number {
  const found = text.trim().match(/\S+/g);
  return found === null ? 0 : found.length;
}

function findProblems(line: string): Problem[] {
  const problems: Problem[] = [];
  if (line.length === 0) {
    problems.push("the line is empty");
  }
  if (charCount(line) > RULES.maxChars) {
    problems.push(
      `the line is ${charCount(line)} characters, over the ${RULES.maxChars} limit`,
    );
  }
  if (line !== line.trim()) {
    problems.push("the line starts or ends with whitespace");
  }
  if (line.includes("  ")) {
    problems.push("the line has two spaces in a row");
  }
  if (/[\n\r]/.test(line)) {
    problems.push("the line must fit on one line");
  }
  if (wordCount(line) < RULES.minWords) {
    problems.push("the line is too short to read as a sentence");
  }
  return problems;
}

function ensureValid(line: string): void {
  const problems = findProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry failed validation: ${problems.join("; ")}`);
  }
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function saveEntry(line: string): string {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  writeFileSync(file, `${line}\n`, "utf8");
  return file;
}

function run(): void {
  ensureValid(MOON_REPLY);
  const file = saveEntry(MOON_REPLY);
  console.log(
    `wrote ${charCount(MOON_REPLY)}-character, ${wordCount(MOON_REPLY)}-word entry to ${file}`,
  );
}

run();
