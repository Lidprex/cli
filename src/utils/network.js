import https from 'https';
import http from 'http';
import fs, { createWriteStream } from 'fs';
import path from 'path';
import chalk from 'chalk';
import { PINK, VERSION, p } from '../ui/theme.js';

const MAX_REDIRECTS = 10;
const USER_AGENT = `lidprex-cli/${VERSION}`;

function getTransport(url) {
  return url.startsWith('http://') ? http : https;
}

function resolveRedirectUrl(currentUrl, location) {
  return new URL(location, currentUrl).toString();
}

/**
 * Fetches JSON from a URL with redirect following and timeout support.
 */
export function httpGetJson(url, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const request = (currentUrl, redirectCount = 0) => {
      if (redirectCount > MAX_REDIRECTS) {
        return reject(new Error('Too many redirects'));
      }

      const transport = getTransport(currentUrl);
      const req = transport.get(
        currentUrl,
        {
          timeout: timeoutMs,
          headers: {
            'User-Agent': USER_AGENT,
            Accept: 'application/json',
          },
        },
        (res) => {
          if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
            res.resume();
            return request(resolveRedirectUrl(currentUrl, res.headers.location), redirectCount + 1);
          }

          if (res.statusCode < 200 || res.statusCode >= 300) {
            res.resume();
            return reject(new Error(`HTTP ${res.statusCode}`));
          }

          const chunks = [];
          res.on('data', (chunk) => chunks.push(chunk));
          res.on('end', () => {
            try {
              const body = Buffer.concat(chunks).toString('utf8');
              resolve(JSON.parse(body));
            } catch (err) {
              reject(new Error(`Invalid JSON response: ${err.message}`));
            }
          });
        }
      );

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timed out'));
      });
    };

    request(url);
  });
}

/**
 * Downloads a file to `dest` with up to 10 redirects and a terminal progress bar.
 */
export function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true });

    const followRedirect = (currentUrl, redirectCount = 0) => {
      if (redirectCount > MAX_REDIRECTS) {
        return reject(new Error('Too many redirects'));
      }

      const transport = getTransport(currentUrl);
      const req = transport.get(
        currentUrl,
        { headers: { 'User-Agent': USER_AGENT } },
        (res) => {
          if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
            res.resume();
            return followRedirect(resolveRedirectUrl(currentUrl, res.headers.location), redirectCount + 1);
          }

          if (res.statusCode !== 200) {
            res.resume();
            return reject(new Error(`HTTP ${res.statusCode}`));
          }

          const total = parseInt(res.headers['content-length'] || '0', 10);
          let downloaded = 0;
          const file = createWriteStream(dest);

          res.on('data', (chunk) => {
            downloaded += chunk.length;
            if (total > 0) {
              const pct = Math.min(100, Math.round((downloaded / total) * 100));
              const filled = Math.floor(pct / 5);
              const bar = p(PINK, '█'.repeat(filled)) + chalk.gray('░'.repeat(20 - filled));
              const sizeLabel = downloaded >= 1024 * 1024
                ? `${(downloaded / (1024 * 1024)).toFixed(1)} MB`
                : `${Math.round(downloaded / 1024)} KB`;
              process.stdout.write(`\r  ${bar} ${chalk.white(pct + '%')} ${chalk.gray(sizeLabel)}`);
            } else {
              const sizeLabel = `${Math.round(downloaded / 1024)} KB`;
              process.stdout.write(`\r  ${p(PINK, 'Downloading...')} ${chalk.gray(sizeLabel)}`);
            }
          });

          res.pipe(file);
          file.on('finish', () => {
            file.close(() => {
              console.log();
              resolve();
            });
          });
          file.on('error', (err) => {
            file.close(() => {
              if (fs.existsSync(dest)) fs.unlinkSync(dest);
              reject(err);
            });
          });
        }
      );

      req.on('error', reject);
    };

    followRedirect(url);
  });
}

/**
 * Checks whether a Lidprex service URL responds with status < 500 and measures latency.
 */
export function checkServiceHealth(url, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const fullUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    const transport = getTransport(fullUrl);
    const start = Date.now();

    const req = transport.get(
      fullUrl,
      { timeout: timeoutMs, headers: { 'User-Agent': USER_AGENT } },
      (res) => {
        res.resume();
        resolve({ ok: res.statusCode < 500, ms: Date.now() - start, code: res.statusCode });
      }
    );

    req.on('error', () => resolve({ ok: false, ms: 0, code: 0 }));
    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, ms: 0, code: 408 });
    });
  });
}
