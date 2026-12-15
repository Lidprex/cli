import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const SUPPORTED_EXTENSIONS = ['.zip', '.tar.gz', '.tgz'];

/**
 * Extracts a `.zip`, `.tar.gz`, or `.tgz` archive into `destDir`.
 * Uses `tar` (bsdtar/GNU tar) first, then PowerShell `Expand-Archive`, then .NET `ZipFile`.
 */
export function unzip(zipPath, destDir) {
  return new Promise((resolve, reject) => {
    const lower = zipPath.toLowerCase();
    if (!SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
      reject(new Error('Unsupported archive type'));
      return;
    }

    try {
      execSync(`tar -xf "${zipPath}" -C "${destDir}"`, { stdio: 'ignore' });
      resolve();
      return;
    } catch {
      const safeZip = zipPath.replace(/'/g, "''");
      const safeDest = destDir.replace(/'/g, "''");

      try {
        execSync(
          `powershell -NoProfile -Command "$ErrorActionPreference='Stop'; Expand-Archive -Path '${safeZip}' -DestinationPath '${safeDest}' -Force"`,
          { stdio: 'ignore' }
        );
        resolve();
        return;
      } catch {
        try {
          execSync(
            `powershell -NoProfile -Command "$ErrorActionPreference='Stop'; if (Test-Path '${safeZip}') { Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${safeZip}', '${safeDest}'); }"`,
            { stdio: 'ignore' }
          );
          resolve();
        } catch (err) {
          reject(err);
        }
      }
    }
  });
}

/**
 * Locates the extracted project directory inside `baseDir`, handling mismatched GitHub archive names.
 */
export function resolveExtractedDirectory(baseDir, expectedName) {
  const candidates = [];
  if (expectedName) {
    candidates.push(path.join(baseDir, expectedName));
  }

  const entries = fs.existsSync(baseDir)
    ? fs.readdirSync(baseDir, { withFileTypes: true })
    : [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const fullPath = path.join(baseDir, entry.name);
    candidates.push(fullPath);

    if (expectedName) {
      const normalized = entry.name.toLowerCase();
      const expected = expectedName.toLowerCase();
      if (normalized === expected || normalized.includes(expected) || expected.includes(normalized)) {
        return fullPath;
      }
    }
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  return null;
}
