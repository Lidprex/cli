import chalk from 'chalk';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const PKG = require('../../package.json');

export const VERSION = PKG.version;

export const PURPLE  = '#9333ea';
export const PINK    = '#ec4899';
export const FUCHSIA = '#d946ef';
export const GREEN   = '#22c55e';
export const YELLOW  = '#f59e0b';
export const INDIGO  = '#6366f1';
export const ORANGE  = '#f97316';
export const CYAN    = '#00cec9';

export const BACK = '__back__';

/** Colorizes text with a hex color. */
export const p = (hex, text) => chalk.hex(hex)(text);

/** Colorizes and bolds text with a hex color. */
export const bold = (hex, text) => chalk.hex(hex).bold(text);

export const BANNER = `
${bold(PURPLE,  '  ██╗     ██╗██████╗ ██████╗ ██████╗ ███████╗██╗  ██╗')}
${bold(FUCHSIA, '  ██║     ██║██╔══██╗██╔══██╗██╔══██╗██╔════╝╚██╗██╔╝')}
${bold(PINK,    '  ██║     ██║██║  ██║██████╔╝██████╔╝█████╗   ╚███╔╝ ')}
${bold(FUCHSIA, '  ██║     ██║██║  ██║██╔═══╝ ██╔══██╗██╔══╝   ██╔██╗ ')}
${bold(PURPLE,  '  ███████╗██║██████╔╝██║     ██║  ██║███████╗██╔╝ ██╗')}
${p('#6b21a8',  '  ╚══════╝╚═╝╚═════╝ ╚═╝     ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝')}

  ${p(PINK, '◆')} ${chalk.white.bold('Lidprex CLI')}  ${chalk.gray('v' + VERSION)}  ${p(PURPLE, '— Build. Ship. Repeat.')}
  ${chalk.gray('  github.com/lidprex  ·  lidprex.onrender.com')}
`;

export const DIVIDER = chalk.gray('  ' + '─'.repeat(56));

/** Prints the Lidprex ASCII banner to stdout. */
export function printBanner() {
  console.log(BANNER);
}
