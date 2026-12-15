import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import { CHANGELOG_TARGETS } from '../data/projects.js';
import { findChangelogTarget, fetchChangelogForTarget } from '../services/changelogApi.js';
import { renderChangelogTimeline, promptTimelineActions } from '../ui/changelog.js';
import { BACK, DIVIDER, printBanner } from '../ui/theme.js';
import { selectWithEsc } from '../ui/prompt.js';

/**
 * Runs `lidprex changelog [product]`, displaying live API + GitHub + local changelogs.
 */
export async function runChangelog(productArg, { showBanner = true, interactive = process.stdin.isTTY, limit, offline = false } = {}) {
  if (showBanner) printBanner();

  while (true) {
    let target = null;
    if (productArg) {
      target = findChangelogTarget(productArg);
      if (!target) {
        console.log(`  ${chalk.red('x')} Unknown changelog target "${productArg}".`);
        console.log(`  ${chalk.gray('Available:')} ${CHANGELOG_TARGETS.map((t) => chalk.white(t.key)).join(', ')}\n`);
        return;
      }
    } else if (interactive) {
      console.clear();
      printBanner();
      console.log(DIVIDER);
      console.log(`  ${chalk.white.bold('Product Changelogs')}\n`);

      const selectedKey = await selectWithEsc({
        message: chalk.white('Which changelog do you want to view?') + chalk.gray('  (Esc to go back)'),
        choices: [
          ...CHANGELOG_TARGETS.map((t) => ({
            name: `${chalk.white(t.label.padEnd(18))} ${chalk.gray(t.description)}`,
            value: t.key,
          })),
          new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
          { name: chalk.gray('Back'), value: BACK },
        ],
        escValue: BACK,
      });

      if (selectedKey === BACK) return;
      target = CHANGELOG_TARGETS.find((t) => t.key === selectedKey);
    } else {
      target = CHANGELOG_TARGETS[0];
    }

    while (target) {
      const sp = ora({ text: chalk.white(`Fetching changelog for ${target.label}...`), color: 'magenta' }).start();
      const result = await fetchChangelogForTarget(target, { offline });
      sp.stop();

      if (Number.isInteger(limit) && limit > 0 && result.entries.length > limit) {
        result.entries = result.entries.slice(0, limit);
      }

      if (interactive) {
        console.clear();
        printBanner();
      }
      renderChangelogTimeline(result);

      if (!interactive) return;

      const next = await promptTimelineActions(target, result.entries);
      if (next.action === 'switch' && next.target) {
        target = next.target;
        continue;
      }
      break;
    }

    if (productArg || !interactive) return;
  }
}
