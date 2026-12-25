import chalk from 'chalk';
import { PURPLE, PINK, FUCHSIA, GREEN, YELLOW, INDIGO, ORANGE, CYAN, p, bold } from '../ui/theme.js';

function sourceVariants(repoSlug, ref, isBranch = false) {
  const repoName = repoSlug.split('/')[1];
  const refPath = isBranch ? `heads/${ref}` : `tags/${ref}`;
  const cleanRef = ref.replace(/^v(?=\d)/, '');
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

const LIDPUSH_RELEASE = 'https://github.com/Lidprex/Lidpush/releases/download/2.2.0/';

// [os, arch, file name, label]. The first file of each system is the recommended one.
const LIDPUSH_FILES = [
  ['win32', 'x64', 'LidPush_2.2.0_x64-setup.exe', 'Windows Setup (.exe)'],
  ['win32', 'x64', 'LidPush_2.2.0_x64_en-US.msi', 'Windows Installer (.msi)'],
  ['win32', 'arm64', 'LidPush_2.2.0_arm64-setup.exe', 'Windows ARM Setup (.exe)'],
  ['win32', 'arm64', 'LidPush_2.2.0_arm64_en-US.msi', 'Windows ARM Installer (.msi)'],
  ['win32', 'ia32', 'LidPush_2.2.0_x86-setup.exe', 'Windows 32-bit Setup (.exe)'],
  ['win32', 'ia32', 'LidPush_2.2.0_x86_en-US.msi', 'Windows 32-bit Installer (.msi)'],
  ['darwin', 'arm64', 'LidPush_2.2.0_aarch64.dmg', 'macOS Apple Silicon (.dmg)'],
  ['darwin', 'x64', 'LidPush_2.2.0_x64.dmg', 'macOS Intel (.dmg)'],
  ['linux', 'x64', 'LidPush_2.2.0_amd64.AppImage', 'Linux AppImage'],
  ['linux', 'x64', 'LidPush_2.2.0_amd64.deb', 'Ubuntu / Debian (.deb)'],
  ['linux', 'x64', 'LidPush-2.2.0-1.x86_64.rpm', 'Fedora / openSUSE (.rpm)'],
  ['linux', 'arm64', 'LidPush_2.2.0_aarch64.AppImage', 'Linux ARM AppImage'],
  ['linux', 'arm64', 'LidPush_2.2.0_arm64.deb', 'Ubuntu / Debian ARM (.deb)'],
  ['linux', 'arm64', 'LidPush-2.2.0-1.aarch64.rpm', 'Fedora / openSUSE ARM (.rpm)'],
].map(([os, arch, filename, label]) => ({
  os,
  arch,
  filename,
  label,
  type: 'binary',
  url: LIDPUSH_RELEASE + filename,
}));

export const PROJECTS = [
  {
    name: `${bold(CYAN, 'LidPush')}       ${chalk.gray('Smart GitHub sync tool')}`,
    value: 'lidpush',
    repoSlug: 'Lidprex/Lidpush',
    repo: 'https://github.com/Lidprex/Lidpush',
    docs: 'https://github.com/Lidprex/Lidpush#readme',
    website: 'https://lidpush.onrender.com',
    apiProductId: '1129ee11-f34b-4ca9-990d-f100c2ec4aa4',
    apiProductSlug: 'lidpush',
    tech: 'Tauri + Rust + React',
    status: p(GREEN, '● Live'),
    versions: [
      {
        label: 'v2.2.0 — All platforms, faster repository list',
        value: '2.2.0',
        summary: 'Windows, macOS and Linux builds, full repository list, reliable account switching',
        variants: [...LIDPUSH_FILES, ...sourceVariants('Lidprex/Lidpush', '2.2.0')],
      },
      {
        label: 'v2.1.0 — Smart Discovery, SHA-256 & Security',
        value: '2.1.0',
        summary: 'Explorer context menu, smart repo detection, SHA-256 push, hardened security',
        variants: [
          {
            label: 'Windows Setup (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.1.0/LidPush_2.1.0_x64-setup.exe',
            filename: 'LidPush_2.1.0_x64-setup.exe',
          },
          {
            label: 'Windows Setup Archive (.zip)',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.1.0/LidPush_2.1.0_x64-setup.zip',
            filename: 'LidPush_2.1.0_x64-setup.zip',
          },
          {
            label: 'Windows Installer (.msi)  — English package',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.1.0/LidPush_2.1.0_x64_en-US.msi',
            filename: 'LidPush_2.1.0_x64_en-US.msi',
          },
          {
            label: 'Windows MSI Archive (.zip)',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.1.0/LidPush_2.1.0_x64_en-US.zip',
            filename: 'LidPush_2.1.0_x64_en-US.zip',
          },
          ...sourceVariants('Lidprex/Lidpush', '2.1.0'),
        ],
      },
      {
        label: 'v2.0.1 — Reliability & Org Discovery',
        value: '2.0.1',
        summary: 'GitHub Search API, full org discovery, OAuth callback fix',
        variants: [
          {
            label: 'Windows Setup (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.1/LidPush_2.0.1_x64-setup.exe',
            filename: 'LidPush_2.0.1_x64-setup.exe',
          },
          {
            label: 'Windows Setup Archive (.zip)',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.1/LidPush_2.0.1_x64-setup.zip',
            filename: 'LidPush_2.0.1_x64-setup.zip',
          },
          {
            label: 'Windows Installer (.msi)  — English package',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.1/LidPush_2.0.1_x64_en-US.msi',
            filename: 'LidPush_2.0.1_x64_en-US.msi',
          },
          {
            label: 'Windows MSI Archive (.zip)',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.1/LidPush_2.0.1_x64_en-US.zip',
            filename: 'LidPush_2.0.1_x64_en-US.zip',
          },
          ...sourceVariants('Lidprex/Lidpush', '2.0.1'),
        ],
      },
      {
        label: 'v2.0.0 — Rebuilt push engine',
        value: '2.0.0',
        summary: 'Direct git2 push engine, Update/Replace modes, secret scanning',
        variants: [
          {
            label: 'Windows Setup (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.0/LidPush_2.0.0_x64-setup.exe',
            filename: 'LidPush_2.0.0_x64-setup.exe',
          },
          {
            label: 'Windows Installer (.msi)  — English package',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/2.0.0/LidPush_2.0.0_x64_en-US.msi',
            filename: 'LidPush_2.0.0_x64_en-US.msi',
          },
          ...sourceVariants('Lidprex/Lidpush', '2.0.0'),
        ],
      },
      {
        label: 'v1.1.0 — Original release',
        value: '1.1.0',
        summary: 'Initial public Windows desktop release',
        variants: [
          {
            label: 'Windows Setup (.exe)  — Standard installer',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/1.1.0/LidPush_1.1.0_x64-setup.exe',
            filename: 'LidPush_1.1.0_x64-setup.exe',
          },
          {
            label: 'Windows Installer (.msi)  — English package',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidpush/releases/download/1.1.0/LidPush_1.1.0_x64_en-US.msi',
            filename: 'LidPush_1.1.0_x64_en-US.msi',
          },
          ...sourceVariants('Lidprex/Lidpush', '1.1.0'),
        ],
      },
    ],
  },
  {
    name: `${bold(FUCHSIA, 'LidBridge')}     ${chalk.gray('Clean & push to GitHub')}`,
    value: 'lidbridge',
    repoSlug: 'Lidprex/Lidbridge',
    repo: 'https://github.com/Lidprex/Lidbridge',
    docs: 'https://github.com/Lidprex/Lidbridge#readme',
    website: 'https://lidbridge.onrender.com',
    apiProductId: '0baee1b0-e63f-4bc5-b9be-7ae84b63ca66',
    apiProductSlug: 'lidbridge',
    tech: 'TypeScript + Tauri',
    status: p(GREEN, '● Live'),
    versions: [
      {
        label: 'v2.0.0 — Complete rewrite',
        value: 'LidBridge-v2.0.0',
        summary: 'GitHub Contents API push, 28+ secret patterns, 6 languages',
        variants: [
          {
            label: 'Windows Installer (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidbridge/releases/download/LidBridge-v2.0.0/LidBridge_2.0.0_x64-setup.exe',
            filename: 'LidBridge_2.0.0_x64-setup.exe',
          },
          {
            label: 'Windows Installer (.msi)  — Enterprise install',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidbridge/releases/download/LidBridge-v2.0.0/LidBridge_2.0.0_x64_en-US.msi',
            filename: 'LidBridge_2.0.0_x64_en-US.msi',
          },
          ...sourceVariants('Lidprex/Lidbridge', 'LidBridge-v2.0.0'),
        ],
      },
      {
        label: 'v1.0.0 — Original release',
        value: 'LidBridge-v1.0.0',
        summary: 'Original clean-and-push release with portable .exe',
        variants: [
          {
            label: 'Windows Portable (.exe)  — No install required',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidbridge/releases/download/LidBridge-v1.0.0/lidbridge.exe',
            filename: 'lidbridge.exe',
          },
          {
            label: 'Windows Installer (.exe)  — Standard installer',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidbridge/releases/download/LidBridge-v1.0.0/LidBridge_1.0.0_x64-setup.exe',
            filename: 'LidBridge_1.0.0_x64-setup.exe',
          },
          {
            label: 'Windows Installer (.msi)  — Enterprise install',
            type: 'binary',
            url: 'https://github.com/Lidprex/Lidbridge/releases/download/LidBridge-v1.0.0/LidBridge_1.0.0_x64_en-US.msi',
            filename: 'LidBridge_1.0.0_x64_en-US.msi',
          },
          ...sourceVariants('Lidprex/Lidbridge', 'LidBridge-v1.0.0'),
        ],
      },
    ],
  },
  {
    name: `${bold('#a855f7', 'RepoPrep')}      ${chalk.gray('Clean repos, faster handoffs')}`,
    value: 'repoprep',
    repoSlug: 'Lidprex/RepoPrep',
    repo: 'https://github.com/Lidprex/RepoPrep',
    docs: 'https://github.com/Lidprex/RepoPrep#readme',
    website: 'https://repoprep.onrender.com',
    apiProductId: 'ecb978cf-6364-4c13-89b7-f341c4992f60',
    apiProductSlug: 'repoprep',
    tech: 'Electron + React + Python',
    status: p(INDIGO, '○ Internal'),
    versions: [
      {
        label: 'v2.2.1 — Complete Rebuild',
        value: 'V2.2.1',
        summary: '71.7 MB signed NSIS installer, Electron + React UI, 224 language profiles',
        variants: [
          {
            label: 'Windows Installer (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/RepoPrep/releases/download/V2.2.1/RepoPrep.Setup.2.2.1.exe',
            filename: 'RepoPrep.Setup.2.2.1.exe',
          },
          ...sourceVariants('Lidprex/RepoPrep', 'V2.2.1'),
        ],
      },
      {
        label: 'v2.2.0 — Ultra-Lightweight Update',
        value: 'V2.2.0',
        summary: '11.1 MB standalone .exe, AI Flatten mode, 4 languages',
        variants: [
          {
            label: 'Windows Executable (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/RepoPrep/releases/download/V2.2.0/RepoPrep.exe',
            filename: 'RepoPrep.exe',
          },
          ...sourceVariants('Lidprex/RepoPrep', 'V2.2.0'),
        ],
      },
      {
        label: 'v1.1.0 — Initial Stable Release',
        value: 'V1.1.0',
        summary: '45.5 MB portable tool, Python-free runtime',
        variants: [
          {
            label: 'Windows Executable (.exe)  — Ready to run',
            type: 'binary',
            url: 'https://github.com/Lidprex/RepoPrep/releases/download/V1.1.0/RepoPrep.exe',
            filename: 'RepoPrep.exe',
          },
          ...sourceVariants('Lidprex/RepoPrep', 'V1.1.0'),
        ],
      },
    ],
  },
  {
    name: `${bold('#8b5cf6', 'Oathkeeper')}    ${chalk.gray('Self-applied accountability')}`,
    value: 'oathkeeper',
    repoSlug: 'Lidprex/Oathkeeper',
    repo: 'https://github.com/Lidprex/Oathkeeper',
    docs: 'https://github.com/Lidprex/Oathkeeper#readme',
    website: 'https://oathkeeper.onrender.com',
    apiProductId: '2c32ca55-f22d-411e-8b73-5b27ec4013b1',
    apiProductSlug: 'oathkeeper',
    tech: 'C++ + C# + Windows',
    status: p(YELLOW, '◐ Beta'),
    versions: [
      {
        label: 'v1.0.0-beta — Windows focus guard',
        value: 'v1.0.0-beta',
        summary: 'Website/app/keyword blocker, 6 punishments, time-locked pledges',
        variants: [
          {
            label: 'Windows Setup (.exe)  — Recommended',
            type: 'binary',
            url: 'https://github.com/Lidprex/Oathkeeper/releases/download/v1.0.0-beta/Oathkeeper_Setup_v1.0.0-beta.exe',
            filename: 'Oathkeeper_Setup_v1.0.0-beta.exe',
          },
          {
            label: 'Windows Installer (.msi)  — Standard install',
            type: 'binary',
            url: 'https://github.com/Lidprex/Oathkeeper/releases/download/v1.0.0-beta/Oathkeeper_v1.0.0-beta.msi',
            filename: 'Oathkeeper_v1.0.0-beta.msi',
          },
          ...sourceVariants('Lidprex/Oathkeeper', 'v1.0.0-beta'),
        ],
      },
    ],
  },
  {
    name: `${bold(PINK, 'Idea2Project')}  ${chalk.gray('AI project blueprints')}`,
    value: 'idea2project',
    repoSlug: 'Lidprex/Idea2Project',
    repo: 'https://github.com/Lidprex/Idea2Project',
    docs: 'https://github.com/Lidprex/Idea2Project#readme',
    website: 'https://idea2project.onrender.com',
    apiProductSlug: 'idea2project',
    tech: 'Node.js + React + PostgreSQL',
    status: p(GREEN, '● Live'),
    versions: [
      {
        label: 'main — Latest source',
        value: 'main',
        summary: 'Latest development branch',
        variants: sourceVariants('Lidprex/Idea2Project', 'main', true),
      },
      {
        label: 'v0.1.0-Demo — Tagged demo',
        value: 'v0.1.0-Demo',
        summary: 'Initial demo release',
        variants: sourceVariants('Lidprex/Idea2Project', 'v0.1.0-Demo'),
      },
    ],
  },
  {
    name: `${bold(PURPLE, 'LeakShield')}    ${chalk.gray('Local-first secret scanner')}`,
    value: 'leakshield',
    repoSlug: 'Lidprex/LeakShield',
    repo: 'https://github.com/Lidprex/LeakShield',
    docs: 'https://github.com/Lidprex/LeakShield#readme',
    website: 'https://leakshield.onrender.com',
    apiProductSlug: 'leakshield',
    tech: 'TypeScript',
    status: p(YELLOW, '◐ Beta'),
    versions: [
      {
        label: 'main — Latest source',
        value: 'main',
        summary: 'AI-powered offline security scanner',
        variants: sourceVariants('Lidprex/LeakShield', 'main', true),
      },
    ],
  },
  {
    name: `${bold(ORANGE, 'MGS-GenX')}      ${p(ORANGE, '✦ Coming Soon')}`,
    value: 'mgs-genx',
    apiProductSlug: 'mgs-genx',
    tech: 'Closed Source',
    status: p(ORANGE, '✦ Coming Soon'),
    comingSoon: true,
    info: {
      description: "MGS-GenX is Lidprex's upcoming streaming platform — a next-generation experience built for creators and audiences.",
      features: [
        'Stream movies, series, and anime in one place',
        'Smart recommendations powered by AI',
        'Multi-profile support with parental controls',
        'Offline download support',
        'Discord integration & community features',
        'Available on Web, Desktop, and Mobile',
      ],
      release: 'Expected later in 2026',
      access: 'Closed source — early access program coming soon',
      site: 'https://lidprex.onrender.com/companies/mgs-genx',
    },
  },
];

export const SERVICES = [
  { name: 'Lidprex Main',  url: 'lidprex.onrender.com' },
  { name: 'Lidprex API',   url: 'lidprexbackend.onrender.com', checkPath: '/changelog-entries' },
  { name: 'LidPush',       url: 'lidpush.onrender.com' },
  { name: 'LidBridge',     url: 'lidbridge.onrender.com' },
  { name: 'RepoPrep',      url: 'repoprep.onrender.com' },
  { name: 'Idea2Project',  url: 'idea2project.onrender.com' },
  { name: 'LeakShield',    url: 'leakshield.onrender.com' },
  { name: 'Oathkeeper',    url: 'oathkeeper.onrender.com' },
  { name: 'Lidprex Labs',  url: 'lidprex-labs.onrender.com' },
];

export const CHANGELOG_TARGETS = [
  {
    key: 'all',
    label: 'All Updates',
    description: 'Every Lidprex product & platform release',
    apiProductId: null,
    apiProductSlug: null,
    repoSlug: null,
    docsUrl: 'https://lidprex.onrender.com/changelog',
  },
  {
    key: 'lidprex-cli',
    label: 'Lidprex CLI',
    description: 'This CLI tool (@lidprex/cli)',
    apiProductId: 'b0ca913c-0a1a-45be-802c-1a4f859d88b5',
    apiProductSlug: 'lidprex-cli',
    repoSlug: 'Lidprex/cli',
    docsUrl: 'https://github.com/Lidprex/cli#readme',
  },
  {
    key: 'lidpush',
    label: 'LidPush',
    description: 'Smart GitHub sync desktop app',
    apiProductId: '1129ee11-f34b-4ca9-990d-f100c2ec4aa4',
    apiProductSlug: 'lidpush',
    repoSlug: 'Lidprex/Lidpush',
    docsUrl: 'https://github.com/Lidprex/Lidpush#readme',
  },
  {
    key: 'lidbridge',
    label: 'LidBridge',
    description: 'Clean & push to GitHub',
    apiProductId: '0baee1b0-e63f-4bc5-b9be-7ae84b63ca66',
    apiProductSlug: 'lidbridge',
    repoSlug: 'Lidprex/Lidbridge',
    docsUrl: 'https://github.com/Lidprex/Lidbridge#readme',
  },
  {
    key: 'repoprep',
    label: 'RepoPrep',
    description: 'Clean repos & AI context flatten',
    apiProductId: 'ecb978cf-6364-4c13-89b7-f341c4992f60',
    apiProductSlug: 'repoprep',
    repoSlug: 'Lidprex/RepoPrep',
    docsUrl: 'https://github.com/Lidprex/RepoPrep#readme',
  },
  {
    key: 'oathkeeper',
    label: 'Oathkeeper',
    description: 'Windows focus & accountability guard',
    apiProductId: '2c32ca55-f22d-411e-8b73-5b27ec4013b1',
    apiProductSlug: 'oathkeeper',
    repoSlug: 'Lidprex/Oathkeeper',
    docsUrl: 'https://github.com/Lidprex/Oathkeeper#readme',
  },
  {
    key: 'lidprex',
    label: 'Lidprex Platform',
    description: 'Lidprex web platform & ecosystem',
    apiProductId: '147c00de-f615-47a9-853e-53b6dae6d079',
    apiProductSlug: 'lidprex',
    repoSlug: null,
    docsUrl: 'https://lidprex.onrender.com/changelog',
  },
  {
    key: 'idea2project',
    label: 'Idea2Project',
    description: 'AI project blueprints',
    apiProductId: null,
    apiProductSlug: 'idea2project',
    repoSlug: 'Lidprex/Idea2Project',
    docsUrl: 'https://github.com/Lidprex/Idea2Project#readme',
  },
  {
    key: 'leakshield',
    label: 'LeakShield',
    description: 'Offline secret scanner',
    apiProductId: null,
    apiProductSlug: 'leakshield',
    repoSlug: 'Lidprex/LeakShield',
    docsUrl: 'https://github.com/Lidprex/LeakShield#readme',
  },
];
