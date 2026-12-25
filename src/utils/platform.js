const SYSTEM_NAMES = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' };

export const systemName = SYSTEM_NAMES[process.platform] || process.platform;

/**
 * Splits release files into the ones that fit this computer and the rest.
 * Files without an `os` (source code, older releases) always fit.
 */
export function splitByPlatform(variants, platform = process.platform, arch = process.arch) {
  const fits = (v) => !v.os || (v.os === platform && v.arch === arch);
  const mine = variants.filter(fits);
  const others = variants.filter((v) => !fits(v));

  // Nothing built for this computer: show everything instead of only the source.
  return mine.some((v) => v.type === 'binary') ? { mine, others } : { mine: variants, others: [] };
}
