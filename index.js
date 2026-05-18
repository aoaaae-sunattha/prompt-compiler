import { runWizard } from './lib/wizard.js';
import { normalize, validate, toSlug } from './lib/schema.js';
import { enrich } from './lib/enricher.js';
import { getAdapter } from './lib/registry.js';
import chalk from 'chalk';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

function parseFlags(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      flags[key] = (next && !next.startsWith('--')) ? (i++, next) : true;
    }
  }
  return flags;
}

function printOutput(payload, prompt, rawTarget, filename) {
  console.log(chalk.dim('\n' + '─'.repeat(60)));
  console.log(chalk.bold(`\nTarget : ${chalk.green(rawTarget)}`));
  console.log(chalk.bold(`Role   : ${chalk.green(payload.role)}`));
  console.log(chalk.dim('─'.repeat(60)) + '\n');
  console.log(prompt);
  console.log(chalk.dim('\n' + '─'.repeat(60)));
  console.log(chalk.green(`\nSaved → ${filename}`));
}

async function main() {
  console.log(chalk.bold.cyan('\n Prompt Compiler — Modular LLM prompt builder\n'));

  const flags = parseFlags(process.argv.slice(2));
  const isNonInteractive = flags.task || flags.target || flags.role;

  let raw;

  if (isNonInteractive) {
    raw = {
      role:         typeof flags.role        === 'string' ? flags.role        : '',
      task:         typeof flags.task        === 'string' ? flags.task        : '',
      target:       typeof flags.target      === 'string' ? flags.target      : '',
      constraints:  typeof flags.constraints === 'string' ? flags.constraints : '',
      tools:        typeof flags.tools       === 'string' ? flags.tools       : '',
      outputFormat: typeof flags.output      === 'string' ? flags.output      : '',
      context:      typeof flags.context     === 'string' ? flags.context     : '',
    };
  } else {
    console.log(chalk.dim('Answer a few questions and get a prompt tailored to your target platform.\n'));
    raw = await runWizard();
  }

  const payload = enrich(validate(normalize(raw)));
  const adapter = getAdapter(payload.target);
  const prompt = adapter(payload);

  const slug = toSlug(payload.task);
  const filename = `${slug}_prompt.md`;
  const filepath = resolve(process.cwd(), filename);

  writeFileSync(filepath, prompt, 'utf8');
  printOutput(payload, prompt, raw.target, filename);
}

main().catch(err => {
  console.error(chalk.red('Error:'), err.message);
  process.exit(1);
});
