import { promisify } from 'util';
import { exec } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import { VERSION, GREEN, YELLOW, CYAN, DIVIDER, p, printBanner } from '../ui/theme.js';

const execAsync = promisify(exec);

function compareSemver(a, b) {
  const pa = String(a).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

/**
 * Checks the npm registry for a newer version of `@lidprex/cli`.
 */
export async function runUpdate({ showBanner = true } = {}) {
  if (showBanner) printBanner();

  console.log(DIVIDER);
  console.log(`  ${chalk.white.bold('Update Check')}\n`);

  const spinner = ora({ text: chalk.white('Checking npm registry...'), color: 'magenta' }).start();

  try {
    const { stdout } = await execAsync('npm show @lidprex/cli version');
    const latest = stdout.trim();
    const current = VERSION;
    const cmp = compareSemver(current, latest);

    spinner.stop();

    console.log(`  ${chalk.gray('Installed:')} ${chalk.white(current)}`);
    console.log(`  ${chalk.gray('npm Latest:')} ${chalk.white(latest)}`);
    console.log();

    if (cmp === 0) {
      console.log(`  ${p(GREEN, 'You are on the latest version.')}`);
    } else if (cmp > 0) {
      console.log(`  ${p(CYAN, 'You are ahead of npm')} ${chalk.gray(`(local v${current}, npm v${latest}).`)}`);
    } else {
      console.log(`  ${p(YELLOW, 'Update available:')} ${chalk.gray(current)} ${chalk.white('->')} ${p(GREEN, latest)}`);
      console.log();
      console.log(`  ${chalk.gray('Run:')} ${chalk.white('npm install -g @lidprex/cli')}`);
    }
  } catch {
    spinner.fail(chalk.red('Could not reach npm registry — check your connection'));
  }

  console.log();
  console.log(DIVIDER);
  console.log();
}
