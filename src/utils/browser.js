import { execSync } from 'child_process';
import chalk from 'chalk';
import { PINK, p } from '../ui/theme.js';

/**
 * Opens a URL in the user's default browser across Windows, macOS, and Linux.
 */
export function openBrowser(url) {
  const platform = process.platform;
  try {
    if (platform === 'win32') {
      execSync(`start "" "${url}"`, { stdio: 'ignore' });
    } else if (platform === 'darwin') {
      execSync(`open "${url}"`, { stdio: 'ignore' });
    } else {
      execSync(`xdg-open "${url}"`, { stdio: 'ignore' });
    }
  } catch {
    console.log(`  ${chalk.gray('Open manually:')} ${p(PINK, url)}`);
  }
}
