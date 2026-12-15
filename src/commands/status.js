import chalk from 'chalk';
import ora from 'ora';
import { SERVICES } from '../data/projects.js';
import { checkServiceHealth } from '../utils/network.js';
import { PINK, GREEN, DIVIDER, p, printBanner } from '../ui/theme.js';

/**
 * Checks live availability and latency of all Lidprex services.
 */
export async function runStatus({ showBanner = true } = {}) {
  if (showBanner) printBanner();

  console.log(DIVIDER);
  console.log(`  ${p(PINK, '◆')} ${chalk.white.bold('Service Status')}\n`);

  for (const svc of SERVICES) {
    const sp = ora({ text: `  Checking ${chalk.gray(svc.name)}...`, color: 'magenta' }).start();
    const targetUrl = svc.checkPath ? `${svc.url}${svc.checkPath}` : svc.url;
    const result = await checkServiceHealth(targetUrl);
    const nameCol = chalk.white(svc.name.padEnd(16));
    const urlCol = chalk.gray(svc.url.padEnd(32));

    if (result.ok) {
      sp.succeed(`  ${nameCol} ${urlCol} ${p(GREEN, '● Operational')}  ${chalk.gray(result.ms + 'ms')}`);
    } else {
      const code = result.code === 408 ? 'Timeout' : result.code === 0 ? 'Unreachable' : `HTTP ${result.code}`;
      sp.fail(`  ${nameCol} ${urlCol} ${chalk.red('✗ ' + code)}`);
    }
  }

  console.log();
  console.log(DIVIDER);
  console.log(`  ${chalk.gray('Full status page →')} ${p(PINK, 'https://lidprex.onrender.com/status')}`);
  console.log(DIVIDER);
  console.log();
}
