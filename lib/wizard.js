import inquirer from 'inquirer';
import { createInterface, emitKeypressEvents } from 'node:readline';
import chalk from 'chalk';
import { parseRawText } from './parser.js';

// ─── single-select with moving [x]/[ ] cursor ────────────────────────────────

async function selectOne(question, options) {
  if (!process.stdin.isTTY) {
    return options[0].value;
  }

  let cursor = 0;

  const draw = (first) => {
    if (!first) {
      // Move up past options + question, clearing each line
      for (let i = 0; i < options.length + 1; i++) {
        process.stdout.write('\x1B[A\x1B[2K');
      }
    }
    process.stdout.write(`${chalk.green('?')} ${chalk.bold(question)}\n`);
    options.forEach((opt, i) => {
      const focused = i === cursor;
      const box   = focused ? chalk.cyan('[x]') : chalk.dim('[ ]');
      const label = focused ? chalk.cyan(opt.label) : opt.label;
      const bar   = focused ? chalk.bgCyan(' ') : ' ';
      process.stdout.write(`${bar}  ${box} ${label}\n`);
    });
  };

  process.stdout.write('\x1B[?25l\n');
  draw(true);

  return new Promise(resolve => {
    emitKeypressEvents(process.stdin);
    process.stdin.resume();
    process.stdin.setRawMode(true);

    const cleanup = () => {
      process.stdin.removeListener('keypress', onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\x1B[?25h');
    };

    const onKey = (_, key) => {
      if (!key) return;
      if (key.ctrl && key.name === 'c') { cleanup(); process.exit(); }
      if (key.name === 'up')   cursor = Math.max(0, cursor - 1);
      if (key.name === 'down') cursor = Math.min(options.length - 1, cursor + 1);
      if (key.name === 'return') {
        const chosen = options[cursor];
        cleanup();
        // Write the confirmed answer on a fresh line below the widget
        process.stdout.write(
          `\n${chalk.green('?')} ${chalk.bold(question)} ${chalk.cyan(chosen.label)}\n`
        );
        resolve(chosen.value);
        return;
      }
      draw(false);
    };

    process.stdin.on('keypress', onKey);
  });
}

const PERSPECTIVES = [
  'Developer',
  'SRE',
  'QA Manual',
  'QA Automation',
  'QA Reporter',
  'PM / PO / BA',
  'Fintech Pro',
];

const TARGETS = [
  'Claude',
  'Gemini',
  'Codex',
  'AI Agent',
  'Project CT',
];

const STEPS = [
  { name: 'role',         type: 'list',      question: 'Select your perspective:',        choices: PERSPECTIVES },
  { name: 'task',         type: 'multiline', question: 'What is the task or requirement?', required: true,
    example: 'e.g. Build a login page with OAuth2 support, including error states and a loading indicator' },
  { name: 'target',       type: 'list',      question: 'Select the target platform:',     choices: TARGETS },
  { name: 'constraints',  type: 'multiline', question: 'Any constraints?',                hint: 'One per line or comma-separated. Blank line to skip.',
    example: 'e.g. no external libraries\n     max 200ms response time\n     read-only database access' },
  { name: 'tools',        type: 'multiline', question: 'Any tools or integrations?',      hint: 'One per line or comma-separated. Blank line to skip.',
    example: 'e.g. playwright\n     jest\n     docker' },
  { name: 'outputFormat', type: 'single',    question: 'Preferred output format?',        hint: 'e.g. markdown, json, or leave blank' },
  { name: 'context',      type: 'multiline', question: 'Any extra context or background?',
    example: 'e.g. This is a fintech app. Auth uses OAuth2 with PKCE. Users are enterprise clients on a legacy backend.' },
];

// ─── low-level readers ────────────────────────────────────────────────────────

function rl() {
  process.stdin.resume();
  return createInterface({ input: process.stdin, output: process.stdout });
}

/** Read lines until a blank line (or EOF). Returns joined string. */
async function readMultilineRaw() {
  return new Promise(resolve => {
    const lines = [];
    const iface = rl();
    iface.on('line', line => {
      if (line === '') { iface.close(); }
      else { lines.push(line); }
    });
    iface.on('close', () => resolve(lines.join('\n').trim()));
  });
}

/** Read a single line. */
async function readLineRaw() {
  return new Promise(resolve => {
    const iface = rl();
    iface.once('line', line => { iface.close(); resolve(line.trim()); });
    iface.on('close', () => resolve(''));
  });
}

// ─── step runners ─────────────────────────────────────────────────────────────

async function askList(step, previous) {
  if (previous) {
    process.stdout.write(chalk.dim(`  (previously: ${previous})\n`));
  }
  const { value } = await inquirer.prompt([{
    type: 'list',
    name: 'value',
    message: step.question,
    choices: step.choices,
    default: previous,
  }]);
  return value;
}

async function askMultiline(step, previous) {
  const hint = step.hint ?? 'Paste or type — blank line to finish, or press Enter twice to skip';

  for (;;) {
    if (previous) {
      process.stdout.write(chalk.dim('\n  Previous answer:\n'));
      previous.split('\n').forEach(l => process.stdout.write(chalk.dim(`    ${l}\n`)));
    }
    process.stdout.write(
      `\n${chalk.green('?')} ${chalk.bold(step.question)}\n  ${chalk.dim(hint)}\n`
    );
    if (step.example) {
      process.stdout.write(chalk.dim(`  ${step.example}\n`));
    }
    const value = await readMultilineRaw();
    if (step.required && !value) {
      process.stdout.write(chalk.red('  This field is required. Please enter a value.\n'));
      continue;
    }
    return value;
  }
}

async function askSingle(step, previous) {
  const hintText = [step.hint, previous ? `previously: ${previous}` : ''].filter(Boolean).join(' · ');
  process.stdout.write(
    `\n${chalk.green('?')} ${chalk.bold(step.question)}${hintText ? chalk.dim(` (${hintText})`) : ''}\n`
  );
  if (step.example) {
    process.stdout.write(chalk.dim(`  ${step.example}\n`));
  }
  process.stdout.write('> ');
  return readLineRaw();
}

// ─── confirm prompt ───────────────────────────────────────────────────────────

function formatPreview(value) {
  if (!value) return chalk.dim('(none)');
  const lines = value.split('\n');
  const MAX = 6;
  const shown = lines.slice(0, MAX).map(l => `  ${chalk.cyan('│')} ${l}`).join('\n');
  const more = lines.length > MAX ? chalk.dim(`\n  … and ${lines.length - MAX} more line(s)`) : '';
  return `\n${shown}${more}`;
}

/**
 * Shows a preview of the captured value and asks the user what to do.
 * Returns: 'continue' | 'edit' | 'back'
 */
async function confirmStep(step, value, isFirstStep) {
  process.stdout.write(`\n${chalk.dim('─'.repeat(54))}\n`);
  process.stdout.write(`${chalk.bold(step.name)}: ${formatPreview(value)}\n`);
  process.stdout.write(`${chalk.dim('─'.repeat(54))}\n`);

  const backOption = isFirstStep ? '' : `  ${chalk.cyan('[b]')} back`;
  process.stdout.write(
    `  ${chalk.green('[Enter]')} continue  ${chalk.yellow('[e]')} edit${backOption}\n> `
  );

  const line = await readLineRaw();
  const key = line.toLowerCase();
  if (key === 'e' || key === 'edit') return 'edit';
  if ((key === 'b' || key === 'back') && !isFirstStep) return 'back';
  return 'continue';
}

// ─── mode selection ───────────────────────────────────────────────────────────

async function selectMode() {
  return selectOne('How would you like to enter your requirements?', [
    { label: 'Paste & auto-fill',   value: 'paste' },
    { label: 'Step-by-step wizard', value: 'step' },
  ]);
}

// ─── paste mode ───────────────────────────────────────────────────────────────

function showExtractionSummary(extracted) {
  const rows = [
    ['role',        extracted.role],
    ['task',        extracted.task],
    ['constraints', extracted.constraints],
    ['context',     extracted.context],
    ['tools',       extracted.tools],
    ['output fmt',  extracted.outputFormat],
    ['files',       extracted.filePaths.join(', ')],
  ].filter(([, v]) => v);

  process.stdout.write(`\n${chalk.dim('─'.repeat(54))}\n`);
  process.stdout.write(chalk.bold('  Extracted from your input:\n\n'));
  for (const [label, value] of rows) {
    const display = value.length > 55 ? value.slice(0, 52) + '…' : value;
    process.stdout.write(`  ${chalk.cyan(label.padEnd(12))} ${display}\n`);
  }
  process.stdout.write(`${chalk.dim('─'.repeat(54))}\n`);
}

async function runPasteMode() {
  // 1. Collect pasted text
  process.stdout.write(
    `\n${chalk.green('?')} ${chalk.bold('Paste your requirement block')}\n` +
    `  ${chalk.dim('Paste or type — blank line to finish')}\n`
  );
  const raw = await readMultilineRaw();

  if (!raw) {
    process.stdout.write(chalk.yellow('  Nothing entered. Switching to step-by-step wizard.\n'));
    return runStepMode();
  }

  // 2. Parse everything from the text; apply safe defaults for missing fields
  const extracted = parseRawText(raw);

  // 3. Show what was extracted, then compile immediately — no follow-up questions
  showExtractionSummary(extracted);

  return {
    role:           extracted.role        || 'User',
    task:           extracted.task        || raw.trim(),
    target:         extracted.target      || 'Claude',
    constraints:    extracted.constraints,
    tools:          extracted.tools,
    outputFormat:   extracted.outputFormat,
    context:        extracted.context,
    referenceFiles: extracted.filePaths.join('\n'),
  };
}

// ─── step-by-step wizard ──────────────────────────────────────────────────────

async function runStepMode(initialAnswers = {}) {
  const answers = { ...initialAnswers };
  let i = 0;

  while (i < STEPS.length) {
    const step = STEPS[i];

    let value;
    if (step.type === 'list') {
      value = await askList(step, answers[step.name]);
    } else if (step.type === 'multiline') {
      value = await askMultiline(step, answers[step.name]);
    } else {
      value = await askSingle(step, answers[step.name]);
    }

    const action = await confirmStep(step, value, i === 0);

    if (action === 'edit') {
      continue;
    }

    if (action === 'back') {
      i = Math.max(0, i - 1);
      continue;
    }

    answers[step.name] = value;
    i++;
  }

  return answers;
}

// ─── entry point ──────────────────────────────────────────────────────────────

export async function runWizard() {
  const mode = await selectMode();
  return mode === 'paste' ? runPasteMode() : runStepMode();
}
