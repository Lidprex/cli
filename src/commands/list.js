import chalk from 'chalk';
import { PROJECTS } from '../data/projects.js';
import { PINK, ORANGE, DIVIDER, p, printBanner } from '../ui/theme.js';

/**
 * Lists all Lidprex projects with tech stack, status, and available release versions.
 */
export function runList({ showBanner = true, search } = {}) {
  if (showBanner) printBanner();

  const query = search ? search.trim().toLowerCase() : '';
  const filtered = query
    ? PROJECTS.filter((proj) => {
        const plainName = proj.name.replace(/\x1b\[[0-9;]*m/g, '').toLowerCase();
        return (
          proj.value.toLowerCase().includes(query) ||
          plainName.includes(query) ||
          (proj.tech && proj.tech.toLowerCase().includes(query))
        );
      })
    : PROJECTS;

  console.log(DIVIDER);
  const heading = query
    ? `Open Source Projects (matching "${search.trim()}")`
    : 'Open Source Projects';
  console.log(`  ${p(PINK, '◆')} ${chalk.white.bold(heading)}\n`);

  if (filtered.length === 0) {
    console.log(`  ${chalk.gray('No projects matched your search.')}\n`);
  }

  for (const proj of filtered) {
    if (proj.comingSoon) {
      console.log(`  ${p(ORANGE, '✦')} ${proj.name}`);
      console.log(`     ${chalk.gray('Tech:')}     ${chalk.white(proj.tech)}`);
      console.log(`     ${chalk.gray('Status:')}   ${proj.status}`);
    } else {
      console.log(`  ${p(PINK, '→')} ${proj.name}`);
      console.log(`     ${chalk.gray('Tech:')}     ${chalk.white(proj.tech)}`);
      console.log(`     ${chalk.gray('Status:')}   ${proj.status}`);

      const versionLabels = (proj.versions || []).map((v) => chalk.gray(v.label.split('—')[0].trim())).join('  |  ');
      const variantLabels = (proj.variants || []).map((v) => chalk.gray(v.label.split('(')[0].trim())).join('  |  ');
      const display = versionLabels || variantLabels || '—';
      console.log(`     ${chalk.gray('Versions:')} ${display}`);
    }
    console.log();
  }

  console.log(DIVIDER);
  console.log(`  ${chalk.gray('GitHub →')} ${p(PINK, 'github.com/lidprex')}`);
  console.log(DIVIDER);
  console.log();
}
