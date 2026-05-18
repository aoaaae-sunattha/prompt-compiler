/**
 * Heuristic parser: extracts prompt payload fields from free-form pasted text.
 * Matches are best-effort — the wizard always lets the user review and correct.
 */

// Role: "You are a <X>" / "I am a <X>" / "Role: <X>" / "Acting as <X>"
const ROLE_RE = /(?:you\s+are|i\s+am)\s+(?:a[n]?\s+)?(.+?)(?:\s*[,.]|$)/im;
const ROLE_LABEL_RE = /^role\s*[:\-,\s]\s*(.+?)(?:\s*[,.]|$)/im;

// Task/Goal: "Goal: <X>" with optional "Exercise N.N - <title>. Goal: <X>"
const GOAL_RE = /goal\s*[:\-]\s*(.+?)(?=\.\s*(?:step|success|tool|output|constraint|reference)|$)/is;
const EXERCISE_GOAL_RE = /exercise\s+[\d.]+\s*[-–]\s*(?:[^.]*\.\s*)?goal\s*[:\-]\s*(.+?)(?=\.\s*(?:step|success)|$)/is;

// Constraints: "Success: <X>" / "Constraints: <X>" / "Requirements: <X>" / "Acceptance criteria: <X>"
const CONSTRAINT_RE = /(?:success|constraints?|requirements?|acceptance\s+criteria)\s*[:\-]\s*(.+?)(?=\.\s*[A-Z]|$)/is;

// Tools: "Tools: <X>" / "Using: <X>" / "Tech stack: <X>"
const TOOLS_RE = /(?:tools?|using|tech\s+stack|technologies?)\s*[:\-]\s*(.+?)(?=\n|$)/im;

// Output format: "Output format: <X>" / "Format: <X>" / "Deliverable: <X>"
const OUTPUT_RE = /(?:output\s+format|format|deliverable)\s*[:\-]\s*(.+?)(?=\n|$)/im;

// Context: "Steps: <X>" / "Background: <X>" / "Context: <X>"
const STEPS_RE = /steps?\s*[:\-]\s*(.+?)(?=\.\s*success|\nsuccess|success\s*[:\-]|$)/is;
const CONTEXT_LABEL_RE = /(?:background|context)\s*[:\-]\s*(.+?)(?=\n[A-Z]|$)/is;

// Target platform — only explicit "target: X" / "platform: X" labels;
// incidental mentions (e.g. "run: claude ...") are intentionally ignored.
const TARGET_RE = /(?:target|platform)\s*[:\-]\s*(claude|gemini|codex|ai.?agent|project.?ct)\b/i;

// File/directory paths: Unix absolute paths — also matches after punctuation (e.g. "file./path")
const FILE_PATH_RE = /(?:^|[\s.])(\/[^\s,'"]+)/gm;

function firstMatch(text, ...patterns) {
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1].trim()) return m[1].trim();
  }
  return '';
}

/**
 * Parse a free-form text block into prompt payload fields.
 * Returns an object with the same shape as wizard answers (strings, not arrays).
 */
export function parseRawText(text) {
  const role         = firstMatch(text, ROLE_RE, ROLE_LABEL_RE);
  const task         = firstMatch(text, EXERCISE_GOAL_RE, GOAL_RE);
  const constraints  = firstMatch(text, CONSTRAINT_RE);
  const tools        = firstMatch(text, TOOLS_RE);
  const outputFormat = firstMatch(text, OUTPUT_RE);
  const context      = firstMatch(text, STEPS_RE, CONTEXT_LABEL_RE);
  const target       = firstMatch(text, TARGET_RE); // empty string if not found

  const filePaths = [];
  let m;
  FILE_PATH_RE.lastIndex = 0;
  while ((m = FILE_PATH_RE.exec(text)) !== null) {
    const p = m[1].replace(/[.,;]+$/, '');
    if (!filePaths.includes(p)) filePaths.push(p);
  }

  return { role, task, constraints, tools, outputFormat, context, target, filePaths };
}
