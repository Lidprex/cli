#!/usr/bin/env node
import { program } from 'commander';
import chalk from 'chalk';
import { VERSION, BANNER } from './src/ui/theme.js';
import { runInit } from './src/commands/init.js';
import { runList } from './src/commands/list.js';
import { runStatus } from './src/commands/status.js';
import { runDocs } from './src/commands/docs.js';
import { runUpdate } from './src/commands/update.js';
import { runChangelog } from './src/commands/changelog.js';
import { runMainMenu } from './src/commands/menu.js';

program
  .name('lidprex')
  .description(chalk.white('Lidprex CLI — manage and download Lidprex projects'))
  .version(VERSION, '-v, --version', 'show version');

program
  .command('init [project]')
  .description('download a Lidprex project to your machine')
  .action((project) => runInit(project));

program
  .command('list')
  .description('list all available Lidprex open source projects')
  .option('-s, --search <query>', 'filter projects by name, tech, or description')
  .action((opts) => runList({ search: opts.search }));

program
  .command('status')
  .description('check the status of all Lidprex services')
  .action(() => runStatus());

program
  .command('docs [project]')
  .description("open a project's documentation in your browser")
  .action((project) => runDocs(project));

program
  .command('update')
  .description('check if a newer version of the CLI is available')
  .action(() => runUpdate());

program
  .command('changelog [product]')
  .description('view live product and CLI changelogs')
  .option('-n, --limit <count>', 'limit the number of changelog entries displayed', (v) => parseInt(v, 10))
  .option('--offline', 'skip Lidprex API and use GitHub Releases or local cache')
  .action((product, opts) => runChangelog(product, { limit: opts.limit, offline: Boolean(opts.offline) }));

program.addHelpText('before', BANNER);

if (process.argv.length <= 2) {
  runMainMenu();
} else {
  program.parse();
}
