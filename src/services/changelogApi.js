import { httpGetJson } from '../utils/network.js';
import { CHANGELOG_TARGETS, PROJECTS } from '../data/projects.js';
import { CLI_CHANGELOG } from '../data/cliChangelog.js';
import { fetchRepoReleases } from './githubApi.js';

const API_URL = 'https://lidprexbackend.onrender.com/changelog-entries';
const WEB_CHANGELOG_BASE = 'https://lidprex.onrender.com/changelog';

const PROJECT_BY_SLUG = new Map(
  PROJECTS
    .filter((pr) => pr.repoSlug)
    .map((pr) => [pr.repoSlug.toLowerCase(), pr])
);

function resolveExactReleaseUrl(repoSlug, version) {
  if (!repoSlug) return null;
  const base = `https://github.com/${repoSlug}/releases`;
  if (!version) return base;
  const cleanVer = version.replace(/^v/i, '').toLowerCase();
  const project = PROJECT_BY_SLUG.get(repoSlug.toLowerCase());
  const matched = project?.versions?.find((v) => {
    const val = (v.value || '').replace(/^v/i, '').toLowerCase();
    const tag = (v.tag || '').replace(/^v/i, '').toLowerCase();
    return val === cleanVer || tag === cleanVer;
  });
  if (!matched) return base;

  const dlUrl = matched.variants?.find((v) => v.url && v.url.includes('/releases/download/'))?.url;
  const tagFromUrl = dlUrl?.match(/\/releases\/download\/([^/]+)\//)?.[1];
  const resolvedTag = tagFromUrl || matched.tag || matched.value;
  return resolvedTag ? `${base}/tag/${resolvedTag}` : base;
}

const TARGET_BY_SLUG = new Map(
  CHANGELOG_TARGETS
    .filter((t) => t.apiProductSlug)
    .map((t) => [t.apiProductSlug.toLowerCase(), t])
);

const TARGET_BY_ID = new Map(
  CHANGELOG_TARGETS
    .filter((t) => t.apiProductId)
    .map((t) => [t.apiProductId, t])
);

function formatDate(isoString) {
  if (!isoString) return 'Unknown date';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString).slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function resolveTargetForProduct(product) {
  if (!product) return null;
  if (product.id && TARGET_BY_ID.has(product.id)) {
    return TARGET_BY_ID.get(product.id);
  }
  if (product.slug) {
    return TARGET_BY_SLUG.get(product.slug.toLowerCase()) || null;
  }
  return null;
}

function matchesTargetStrictly(entry, target) {
  if (target.key === 'all') return true;
  const product = entry.product;
  if (!product) return false;

  if (target.apiProductId && product.id === target.apiProductId) {
    return true;
  }
  if (target.apiProductSlug && product.slug) {
    return product.slug.toLowerCase() === target.apiProductSlug.toLowerCase();
  }
  return false;
}

function mapApiEntry(entry, fallbackTarget) {
  const matchedTarget = resolveTargetForProduct(entry.product) || fallbackTarget;
  const repoSlug = matchedTarget?.repoSlug || null;
  const version = (entry.version || '').replace(/^v/i, '');

  return {
    id: entry.id,
    version: version || 'Update',
    title: entry.title || 'Release update',
    productName: entry.product?.name || matchedTarget?.label || 'Lidprex',
    productSlug: entry.product?.slug || matchedTarget?.apiProductSlug || 'lidprex',
    date: formatDate(entry.publishedAt || entry.createdAt),
    publishedAt: entry.publishedAt || entry.createdAt || '',
    markdown: entry.description || entry.content || '',
    highlights: null,
    entryWebUrl: entry.id ? `${WEB_CHANGELOG_BASE}/${entry.id}` : WEB_CHANGELOG_BASE,
    releaseUrl: resolveExactReleaseUrl(repoSlug, version),
    docsUrl: matchedTarget?.docsUrl || WEB_CHANGELOG_BASE,
    source: 'api',
  };
}

function mapLocalCliEntry(entry) {
  return {
    id: `local-cli-${entry.version}`,
    version: entry.version,
    title: entry.title,
    productName: 'Lidprex CLI',
    productSlug: 'lidprex-cli',
    date: entry.date,
    publishedAt: `${entry.date}T00:00:00.000Z`,
    markdown: '',
    highlights: entry.changes,
    entryWebUrl: WEB_CHANGELOG_BASE,
    releaseUrl: entry.releaseUrl,
    docsUrl: entry.docsUrl,
    source: 'local',
  };
}

function mapGithubRelease(rel, target) {
  return {
    id: `gh-${target.key}-${rel.tag}`,
    version: rel.tag.replace(/^v/i, ''),
    title: rel.name || rel.tag,
    productName: target.label,
    productSlug: target.apiProductSlug || target.key,
    date: formatDate(rel.publishedAt),
    publishedAt: rel.publishedAt || '',
    markdown: rel.body || '',
    highlights: null,
    entryWebUrl: WEB_CHANGELOG_BASE,
    releaseUrl: rel.htmlUrl,
    docsUrl: target.docsUrl,
    source: 'github',
  };
}

function mergeCliEntries(apiEntries) {
  const seenVersions = new Set(
    apiEntries
      .filter((e) => e.productSlug.toLowerCase() === 'lidprex-cli')
      .map((e) => e.version.toLowerCase())
  );

  const localExtras = CLI_CHANGELOG
    .filter((item) => !seenVersions.has(item.version.toLowerCase()))
    .map(mapLocalCliEntry);

  return [...apiEntries, ...localExtras];
}

function sortByDateDesc(entries) {
  return [...entries].sort((a, b) => {
    const da = new Date(a.publishedAt || a.date || 0).getTime();
    const db = new Date(b.publishedAt || b.date || 0).getTime();
    return db - da;
  });
}

/**
 * Resolves a CLI target argument (`all`, `lidpush`, `cli`, etc.) to a `CHANGELOG_TARGETS` entry.
 */
export function findChangelogTarget(input) {
  if (!input) return CHANGELOG_TARGETS[0];
  const normalized = input.trim().toLowerCase();
  if (normalized === 'cli') {
    return CHANGELOG_TARGETS.find((t) => t.key === 'lidprex-cli');
  }
  return CHANGELOG_TARGETS.find(
    (t) =>
      t.key.toLowerCase() === normalized ||
      (t.apiProductSlug && t.apiProductSlug.toLowerCase() === normalized) ||
      t.label.toLowerCase() === normalized
  ) || null;
}

function normalizeVersionKey(productSlug, version) {
  const slug = (productSlug || '').toLowerCase();
  let v = String(version || '').trim().toLowerCase();
  if (slug && v.startsWith(`${slug}-`)) {
    v = v.slice(slug.length + 1);
  }
  v = v.replace(/^v(?=\d)/i, '');
  return `${slug}:${v}`;
}

async function fetchRepoTagsFallback(repoSlug) {
  try {
    const tags = await httpGetJson(`https://api.github.com/repos/${repoSlug}/tags?per_page=10`, 6000);
    if (!Array.isArray(tags)) return [];
    return tags.map((t) => ({
      tag: t.name,
      name: `${repoSlug.split('/')[1]} ${t.name}`,
      publishedAt: null,
      htmlUrl: `https://github.com/${repoSlug}/releases/tag/${t.name}`,
      body: `Tagged release ${t.name} on GitHub.`,
      prerelease: false,
      assets: [],
    }));
  } catch {
    return [];
  }
}

async function mergeGithubReleasesForTargets(existingEntries, targets) {
  const seen = new Set(existingEntries.map((e) => normalizeVersionKey(e.productSlug, e.version)));

  const results = await Promise.allSettled(
    targets.map(async (t) => {
      let releases = await fetchRepoReleases(t.repoSlug);
      if (releases.length === 0) {
        releases = await fetchRepoTagsFallback(t.repoSlug);
      }
      return { target: t, releases };
    })
  );

  const extras = [];
  for (const res of results) {
    if (res.status !== 'fulfilled') continue;
    const { target: t, releases } = res.value;
    for (const rel of releases) {
      const productSlug = t.apiProductSlug || t.key;
      const key = normalizeVersionKey(productSlug, rel.tag);
      if (seen.has(key)) continue;
      seen.add(key);
      extras.push(mapGithubRelease(rel, t));
    }
  }

  return [...existingEntries, ...extras];
}

/**
 * Fetches changelog entries for a target from the Lidprex API, with local CLI merge
 * and GitHub Releases/Tags merge so all product versions are always included.
 */
export async function fetchChangelogForTarget(target, { offline = false } = {}) {
  let apiOnline = false;
  let apiEntries = [];

  if (!offline) {
    try {
      const data = await httpGetJson(API_URL, 8000);
      if (data && Array.isArray(data.entries)) {
        apiOnline = true;
        apiEntries = data.entries
          .filter((e) => e.published !== false && matchesTargetStrictly(e, target))
          .map((e) => mapApiEntry(e, target));
      }
    } catch {
      apiOnline = false;
    }
  }

  if (target.key === 'lidprex-cli' || target.key === 'all') {
    apiEntries = mergeCliEntries(apiEntries);
  }

  const githubTargets =
    target.key === 'all'
      ? CHANGELOG_TARGETS.filter((t) => t.repoSlug)
      : target.repoSlug
        ? [target]
        : [];

  if (!offline && githubTargets.length > 0) {
    const merged = await mergeGithubReleasesForTargets(apiEntries, githubTargets);
    const source = apiOnline ? 'api' : 'github';
    return {
      target,
      entries: sortByDateDesc(merged),
      source,
      apiOnline,
    };
  }

  const source = apiOnline ? 'api' : (target.key === 'lidprex-cli' ? 'local' : 'offline');
  return {
    target,
    entries: sortByDateDesc(apiEntries),
    source,
    apiOnline,
  };
}
