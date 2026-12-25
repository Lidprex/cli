import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import { PROJECTS } from '../data/projects.js';
import { resolveCustomVersion, fetchRepoReleases } from '../services/githubApi.js';
import { downloadFile } from '../utils/network.js';
import { unzip, resolveExtractedDirectory } from '../utils/archive.js';
import { openBrowser } from '../utils/browser.js';
import { splitByPlatform, systemName } from '../utils/platform.js';
import { PURPLE, PINK, FUCHSIA, GREEN, ORANGE, BACK, DIVIDER, p, bold, printBanner } from '../ui/theme.js';
import { selectWithEsc } from '../ui/prompt.js';

const CUSTOM_TAG = '__custom_tag__';
const BROWSE_GITHUB = '__browse_github__';

async function handleComingSoon(selected) {
  const { info } = selected;
  console.log();
  console.log(DIVIDER);
  console.log(`  ${p(ORANGE, '✦')} ${bold(ORANGE, 'MGS-GenX')}  ${chalk.gray('— Coming Soon')}`);
  console.log(DIVIDER);
  console.log();
  console.log(`  ${chalk.white(info.description)}`);
  console.log();
  console.log(`  ${p(PINK, '◆')} ${chalk.white.bold('Features:')}`);
  for (const feature of info.features) {
    console.log(`    ${p(PURPLE, '→')} ${chalk.white(feature)}`);
  }
  console.log();
  console.log(`  ${chalk.gray('Release:')}  ${chalk.white(info.release)}`);
  console.log(`  ${chalk.gray('Access:')}   ${chalk.white(info.access)}`);
  console.log(`  ${chalk.gray('Website:')}  ${p(PINK, info.site)}`);
  console.log();
  console.log(DIVIDER);
  console.log();

  const { action } = await inquirer.prompt([{
    type: 'select',
    name: 'action',
    message: chalk.white('What do you want to do?'),
    choices: [
      { name: chalk.white('Open website'), value: 'site' },
      { name: `${chalk.gray('‹')} ${chalk.gray('Back to projects')}`, value: 'back' },
      { name: chalk.white('Exit'), value: 'exit' },
    ],
    loop: false,
  }]);

  if (action === 'site') {
    openBrowser(info.site);
    console.log(`  ${p(GREEN, '→')} Opening ${p(PINK, info.site)}...\n`);
    return 'back';
  }
  return action;
}

async function promptCustomTag(selected) {
  const { rawTag } = await inquirer.prompt([{
    type: 'input',
    name: 'rawTag',
    message: chalk.white(`Enter a tag, version, or branch for ${selected.repoSlug} (or "back"):`),
  }]);

  const trimmed = rawTag.trim();
  if (!trimmed || trimmed.toLowerCase() === 'back') {
    return null;
  }

  const sp = ora({ text: chalk.white(`Looking up "${trimmed}" on GitHub...`), color: 'magenta' }).start();
  const resolved = await resolveCustomVersion(selected.repoSlug, trimmed);
  if (!resolved) {
    sp.fail(chalk.red(`Version or tag "${trimmed}" not found in ${selected.repoSlug}`));
    return null;
  }

  sp.succeed(p(PINK, `Found ${resolved.label}`));
  return resolved;
}

async function promptGithubReleases(selected) {
  const sp = ora({ text: chalk.white(`Fetching releases for ${selected.repoSlug}...`), color: 'magenta' }).start();
  let releases = [];
  try {
    releases = await fetchRepoReleases(selected.repoSlug);
    sp.stop();
  } catch {
    sp.fail(chalk.red('Could not fetch releases from GitHub API'));
    return null;
  }

  if (releases.length === 0) {
    console.log(`  ${chalk.yellow('!')} No published GitHub releases found for ${selected.repoSlug}.\n`);
    return null;
  }

  const pickedTag = await selectWithEsc({
    message: chalk.white('Select a GitHub release:') + chalk.gray('  (Esc to go back)'),
    choices: [
      ...releases.map((rel) => ({
        name: `${chalk.white(rel.tag)} ${chalk.gray('— ' + (rel.name || rel.tag))}`,
        value: rel.tag,
      })),
      new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
      { name: chalk.gray('Back'), value: BACK },
    ],
    escValue: BACK,
  });

  if (pickedTag === BACK) return null;
  return resolveCustomVersion(selected.repoSlug, pickedTag);
}

async function selectVersion(selected) {
  const versions = selected.versions || [];

  while (true) {
    const choices = [
      ...versions.map((v, i) => ({
        name: chalk.white(v.label),
        value: i,
      })),
    ];

    if (selected.repoSlug) {
      choices.push(new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')));
      choices.push({ name: chalk.white('Enter custom version / tag (GitHub)'), value: CUSTOM_TAG });
      choices.push({ name: chalk.white('Browse all releases from GitHub API'), value: BROWSE_GITHUB });
    }

    choices.push(new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')));
    choices.push({ name: chalk.gray('Back'), value: BACK });

    const versionChoice = await selectWithEsc({
      message: chalk.white('Which release version do you want?') + chalk.gray('  (Esc to go back)'),
      choices,
      escValue: BACK,
    });

    if (versionChoice === BACK) return BACK;
    if (versionChoice === CUSTOM_TAG) {
      const custom = await promptCustomTag(selected);
      if (custom) return custom;
      continue;
    }
    if (versionChoice === BROWSE_GITHUB) {
      const picked = await promptGithubReleases(selected);
      if (picked) return picked;
      continue;
    }
    return versions[versionChoice];
  }
}

async function downloadBinary(selected, variant, destDir) {
  console.log();
  console.log(DIVIDER);
  console.log(`  ${p(FUCHSIA, '◆')} ${chalk.white.bold(selected.value)}  ${chalk.gray(selected.tech)}  ${selected.status}`);
  console.log(DIVIDER);
  console.log();

  const destPath = path.join(destDir, variant.filename);
  console.log(`  ${chalk.gray('Downloading')} ${p(PINK, variant.filename)} ${chalk.gray('...')}\n`);

  try {
    await downloadFile(variant.url, destPath);
  } catch (err) {
    console.log(`\n  ${chalk.red('✗')} Download failed (${err.message}) — check your connection`);
    process.exit(1);
  }

  console.log();
  console.log(DIVIDER);
  console.log(`  ${p(GREEN, 'Done!')} Saved to ${p(PINK, destPath)}`);
  if (selected.docs) {
    console.log(`  ${chalk.gray('Docs:')} ${chalk.gray(selected.docs)}`);
  }
  console.log(`  ${chalk.gray('Run the installer and follow the setup wizard.')}`);
  console.log(DIVIDER);
  console.log();
}

async function downloadSource(selected, variant, dir, runNpmInstall) {
  console.log();
  console.log(DIVIDER);
  console.log(`  ${p(FUCHSIA, '◆')} ${chalk.white.bold(selected.value)}  ${chalk.gray(selected.tech)}  ${selected.status}`);
  console.log(DIVIDER);
  console.log();

  const ext = variant.zip.toLowerCase().endsWith('.tar.gz') ? '.tar.gz' : '.zip';
  const tmpDir = process.cwd();
  const tmpArchive = path.join(tmpDir, `${selected.value}-tmp${ext}`);
  const finalDir = path.join(tmpDir, dir);

  console.log(`  ${chalk.gray('Downloading')} ${p(PINK, selected.value)} ${chalk.gray('...')}\n`);

  try {
    await downloadFile(variant.zip, tmpArchive);
  } catch (err) {
    console.log(`\n  ${chalk.red('✗')} Download failed (${err.message}) — check your connection`);
    process.exit(1);
  }

  const spinner = ora({ text: chalk.white('Extracting...'), color: 'magenta' }).start();
  try {
    await unzip(tmpArchive, tmpDir);
    const extractedPath =
      resolveExtractedDirectory(tmpDir, variant.folder || selected.value) ||
      resolveExtractedDirectory(tmpDir, selected.value);

    if (!extractedPath) {
      throw new Error('Extracted folder not found');
    }

    if (fs.existsSync(finalDir)) {
      fs.rmSync(finalDir, { recursive: true, force: true });
    }
    fs.renameSync(extractedPath, finalDir);
    if (fs.existsSync(tmpArchive)) fs.unlinkSync(tmpArchive);
    spinner.succeed(p(PINK, 'Extracted successfully'));
  } catch {
    if (fs.existsSync(tmpArchive)) fs.unlinkSync(tmpArchive);
    spinner.fail(chalk.red('Extraction failed'));
    process.exit(1);
  }

  if (runNpmInstall) {
    const spinner2 = ora({ text: chalk.white('Installing dependencies...'), color: 'magenta' }).start();
    try {
      execSync('npm install', { cwd: finalDir, stdio: 'ignore' });
      spinner2.succeed(p(PINK, 'Dependencies installed'));
    } catch {
      spinner2.warn(chalk.yellow('npm install failed — run it manually'));
    }
  }

  console.log();
  console.log(DIVIDER);
  console.log(`  ${p(GREEN, 'Ready!')} Saved to ${p(PINK, finalDir)}`);
  if (selected.docs) {
    console.log(`  ${chalk.gray('Docs:')} ${chalk.gray(selected.docs)}`);
  }
  console.log();
  console.log(`  ${chalk.gray('Next steps:')}`);
  console.log(`  ${chalk.gray('-')} ${chalk.white(`cd ${dir}`)}`);
  console.log(`  ${chalk.gray('-')} ${chalk.white('npm run dev')}`);
  console.log(DIVIDER);
  console.log();
}

/**
 * Runs the interactive `lidprex init` project downloader flow.
 */
export async function runInit(projectArg, { showBanner = true } = {}) {
  if (showBanner) printBanner();

  while (true) {
    let selected = null;
    if (projectArg) {
      selected = PROJECTS.find((pr) => pr.value === projectArg.toLowerCase());
      projectArg = null;
      if (!selected) {
        console.log(`  ${chalk.red('✗')} Unknown project. Please pick one from the list below.\n`);
      }
    }

    if (!selected) {
      console.log(DIVIDER);
      console.log(`  ${p(PINK, '◆')} ${chalk.white.bold('Project Setup')}\n`);

      const project = await selectWithEsc({
        message: chalk.white('Which project do you want to download?') + chalk.gray('  (Esc to go back)'),
        choices: [
          ...PROJECTS.map((pr) => ({ name: pr.name, value: pr.value })),
          new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
          { name: chalk.gray('Back'), value: BACK },
        ],
        escValue: BACK,
      });

      if (project === BACK) return;
      selected = PROJECTS.find((pr) => pr.value === project);
    }

    if (selected.comingSoon) {
      const outcome = await handleComingSoon(selected);
      if (outcome === 'exit') return;
      continue;
    }

    while (true) {
      const release = await selectVersion(selected);
      if (release === BACK) break;

      const variants = release ? release.variants : (selected.variants || []);
      let goBackToVersion = false;
      let showAll = false;

      while (true) {
        let variant = null;
        const { mine, others } = splitByPlatform(variants);
        const shown = showAll ? variants : mine;
        if (variants.length === 1) {
          variant = variants[0];
        } else {
          const extraLinks = [
            { name: chalk.gray('Open GitHub repo'), value: '__repo__' },
            ...(selected.website
              ? [{ name: chalk.gray('Open product website'), value: '__site__' }]
              : []),
          ];

          const variantChoice = await selectWithEsc({
            message: chalk.white(showAll ? 'All files:' : `Download for ${systemName}:`) + chalk.gray('  (Esc to go back)'),
            choices: [
              ...shown.map((v, i) => ({
                name: chalk.white(v.label) + (i === 0 && v.os && others.length && !showAll ? chalk.green('  recommended') : ''),
                value: i,
              })),
              ...(others.length && !showAll
                ? [{ name: chalk.gray(`Other systems (${others.length} files)`), value: '__all__' }]
                : []),
              new inquirer.Separator(chalk.gray('  ────────────────────────────────────────────')),
              ...extraLinks,
              { name: chalk.gray('Back'), value: BACK },
            ],
            escValue: BACK,
          });

          if (variantChoice === BACK) {
            goBackToVersion = true;
            break;
          }
          if (variantChoice === '__all__') {
            showAll = true;
            continue;
          }
          if (variantChoice === '__repo__') {
            const repoUrl = selected.repo || selected.docs;
            openBrowser(repoUrl);
            console.log(`  ${p(GREEN, '->')} Opening repo: ${p(PINK, repoUrl)}\n`);
            continue;
          }
          if (variantChoice === '__site__') {
            openBrowser(selected.website);
            console.log(`  ${p(GREEN, '->')} Opening website: ${p(PINK, selected.website)}\n`);
            continue;
          }
          variant = shown[variantChoice];
        }

        if (variant.type === 'binary') {
          const { destDir } = await inquirer.prompt([{
            type: 'input',
            name: 'destDir',
            message: chalk.white('Save to folder (type "back" to go back):'),
            default: process.cwd(),
          }]);

          if (destDir.trim().toLowerCase() === 'back') {
            if (variants.length === 1) {
              goBackToVersion = true;
              break;
            }
            continue;
          }

          await downloadBinary(selected, variant, destDir.trim());
          return;
        }

        const { dir } = await inquirer.prompt([{
          type: 'input',
          name: 'dir',
          message: chalk.white('Save to folder (type "back" to go back):'),
          default: selected.value,
        }]);

        if (dir.trim().toLowerCase() === 'back') {
          if (variants.length === 1) {
            goBackToVersion = true;
            break;
          }
          continue;
        }

        const { install } = await inquirer.prompt([{
          type: 'confirm',
          name: 'install',
          message: chalk.white('Run npm install after download?'),
          default: true,
        }]);

        await downloadSource(selected, variant, dir.trim(), install);
        return;
      }

      if (!goBackToVersion) break;
    }
  }
}
