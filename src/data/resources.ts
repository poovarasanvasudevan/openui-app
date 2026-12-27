export type SkillTone =
  | 'purple'
  | 'orange'
  | 'teal'
  | 'blue'
  | 'amber'
  | 'pink'
  | 'green';

export interface SkillItem {
  id: string;
  name: string;
  category: 'Writing' | 'Research' | 'Engineering' | 'Data' | 'Documents';
  whenToUse: string;
  steps: string[];
  source: 'builtin' | 'yours' | 'community';
  author?: string;
  tone: SkillTone;
  enabled: boolean;
  installed: boolean;
  runs: number;
  sparkline: number[];
  updatedAt: string;
}

export const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'deep-research',
    name: 'Deep research',
    category: 'Research',
    whenToUse:
      'Use when comparing mobile apps, gathering pricing across screens, or synthesizing multi-step findings.',
    steps: [
      'Open the target mobile app and capture the initial catalog or search results screen.',
      'Paginate through at least 10 items, recording title, price, rating, and seller metadata.',
      'Cross-check outliers and normalize currencies before writing the summary.',
      'Export structured findings to a workspace artifact and cite each screen captured.',
    ],
    source: 'builtin',
    tone: 'purple',
    enabled: true,
    installed: true,
    runs: 42,
    sparkline: [2, 5, 4, 7, 6, 9, 9],
    updatedAt: '2 days ago',
  },
  {
    id: 'competitor-watch',
    name: 'Competitor watch',
    category: 'Research',
    whenToUse:
      'Use when tracking daily price changes, promotions, or UI updates across competitor mobile apps.',
    steps: [
      'Launch each tracked app and navigate to the featured promotions and pricing screens.',
      'Compare current prices against the previous run stored in Artifacts.',
      'Highlight drops over 5% or new banner copy and post a digest to Slack.',
    ],
    source: 'yours',
    tone: 'orange',
    enabled: true,
    installed: true,
    runs: 28,
    sparkline: [1, 3, 4, 3, 6, 5, 6],
    updatedAt: 'Yesterday',
  },
  {
    id: 'code-review',
    name: 'Code review',
    category: 'Engineering',
    whenToUse:
      'Use when auditing QA test traces, crash logs, or network payloads captured during a mobile run.',
    steps: [
      'Inspect failed UI assertions and attach the exact step screenshot.',
      'Check HTTP 4xx/5xx responses and console warnings from the run window.',
      'Draft a concise reproduction checklist with expected vs. actual behavior.',
    ],
    source: 'builtin',
    tone: 'blue',
    enabled: true,
    installed: true,
    runs: 19,
    sparkline: [1, 2, 1, 4, 3, 4, 4],
    updatedAt: '4 days ago',
  },
  {
    id: 'spreadsheet-analysis',
    name: 'Spreadsheet analysis',
    category: 'Data',
    whenToUse:
      'Use when cleaning scraped tables, deduplicating rows, or generating CSV/Sheets summaries.',
    steps: [
      'Validate column types (currency, percentages, timestamps) across all scraped rows.',
      'Deduplicate records by product ID or normalized title.',
      'Compute min, median, and max values per category and save as a clean sheet.',
    ],
    source: 'builtin',
    tone: 'teal',
    enabled: true,
    installed: true,
    runs: 34,
    sparkline: [3, 4, 5, 4, 6, 6, 6],
    updatedAt: '3 days ago',
  },
  {
    id: 'invoice-extraction',
    name: 'Invoice extraction',
    category: 'Data',
    whenToUse:
      'Use when pulling receipts, order totals, and line items from delivery or finance apps.',
    steps: [
      'Open Order History and filter by the requested date window.',
      'Extract vendor, order ID, subtotal, tax, and total for each receipt.',
      'Append verified rows to the workspace expense artifact.',
    ],
    source: 'yours',
    tone: 'green',
    enabled: false,
    installed: true,
    runs: 11,
    sparkline: [0, 1, 2, 1, 2, 3, 2],
    updatedAt: '1 week ago',
  },
  // Discover catalog
  {
    id: 'brand-voice',
    name: 'Brand voice',
    category: 'Writing',
    whenToUse:
      'Keep replies, customer support drafts, and release notes aligned with your tone guide.',
    steps: [
      'Load workspace terminology and banned-phrase guidelines.',
      'Rewrite rough bullet points into crisp, direct sentences.',
      'Verify formatting matches the destination channel (Slack, email, or docs).',
    ],
    source: 'community',
    author: 'lusor',
    tone: 'pink',
    enabled: true,
    installed: false,
    runs: 1420,
    sparkline: [12, 16, 18, 22, 20, 26, 28],
    updatedAt: '5 days ago',
  },
  {
    id: 'weekly-report',
    name: 'Weekly report',
    category: 'Writing',
    whenToUse:
      'Compile completed routines, QA pass rates, and key metrics into a Monday morning digest.',
    steps: [
      'Aggregate all routine runs from the past 7 days.',
      'Group outcomes by success, retry, and blocked (e.g. 2FA required).',
      'Draft a 5-bullet executive summary and send via Gmail or Slack.',
    ],
    source: 'community',
    author: 'lusor',
    tone: 'amber',
    enabled: true,
    installed: false,
    runs: 980,
    sparkline: [8, 11, 14, 15, 19, 18, 21],
    updatedAt: '1 week ago',
  },
  {
    id: 'release-notes',
    name: 'Release notes',
    category: 'Engineering',
    whenToUse:
      'Compare two app versions screen-by-screen and draft user-facing changelog highlights.',
    steps: [
      'Walk core navigation tabs in the latest build.',
      'Diff visible labels, new settings, and layout changes against baseline.',
      'Output grouped markdown notes under New, Improved, and Fixed.',
    ],
    source: 'community',
    author: 'maya',
    tone: 'blue',
    enabled: true,
    installed: false,
    runs: 640,
    sparkline: [4, 7, 9, 8, 12, 14, 15],
    updatedAt: '6 days ago',
  },
  {
    id: 'chart-maker',
    name: 'Chart maker',
    category: 'Data',
    whenToUse:
      'Turn extracted CSV artifacts into clean trend charts and summary tables.',
    steps: [
      'Read the target artifact and infer date and numeric series.',
      'Generate a comparison summary highlighting peaks and anomalies.',
      'Attach the rendered chart image alongside the raw dataset.',
    ],
    source: 'community',
    author: 'devon',
    tone: 'teal',
    enabled: true,
    installed: false,
    runs: 810,
    sparkline: [6, 9, 10, 12, 14, 16, 18],
    updatedAt: '3 days ago',
  },
  {
    id: 'pdf-forms',
    name: 'PDF forms',
    category: 'Documents',
    whenToUse:
      'Extract fields from mobile PDF attachments or fill recurring compliance forms.',
    steps: [
      'Locate and open the downloaded PDF document on the device.',
      'Parse structured key-value pairs and flag missing required fields.',
      'Save the extracted JSON payload to Artifacts.',
    ],
    source: 'community',
    author: 'lusor',
    tone: 'purple',
    enabled: true,
    installed: false,
    runs: 520,
    sparkline: [5, 6, 8, 9, 10, 11, 13],
    updatedAt: '2 weeks ago',
  },
  {
    id: 'translate-localize',
    name: 'Translate & localize',
    category: 'Writing',
    whenToUse:
      'Audit localized strings across iOS/Android screens and spot clipped labels.',
    steps: [
      'Switch device locale and walk onboarding and checkout screens.',
      'Capture untranslated keys, truncation, or RTL alignment bugs.',
      'Compile a localization QA report with screen references.',
    ],
    source: 'community',
    author: 'sora',
    tone: 'orange',
    enabled: true,
    installed: false,
    runs: 410,
    sparkline: [3, 5, 6, 7, 8, 9, 11],
    updatedAt: '1 week ago',
  },
  {
    id: 'slide-deck',
    name: 'Slide deck',
    category: 'Documents',
    whenToUse:
      'Convert mobile app teardown findings into a structured presentation outline.',
    steps: [
      'Group captured screenshots by user journey stage.',
      'Write a concise takeaway headline for each slide.',
      'Export slide outline to Google Slides or Markdown.',
    ],
    source: 'community',
    author: 'lusor',
    tone: 'pink',
    enabled: true,
    installed: false,
    runs: 375,
    sparkline: [2, 4, 5, 6, 7, 8, 9],
    updatedAt: '9 days ago',
  },
  {
    id: 'interview-synthesis',
    name: 'Interview synthesis',
    category: 'Research',
    whenToUse:
      'Cluster user feedback notes and app store reviews into prioritized themes.',
    steps: [
      'Collect the latest 50 reviews or feedback entries.',
      'Tag sentiment, feature requests, and recurring friction points.',
      'Rank top 5 themes with verbatim quotes.',
    ],
    source: 'community',
    author: 'alex',
    tone: 'green',
    enabled: true,
    installed: false,
    runs: 290,
    sparkline: [2, 3, 4, 5, 6, 7, 8],
    updatedAt: '12 days ago',
  },
];

export interface DeviceItem {
  id: string;
  name: string;
  platform: 'iOS' | 'Android';
  osVersion: string;
  kind: 'Cloud' | 'Local';
  status: 'Ready' | 'Running' | 'Offline';
  agentName: string | null;
  internet: string;
  wifiPaired: boolean;
  installedApps: string[];
  runsToday: number;
}

export const INITIAL_DEVICES: DeviceItem[] = [
  {
    id: 'dev-iphone-16',
    name: 'Cloud iPhone 16 Pro',
    platform: 'iOS',
    osVersion: 'iOS 26.1',
    kind: 'Cloud',
    status: 'Ready',
    agentName: 'Price Monitor',
    internet: "The phone's own connection",
    wifiPaired: true,
    installedApps: ['Amazon', 'Maps', 'Slack', 'Notes', 'Calendar'],
    runsToday: 6,
  },
  {
    id: 'dev-pixel-9',
    name: 'Cloud Pixel 9',
    platform: 'Android',
    osVersion: 'Android 16',
    kind: 'Cloud',
    status: 'Running',
    agentName: 'QA Checkout Flow',
    internet: 'US Residential · New York',
    wifiPaired: false,
    installedApps: ['Chrome', 'Play Store', 'Slack', 'Gmail'],
    runsToday: 14,
  },
  {
    id: 'dev-local-15',
    name: 'Poovarasan’s iPhone',
    platform: 'iOS',
    osVersion: 'iOS 26.0',
    kind: 'Local',
    status: 'Offline',
    agentName: null,
    internet: "The phone's own connection",
    wifiPaired: true,
    installedApps: ['WhatsApp', 'Maps', 'Settings'],
    runsToday: 0,
  },
];

export interface ProxyItem {
  id: string;
  nickname: string;
  type: 'Residential' | 'SOCKS5' | 'Mobile 5G';
  status: 'Active' | 'Paused';
  endpoint: string;
  region: string;
  state: string;
  city: string;
  ipv4: string;
  asn: string;
  phones: string[];
  smartGps: boolean;
}

export const INITIAL_PROXIES: ProxyItem[] = [
  {
    id: 'px-us-ny',
    nickname: 'US Residential · New York',
    type: 'Residential',
    status: 'Active',
    endpoint: 'socks5://us-ny.proxy.lusor.ai:1080',
    region: 'United States',
    state: 'New York',
    city: 'New York',
    ipv4: '198.51.100.42',
    asn: 'AS7922 Comcast',
    phones: ['Cloud Pixel 9'],
    smartGps: true,
  },
  {
    id: 'px-in-blr',
    nickname: 'India Mobile · Bengaluru',
    type: 'Mobile 5G',
    status: 'Active',
    endpoint: 'socks5://in-blr.proxy.lusor.ai:1080',
    region: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    ipv4: '203.0.113.88',
    asn: 'AS24560 Airtel',
    phones: [],
    smartGps: true,
  },
];

export interface MobileAppItem {
  id: string;
  name: string;
  bundleId: string;
  category: 'Commerce' | 'Productivity' | 'Social' | 'Utilities';
  version: string;
  installed: boolean;
  devices: string[];
  color: string;
}

export const INITIAL_APPS: MobileAppItem[] = [
  {
    id: 'app-amazon',
    name: 'Amazon Shopping',
    bundleId: 'com.amazon.Amazon',
    category: 'Commerce',
    version: '28.14.0',
    installed: true,
    devices: ['Cloud iPhone 16 Pro'],
    color: '#FF9900',
  },
  {
    id: 'app-slack',
    name: 'Slack',
    bundleId: 'com.tinyspeck.chatlyio',
    category: 'Productivity',
    version: '26.08.10',
    installed: true,
    devices: ['Cloud iPhone 16 Pro', 'Cloud Pixel 9'],
    color: '#4A154B',
  },
  {
    id: 'app-maps',
    name: 'Google Maps',
    bundleId: 'com.google.Maps',
    category: 'Utilities',
    version: '7.12.2',
    installed: true,
    devices: ['Cloud iPhone 16 Pro', 'Poovarasan’s iPhone'],
    color: '#34A853',
  },
  {
    id: 'app-instagram',
    name: 'Instagram',
    bundleId: 'com.burbn.instagram',
    category: 'Social',
    version: '362.0',
    installed: false,
    devices: [],
    color: '#E1306C',
  },
  {
    id: 'app-uber',
    name: 'Uber',
    bundleId: 'com.ubercab.UberClient',
    category: 'Utilities',
    version: '4.542.10',
    installed: false,
    devices: [],
    color: '#141312',
  },
  {
    id: 'app-notion',
    name: 'Notion',
    bundleId: 'notion.id',
    category: 'Productivity',
    version: '2.44.0',
    installed: false,
    devices: [],
    color: '#1F1F1F',
  },
];

export interface InboxMessage {
  id: string;
  sender: string;
  channel: 'SMS' | 'Email';
  code?: string;
  subject: string;
  body: string;
  receivedAt: string;
  sharedWithAgent: boolean;
}

export const INITIAL_INBOX: InboxMessage[] = [
  {
    id: 'msg-1',
    sender: 'Slack',
    channel: 'SMS',
    code: '482910',
    subject: 'Your Slack verification code is 482-910',
    body: 'Use verification code 482910 to finish signing in on Cloud iPhone 16 Pro. Expires in 10 minutes.',
    receivedAt: '4m ago',
    sharedWithAgent: true,
  },
  {
    id: 'msg-2',
    sender: 'Amazon',
    channel: 'SMS',
    code: '917304',
    subject: 'Amazon OTP: 917304',
    body: '917304 is your Amazon one-time password. Do not share this code with anyone.',
    receivedAt: '2h ago',
    sharedWithAgent: false,
  },
  {
    id: 'msg-3',
    sender: 'Linear',
    channel: 'Email',
    subject: 'Sign in link for Lusor workspace',
    body: 'Click the magic link to verify your sign-in session from Cloud Pixel 9.',
    receivedAt: 'Yesterday',
    sharedWithAgent: true,
  },
];

export interface SecretItem {
  id: string;
  name: string;
  appScope: string;
  updatedAt: string;
  phones: string[];
  fields: { key: string; value: string; masked: boolean }[];
}

export const INITIAL_SECRETS: SecretItem[] = [
  {
    id: 'sec-1',
    name: 'Amazon QA Account',
    appScope: 'Amazon Shopping',
    updatedAt: '2 days ago',
    phones: ['Cloud iPhone 16 Pro'],
    fields: [
      { key: 'Email', value: 'qa-bot@lusor.ai', masked: false },
      { key: 'Password', value: '••••••••••••••', masked: true },
      { key: 'TOTP Secret', value: 'JBSW••••••••3PXP', masked: true },
    ],
  },
  {
    id: 'sec-2',
    name: 'Slack Test Workspace',
    appScope: 'Slack',
    updatedAt: '1 week ago',
    phones: ['Cloud iPhone 16 Pro', 'Cloud Pixel 9'],
    fields: [
      { key: 'Email', value: 'agent@lusor.ai', masked: false },
      { key: 'Password', value: '••••••••••••', masked: true },
    ],
  },
];

export interface ArtifactItem {
  id: string;
  name: string;
  kind: 'CSV' | 'JSON' | 'IMG';
  size: string;
  rows?: number;
  createdAt: string;
  agent: string;
  preview: string[][];
}

export const INITIAL_ARTIFACTS: ArtifactItem[] = [
  {
    id: 'art-1',
    name: 'nearby-coffee-shops.csv',
    kind: 'CSV',
    size: '4.2 KB',
    rows: 10,
    createdAt: 'Today, 14:22',
    agent: 'Scrape app data',
    preview: [
      ['Name', 'Rating', 'Hours', 'Distance'],
      ['Blue Bottle Coffee', '4.7', '7:00 AM – 6:00 PM', '0.3 mi'],
      ['Sightglass Coffee', '4.6', '7:30 AM – 5:00 PM', '0.5 mi'],
      ['Ritual Coffee Roasters', '4.8', '6:30 AM – 6:00 PM', '0.8 mi'],
    ],
  },
  {
    id: 'art-2',
    name: 'wishlist-price-drops.json',
    kind: 'JSON',
    size: '2.8 KB',
    rows: 6,
    createdAt: 'Yesterday',
    agent: 'Monitor prices',
    preview: [
      ['Item', 'Previous', 'Current', 'Change'],
      ['Sony WH-1000XM5', '$398', '$328', '-17.6%'],
      ['Keychron Q1 Pro', '$199', '$179', '-10.1%'],
    ],
  },
  {
    id: 'art-3',
    name: 'checkout-filter-bug.png',
    kind: 'IMG',
    size: '184 KB',
    createdAt: '2 days ago',
    agent: 'Run a QA flow',
    preview: [
      ['Step', 'Screen', 'Result'],
      ['1', 'Search results', 'Passed'],
      ['2', 'Filter by price', 'Failed (button clipped)'],
    ],
  },
];
