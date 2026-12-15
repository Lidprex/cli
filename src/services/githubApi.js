import { httpGetJson } from '../utils/network.js';

function buildSourceVariants(repoSlug, ref, isBranch = false) {
  const repoName = repoSlug.split('/')[1];
  const refPath = isBranch ? `heads/${ref}` : `tags/${ref}`;
  const cleanRef = ref.replace(/^v(?=\d)/i, '');
  const folder = `${repoName}-${cleanRef}`;

  return [
    {
      label: 'Source Code (.zip)',
      type: 'source',
      zip: `https://github.com/${repoSlug}/archive/refs/${refPath}.zip`,
      folder,
    },
    {
      label: 'Source Code (.tar.gz)',
      type: 'source',
      zip: `https://github.com/${repoSlug}/archive/refs/${refPath}.tar.gz`,
      folder,
    },
  ];
}

function mapReleaseToVersion(repoSlug, release) {
  const assetVariants = (release.assets || []).map((asset) => ({
    label: `${asset.name}  — Release binary`,
    type: 'binary',
    url: asset.browser_download_url,
    filename: asset.name,
  }));

  return {
    label: release.name && release.name !== release.tag_name
      ? `${release.tag_name} — ${release.name}`
      : release.tag_name,
    value: release.tag_name,
    summary: release.prerelease ? 'Pre-release (GitHub)' : 'GitHub Release',
    variants: [
      ...assetVariants,
      ...buildSourceVariants(repoSlug, release.tag_name, false),
    ],
  };
}

/**
 * Fetches published releases for a GitHub repository (`owner/repo`).
 */
export async function fetchRepoReleases(repoSlug) {
  if (!repoSlug) return [];
  const data = await httpGetJson(`https://api.github.com/repos/${repoSlug}/releases?per_page=20`, 8000);
  if (!Array.isArray(data)) return [];

  return data
    .filter((rel) => !rel.draft)
    .map((rel) => ({
      tag: rel.tag_name,
      name: rel.name || rel.tag_name,
      publishedAt: rel.published_at || rel.created_at || null,
      htmlUrl: rel.html_url,
      body: rel.body || '',
      prerelease: Boolean(rel.prerelease),
      assets: (rel.assets || []).map((a) => ({
        name: a.name,
        size: a.size,
        url: a.browser_download_url,
        contentType: a.content_type,
      })),
    }));
}

/**
 * Resolves a user-entered version, tag, or branch name against GitHub Releases and Tags.
 * Returns a version object `{ label, value, summary, variants }` or `null` if not found.
 */
export async function resolveCustomVersion(repoSlug, rawInput) {
  const input = (rawInput || '').trim();
  if (!repoSlug || !input) return null;

  const candidates = [input];
  if (!/^v/i.test(input)) {
    candidates.push(`v${input}`, `V${input}`);
  } else {
    candidates.push(input.slice(1));
  }
  const lowerCandidates = new Set(candidates.map((c) => c.toLowerCase()));

  try {
    const releases = await httpGetJson(`https://api.github.com/repos/${repoSlug}/releases?per_page=30`, 8000);
    if (Array.isArray(releases)) {
      const matched = releases.find(
        (r) => !r.draft && lowerCandidates.has((r.tag_name || '').toLowerCase())
      );
      if (matched) {
        return mapReleaseToVersion(repoSlug, matched);
      }
    }
  } catch {
    // Fall through to tags lookup
  }

  try {
    const tags = await httpGetJson(`https://api.github.com/repos/${repoSlug}/tags?per_page=50`, 8000);
    if (Array.isArray(tags)) {
      const matchedTag = tags.find((t) => lowerCandidates.has((t.name || '').toLowerCase()));
      if (matchedTag) {
        return {
          label: `${matchedTag.name} — Custom GitHub tag`,
          value: matchedTag.name,
          summary: 'Source archive from tag',
          variants: buildSourceVariants(repoSlug, matchedTag.name, false),
        };
      }
    }
  } catch {
    // Fall through to branch lookup
  }

  try {
    const branch = await httpGetJson(
      `https://api.github.com/repos/${repoSlug}/branches/${encodeURIComponent(input)}`,
      8000
    );
    if (branch && branch.name) {
      return {
        label: `${branch.name} — Branch`,
        value: branch.name,
        summary: 'Source archive from branch',
        variants: buildSourceVariants(repoSlug, branch.name, true),
      };
    }
  } catch {
    return null;
  }

  return null;
}
