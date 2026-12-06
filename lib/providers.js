export const PROVIDERS = [
  {
    slug: 'vast',
    name: 'Vast.ai',
    description: 'Verified On-Demand Host Marketplace',
    count: 112,
    consoleUrl: 'https://cloud.vast.ai/',
  },
  {
    slug: 'runpod',
    name: 'Runpod',
    description: 'Managed Secure & Community AI Pods',
    count: 69,
    consoleUrl: 'https://www.runpod.io/console/gpu-cloud',
  },
  {
    slug: 'cudo',
    name: 'CUDO Compute',
    description: 'Sovereign European & US Cloud GPU VMs',
    count: 2,
    consoleUrl: 'https://www.cudocompute.com/',
  },
  {
    slug: 'vultr',
    name: 'Vultr Cloud GPU',
    description: 'Enterprise Cloud GPU & Bare Metal Clusters',
    count: 8,
    consoleUrl: 'https://my.vultr.com/',
  },
  {
    slug: 'akash',
    name: 'Akash Network',
    description: 'Decentralized Compute Lease Network',
    count: 17,
    consoleUrl: 'https://console.akash.network/',
  },
  {
    slug: 'lambda',
    name: 'Lambda Cloud',
    description: 'Dedicated Enterprise AI Cloud',
    count: 22,
    consoleUrl: 'https://cloud.lambdalabs.com/',
  },
  {
    slug: 'crusoe',
    name: 'Crusoe Cloud',
    description: 'Clean-Energy AI Training & Inference Clusters',
    count: 18,
    consoleUrl: 'https://console.crusoecloud.com/',
  },
  {
    slug: 'scaleway',
    name: 'Scaleway',
    description: 'European Sovereign AI Cloud (Paris & Warsaw)',
    count: 11,
    consoleUrl: 'https://console.scaleway.com/',
  },
];

export const PROVIDER_MAP = Object.fromEntries(PROVIDERS.map((p) => [p.slug, p]));
