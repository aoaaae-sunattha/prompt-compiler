/**
 * Enriches a normalized payload into a professional-grade prompt.
 * Detects task domain, elevates generic roles, reads reference files,
 * structures the task, and generates instructions + output format sections.
 */

import { readFileSync, existsSync } from 'node:fs';

// ─── Domain detection ─────────────────────────────────────────────────────────

const DOMAIN_PATTERNS = {
  product:  /\b(prd|ceo|po|pm|business|vision|roadmap|stakeholder|user\s+story|user\s+journey)\b/i,
  testing:  /\b(test|jest|unit\s+test|coverage|assertion|happy\s+path|edge\s+case|tdd|qa)\b/i,
  api:      /\b(api|endpoint|rest|graphql|http|request|response|swagger|openapi)\b/i,
  frontend: /\b(ui|ux|component|react|vue|css|html|dom|browser|responsive)\b/i,
  backend:  /\b(server|database|sql|auth|jwt|middleware|microservice|queue)\b/i,
};

function detectDomain(text) {
  for (const [domain, re] of Object.entries(DOMAIN_PATTERNS)) {
    if (re.test(text)) return domain;
  }
  // Fallback for 'spec' if not already caught by product
  if (/\bspec\b/i.test(text)) return 'testing';
  return 'general';
}

// ─── Tech stack detection ─────────────────────────────────────────────────────

function detectTech(text, filePaths) {
  const parts = [];
  if (/jest/i.test(text))           parts.push('Jest');
  if (/playwright/i.test(text))     parts.push('Playwright');
  if (/node\.?js/i.test(text))      parts.push('Node.js');
  if (/react/i.test(text))          parts.push('React');
  if (/typescript|\.ts\b/i.test(text)) parts.push('TypeScript');
  if (filePaths.some(p => /\.html?$/i.test(p))) parts.push('DOM manipulation');
  if (parts.length === 0) parts.push('modern JavaScript');
  return parts.join(', ');
}

// ─── Role elevation ───────────────────────────────────────────────────────────

const GENERIC_ROLE_RE = /^(user|learner|student|ai\s+learner|beginner|developer)$/i;

const ROLE_TEMPLATES = {
  product:  (tech) => `Senior Product Manager with a focus on product strategy, user experience, and technical feasibility. You excel at turning vague business requirements into actionable specifications. You have a deep understanding of ${tech}.`,
  testing:  (tech) => `Senior SDET with a focus on "Shift-Left" testing and automation. Your specialty is extracting logic from frontend prototypes and ensuring it is resilient, deterministic, and bug-free before it hits production. You are an expert in ${tech}.`,
  api:      (tech) => `Senior Backend Engineer specialising in API design, contract testing, and integration validation. You are an expert in ${tech}.`,
  frontend: (tech) => `Senior Frontend Engineer with expertise in component architecture, accessibility, and cross-browser compatibility. You are an expert in ${tech}.`,
  backend:  (tech) => `Senior Backend Engineer specialising in scalable systems, security, and data integrity. You are an expert in ${tech}.`,
  general:  (tech) => `Senior Software Engineer with broad full-stack expertise. You are an expert in ${tech}.`,
};

// ─── Reference file analysis ──────────────────────────────────────────────────

function analyzeFile(filePath) {
  if (!existsSync(filePath)) return null;
  try {
    const content = readFileSync(filePath, 'utf8');
    const ext = filePath.split('.').pop().toLowerCase();
    const fileName = filePath.split('/').pop();

    if (ext === 'html') {
      const scriptBlocks = (content.match(/<script[^>]*>([\s\S]*?)<\/script>/gi) || [])
        .map(s => s.replace(/<\/?script[^>]*>/gi, ''))
        .join('\n');
      const functions = [...scriptBlocks.matchAll(/function\s+(\w+)\s*\(/g)].map(m => m[1]);
      return { fileName, functions, type: 'html' };
    }
    if (['js', 'ts', 'mjs', 'cjs'].includes(ext)) {
      const functions = [
        ...[...content.matchAll(/function\s+(\w+)\s*\(/g)].map(m => m[1]),
        ...[...content.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?\(/g)].map(m => m[1]),
      ].filter(Boolean);
      return { fileName, functions, type: 'js' };
    }
    return { fileName, functions: [], type: ext };
  } catch {
    return null;
  }
}

// ─── Task structuring ─────────────────────────────────────────────────────────

function structureTask(task, fileInfo, domain) {
  if (domain !== 'testing' || !fileInfo) return task;

  const { fileName, functions } = fileInfo;
  const exampleFuncs = functions.slice(0, 2).join(', ') || 'a utility function';

  return `${task}

Target File: ${fileName}

Steps to execute:
1. Analyse the script tags or inline JavaScript within "${fileName}".
2. Identify a core utility function (e.g., ${exampleFuncs}).
3. Generate a Jest test file that covers:
   - Happy Path: Successful execution with valid data.
   - Edge Cases: Empty inputs, boundary numbers, or unexpected types.
   - Error Handling: Verification that the function handles failures gracefully.
4. Provide at least 5 distinct test cases.`;
}

// ─── Instructions generation ──────────────────────────────────────────────────

function generateInstructions(domain, fileInfo) {
  const fileName = fileInfo?.fileName || 'the file';

  const templates = {
    product: `Follow this 4-step strategic reasoning protocol:

Step 1 — DISCOVER: Analyse the business logic and user needs within "${fileName}". Identify the core value proposition.
Step 2 — BRAINSTORM: Explore potential solutions, edge cases for user journeys, and technical constraints.
Step 3 — SPECIFY: Write the PRD. Ensure it includes clear goals, user stories, and acceptance criteria.
Step 4 — VALIDATE: Review the specification for clarity, completeness, and alignment with business objectives.`,

    testing: `Follow this 4-step reasoning protocol:

Step 1 — DECOMPOSE: Read "${fileName}" and isolate the JavaScript functions. Determine which function is the best candidate for unit testing.
Step 2 — REASON: List the potential failure points for this specific function. What happens if the input is null? What if it's an empty string?
Step 3 — SYNTHESIZE: Write the Jest code. Ensure you export/import the function correctly for a Node.js environment (you may need to mock the DOM if the function interacts with it).
Step 4 — SELF-CHECK: Verify that there are at least 5 tests and that they follow standard Jest assertion syntax.`,

    api: `Follow this reasoning protocol:

Step 1 — ANALYSE: Review the API contract in "${fileName}". Map every endpoint, request schema, and response structure.
Step 2 — REASON: List edge cases — missing required fields, invalid types, auth failures, rate limits.
Step 3 — DESIGN: Write test cases covering each endpoint, grouped by happy path, validation, and error scenarios.
Step 4 — VERIFY: Confirm full coverage of required fields and expected HTTP status codes.`,

    general: `Follow this reasoning protocol:

Step 1 — ANALYSE: Understand the full scope and break the task into sub-tasks.
Step 2 — REASON: Identify assumptions, constraints, and potential failure points.
Step 3 — EXECUTE: Work through each sub-task methodically.
Step 4 — VERIFY: Check your output against the original requirements before responding.`,
  };

  return templates[domain] || templates.general;
}

// ─── Output format generation ─────────────────────────────────────────────────

function generateOutputFormat(domain) {
  const formats = {
    product: `1. Provide the complete PRD in Markdown format.
2. Include a brief summary of the key strategic decisions made.
3. List any open questions or assumptions that need validation.`,

    testing: `1. Briefly state which function you chose to test and why.
2. Provide the full Jest test code in a single code block.
3. Give the terminal command needed to run these specific tests.`,

    api: `1. List all endpoints covered by your tests.
2. Provide the full test code in a single code block.
3. Include any required setup or teardown instructions.`,

    general: `Use clear, structured prose. Be explicit and thorough in your response.`,
  };
  return formats[domain] || formats.general;
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function enrich(payload) {
  const searchText = [payload.task, payload.role].join(' ');
  const domain = detectDomain(searchText);

  // Analyse reference files
  const filePaths = (payload.referenceFiles || '')
    .split('\n').map(s => s.trim()).filter(Boolean);
  const fileInfos = filePaths.map(analyzeFile).filter(Boolean);
  const primaryFile = fileInfos[0] ?? null;

  // Tech stack
  const tech = detectTech(searchText, filePaths);

  // Role: elevate only if it's a generic placeholder
  const role = GENERIC_ROLE_RE.test(payload.role.trim())
    ? (ROLE_TEMPLATES[domain] ?? ROLE_TEMPLATES.general)(tech)
    : payload.role;

  // Task: add structure based on domain + file
  const task = structureTask(payload.task, primaryFile, domain);

  // Instructions + output format
  const instructions = generateInstructions(domain, primaryFile);
  const outputFormat = payload.outputFormat || generateOutputFormat(domain);

  return { ...payload, role, task, instructions, outputFormat };
}
