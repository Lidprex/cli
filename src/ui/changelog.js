import chalk from 'chalk';
import inquirer from 'inquirer';
import { PURPLE, PINK, FUCHSIA, GREEN, CYAN, BACK, DIVIDER, p, bold } from './theme.js';
import { selectWithEsc } from './prompt.js';
import { CHANGELOG_TARGETS } from '../data/projects.js';
import { openBrowser } from '../utils/browser.js';

/**
 * Strips common Markdown syntax for clean single-line terminal rendering.
 */
export function cleanMarkdownLine(text) {
  return (text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^#+\s*/, '')
    .replace(/^>\s*/, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts concise highlight bullets from an entry's `highlights` array or `markdown` body.
 */
export function extractHighlights(entry, maxItems = 5) {
  if (Array.isArray(entry.highlights) && entry.highlights.length > 0) {
    return entry.highlights.slice(0, maxItems).map(cleanMarkdownLine).filter(Boolean);
  }

  const lines = (entry.markdown || '').split(/\r?\n/);
  const bullets = [];
  const paragraphs = [];

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed === '---' || trimmed.startsWith('|') || trimmed.startsWith('```')) {
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed)) {
      const cleaned = cleanMarkdownLine(trimmed.replace(/^[-*+]\s+/, ''));
      if (cleaned && cleaned.length > 6 && !/^source code/i.test(cleaned)) {
        bullets.push(cleaned);
      }
      continue;
    }

    if (!trimmed.startsWith('#') && !trimmed.startsWith('**Released**') && !trimmed.startsWith('**Release date')) {
      const cleaned = cleanMarkdownLine(trimmed);
      if (cleaned && cleaned.length > 20) {
        paragraphs.push(cleaned);
      }
    }
  }

  if (bullets.length > 0) {
    return bullets.slice(0, maxItems);
  }
  return paragraphs.slice(0, 2);
}

function formatVersionLabel(version) {
  const v = String(version || '').trim();
  if (!v) return 'Update';
  return /^v/i.test(v) ? v : `v${v}`;
}

/**
 * Renders a LidPush-style corporate dotted-line changelog timeline in the terminal.
 */
export function renderChangelogTimeline({ target, entries, source, apiOnline }) {
  console.log(DIVIDER);
  const sourceBadge =
    source === 'api'
      ? p(GREEN, 'Live API')
      : source === 'github'
        ? p(CYAN, 'GitHub Releases')
        : p(PURPLE, 'Local Cache');

  console.log(`  ${chalk.white.bold(`Changelog — ${target.label}`)}  ${chalk.gray('(')}${sourceBadge}${chalk.gray(')')}`);
  if (!apiOnline && source !== 'api') {
    console.log(`  ${chalk.gray('Lidprex API unreachable — showing fallback data.')}`);
  }
  console.log(DIVIDER);
  console.log();

  if (!entries || entries.length === 0) {
    console.log(`  ${chalk.gray('No changelog entries found for')} ${chalk.white(target.label)}.`);
    console.log(`  ${chalk.gray('Web:')} ${p(PINK, target.docsUrl || 'https://lidprex.onrender.com/changelog')}`);
    console.log();
    console.log(DIVIDER);
    console.log();
    return;
  }

  entries.forEach((entry, index) => {
    const isLatest = index === 0;
    const ver = formatVersionLabel(entry.version);
    const latestTag = isLatest ? `  ${chalk.gray('·')}  ${p(GREEN, 'Latest')}` : '';
    const dot = isLatest ? p(PINK, '●') : p(PURPLE, '○');

    console.log(
      `  ${dot}  ${bold(FUCHSIA, ver)}  ${chalk.gray('·')}  ${chalk.white.bold(entry.productName)}  ${chalk.gray('·')}  ${chalk.gray(entry.date)}${latestTag}`
    );

    if (entry.title) {
      const cleanTitle = cleanMarkdownLine(entry.title);
      console.log(`  ${p(PURPLE, '│')}  ${chalk.white(cleanTitle)}`);
    }

    const highlights = extractHighlights(entry);
    if (highlights.length > 0) {
      console.log(`  ${p(PURPLE, '│')}`);
      for (const item of highlights) {
        const truncated = item.length > 105 ? `${item.slice(0, 102)}...` : item;
        console.log(`  ${p(PURPLE, '│')}  ${chalk.gray('-')} ${chalk.white(truncated)}`);
      }
    }

    if (entry.entryWebUrl || entry.releaseUrl) {
      console.log(`  ${p(PURPLE, '│')}`);
    }
    if (entry.entryWebUrl) {
      console.log(`  ${p(PURPLE, '│')}  ${chalk.gray('Web:   ')} ${p(PINK, entry.entryWebUrl)}`);
    }
    if (entry.releaseUrl) {
      console.log(`  ${p(PURPLE, '│')}  ${chalk.gray('GitHub:')} ${chalk.gray(entry.releaseUrl)}`);
    }
    console.log(`  ${p(PURPLE, '│')}`);
  });

  console.log(`  ${p(PURPLE, '└─')} ${chalk.gray(`${entries.length} ${entries.length === 1 ? 'release' : 'releases'} · https://lidprex.onrender.com/changelog`)}`);
  console.log();
  console.log(DIVIDER);
  console.log();
}

/**
 * Prompts the user after rendering a timeline to open a link, switch product filter, or go back.
 * Returns `{ action: 'switch', target }` or `{ action: 'back' }`.
 */
export async function promptTimelineActions(currentTarget, entries) {
  while (true) {
    const choices = [];

    if (entries.length > 0) {
      choices.push({ name: chalk.white('Open a release link in browser'), value: 'open' });
    }
    choices.push({ name: chalk.white('Switch product'), value: 'switch' });
    choices.push(new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')));
    choices.push({ name: chalk.gray('Back'), value: BACK });

    const action = await selectWithEsc({
      message: chalk.white('Next:') + chalk.gray('  (Esc to go back)'),
      choices,
      escValue: BACK,
    });

    if (action === BACK) {
      return { action: 'back' };
    }

    if (action === 'switch') {
      const nextKey = await selectWithEsc({
        message: chalk.white('Select product:') + chalk.gray('  (Esc to go back)'),
        choices: [
          ...CHANGELOG_TARGETS.map((t) => ({
            name: `${chalk.white(t.label.padEnd(18))} ${chalk.gray(t.description)}`,
            value: t.key,
          })),
          new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
          { name: chalk.gray('Back'), value: BACK },
        ],
        defaultValue: currentTarget.key,
        escValue: BACK,
      });

      if (nextKey === BACK) continue;
      const nextTarget = CHANGELOG_TARGETS.find((t) => t.key === nextKey);
      return { action: 'switch', target: nextTarget };
    }

    if (action === 'open') {
      const entryChoices = entries.slice(0, 12).map((entry, idx) => {
        const ver = formatVersionLabel(entry.version);
        return {
          name: `${chalk.white(ver.padEnd(10))} ${chalk.white(entry.productName.padEnd(14))} ${chalk.gray(entry.date)}`,
          value: idx,
        };
      });

      const entryIdx = await selectWithEsc({
        message: chalk.white('Select release:') + chalk.gray('  (Esc to go back)'),
        choices: [
          ...entryChoices,
          new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
          { name: chalk.gray('Back'), value: BACK },
        ],
        escValue: BACK,
      });

      if (entryIdx === BACK) continue;
      const chosen = entries[entryIdx];
      const urlChoices = [];
      if (chosen.entryWebUrl) {
        urlChoices.push({ name: `${chalk.white('Website Changelog')}  ${chalk.gray(chosen.entryWebUrl)}`, value: chosen.entryWebUrl });
      }
      if (chosen.releaseUrl) {
        urlChoices.push({ name: `${chalk.white('GitHub Release')}     ${chalk.gray(chosen.releaseUrl)}`, value: chosen.releaseUrl });
      }
      if (chosen.docsUrl) {
        urlChoices.push({ name: `${chalk.white('Documentation')}      ${chalk.gray(chosen.docsUrl)}`, value: chosen.docsUrl });
      }
      urlChoices.push(new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')));
      urlChoices.push({ name: chalk.gray('Back'), value: BACK });

      const url = await selectWithEsc({
        message: chalk.white('Open in browser:') + chalk.gray('  (Esc to go back)'),
        choices: urlChoices,
        escValue: BACK,
      });

      if (url !== BACK) {
        openBrowser(url);
        console.log(`  ${p(GREEN, 'Opened')} ${p(PINK, url)}\n`);
      }
    }
  }
}
