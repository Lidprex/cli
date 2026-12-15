import chalk from 'chalk';
import inquirer from 'inquirer';
import { printBanner, DIVIDER } from '../ui/theme.js';
import { selectWithEsc } from '../ui/prompt.js';
import { runInit } from './init.js';
import { runList } from './list.js';
import { runChangelog } from './changelog.js';
import { runStatus } from './status.js';
import { runDocs } from './docs.js';
import { runUpdate } from './update.js';

async function pauseToContinue() {
  await inquirer.prompt([{
    type: 'input',
    name: 'continue',
    message: chalk.gray('Press Enter to return to menu...'),
  }]);
}

/**
 * Interactive main menu shown when `lidprex` is invoked without subcommands.
 */
export async function runMainMenu() {
  while (true) {
    console.clear();
    printBanner();
    console.log(DIVIDER);
    const action = await selectWithEsc({
      message: chalk.white('What would you like to do?') + chalk.gray('  (Esc to exit)'),
      choices: [
        { name: `${chalk.white('Download a project')}       ${chalk.gray('init')}`, value: 'init' },
        { name: `${chalk.white('View changelogs')}          ${chalk.gray('changelog')}`, value: 'changelog' },
        { name: `${chalk.white('List projects')}            ${chalk.gray('list')}`, value: 'list' },
        { name: `${chalk.white('Check service status')}     ${chalk.gray('status')}`, value: 'status' },
        { name: `${chalk.white('Open documentation')}       ${chalk.gray('docs')}`, value: 'docs' },
        { name: `${chalk.white('Check for CLI updates')}    ${chalk.gray('update')}`, value: 'update' },
        new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
        { name: chalk.gray('Exit'), value: 'exit' },
      ],
      escValue: 'exit',
    });

    if (action === 'exit') {
      console.log();
      return;
    }

    console.clear();
    printBanner();

    if (action === 'init') {
      await runInit(null, { showBanner: false });
      await pauseToContinue();
    } else if (action === 'changelog') {
      await runChangelog(null, { showBanner: false });
    } else if (action === 'list') {
      runList({ showBanner: false });
      await pauseToContinue();
    } else if (action === 'status') {
      await runStatus({ showBanner: false });
      await pauseToContinue();
    } else if (action === 'docs') {
      await runDocs(null, { showBanner: false, interactive: true });
    } else if (action === 'update') {
      await runUpdate({ showBanner: false });
      await pauseToContinue();
    }
  }
}
