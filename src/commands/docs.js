import chalk from 'chalk';
import inquirer from 'inquirer';
import { PROJECTS } from '../data/projects.js';
import { openBrowser } from '../utils/browser.js';
import { PINK, GREEN, ORANGE, BACK, DIVIDER, p, bold, printBanner } from '../ui/theme.js';
import { selectWithEsc } from '../ui/prompt.js';

/**
 * Lists all project documentation links or opens a specific project's docs in the browser.
 */
export async function runDocs(projectArg, { showBanner = true, interactive = false } = {}) {
  if (showBanner) printBanner();

  if (!projectArg && interactive) {
    const docProjects = PROJECTS.filter((pr) => !pr.comingSoon && pr.docs);
    const chosen = await selectWithEsc({
      message: chalk.white('Open documentation:') + chalk.gray('  (Esc to go back)'),
      choices: [
        ...docProjects.map((pr) => ({
          name: `${chalk.white(pr.value.padEnd(14))} ${chalk.gray(pr.docs)}`,
          value: pr.value,
        })),
        new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
        { name: chalk.gray('Back'), value: BACK },
      ],
      escValue: BACK,
    });

    if (chosen === BACK) return;
    projectArg = chosen;
  }

  if (!projectArg) {
    console.log(DIVIDER);
    console.log(`  ${chalk.white.bold('Documentation')}\n`);
    for (const proj of PROJECTS) {
      if (proj.comingSoon) continue;
      console.log(`  ${bold(PINK, proj.value.padEnd(14))} ${chalk.gray(proj.docs)}`);
    }
    console.log();
    console.log(`  ${chalk.gray('Usage:')} ${chalk.white('lidprex docs <project>')}`);
    console.log(DIVIDER);
    console.log();
    return;
  }

  const found = PROJECTS.find((pr) => pr.value === projectArg.toLowerCase());
  if (!found) {
    console.log(`  ${chalk.red('x')} Unknown project "${projectArg}". Run ${chalk.white('lidprex list')} to see all projects.`);
    process.exit(1);
  }

  if (found.comingSoon) {
    console.log(`  ${p(ORANGE, 'MGS-GenX')} docs are not available yet.`);
    console.log(`  ${chalk.gray('Website:')} ${p(PINK, found.info.site)}`);
    console.log();
    return;
  }

  console.log(`  ${p(GREEN, 'Opened')} ${bold(PINK, found.value)} docs: ${chalk.gray(found.docs)}`);
  openBrowser(found.docs);
  console.log();
}
