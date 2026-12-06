import { PROVIDERS } from './providers';

const RAW = [
  // model, count, vram, provider, category, confirmed, region, pricePerGpuHour, stock, reliability
  ['RTX 3090', 1, 24, 'akash', 'Compute Lease', true, 'Global Network', 0.14, 'Medium', null],
  ['RTX 2080 Ti', 1, 22, 'vast', 'Dedicated Machine', true, 'Thailand, TH', 0.11, 'Available', 97.2],
  ['RTX A2000', 1, 6, 'runpod', 'Community Pod', false, 'Community Cloud', 0.12, 'Low', null],
  ['RTX 3070', 1, 8, 'runpod', 'Community Pod', false, 'Community Cloud', 0.13, 'Low', null],
  ['RTX 6000', 2, 22.5, 'vast', 'Dedicated Machine', true, 'Indiana, US', 0.13, 'Available', 99.8],
  ['RTX 6000', 1, 22.5, 'vast', 'Dedicated Machine', true, 'Minnesota, US', 0.14, 'Available', 100],
  ['RTX A5000', 1, 24, 'runpod', 'Community Pod', false, 'Community Cloud', 0.16, 'Available', null],
  ['RTX 3090', 4, 24, 'vast', 'Dedicated Machine', true, 'British Columbia, CA', 0.16, 'Available', 99.2],
  ['RTX 2080 Ti', 4, 22, 'vast', 'Dedicated Machine', true, 'Thailand, TH', 0.17, 'Available', 99.1],
  ['RTX 3080', 1, 10, 'runpod', 'Community Pod', false, 'Community Cloud', 0.17, 'Available', null],
  ['RTX A4000', 1, 16, 'runpod', 'Community Pod', false, 'Community Cloud', 0.17, 'Available', null],
  ['RTX 3080 Ti', 1, 12, 'runpod', 'Community Pod', false, 'Community Cloud', 0.18, 'Available', null],
  ['RTX 3090', 1, 24, 'vast', 'Dedicated Machine', true, 'Taiwan, TW', 0.19, 'Available', 98.9],
  ['RTX 4070 Ti', 1, 12, 'runpod', 'Community Pod', false, 'Community Cloud', 0.19, 'Available', null],
  ['A40', 1, 48, 'runpod', 'Secure Pod', false, 'Community Cloud', 0.2, 'Available', null],
  ['L4', 1, 24, 'scaleway', 'Cloud VM', true, 'EU · Paris', 0.22, 'Available', null],
  ['RTX A6000', 1, 48, 'runpod', 'Secure Pod', false, 'Community Cloud', 0.24, 'Low', null],
  ['L40S', 1, 48, 'scaleway', 'Cloud VM', true, 'EU · Warsaw', 0.28, 'Available', null],
  ['RTX 4090', 1, 24, 'vast', 'Dedicated Machine', true, 'Japan, JP', 0.34, 'Available', 99.5],
  ['RTX 4090', 1, 24, 'runpod', 'Secure Pod', false, 'Community Cloud', 0.36, 'Available', null],
  ['A40', 1, 48, 'cudo', 'Cloud VM', true, 'EU · Frankfurt', 0.41, 'Available', null],
  ['A100 SXM', 1, 40, 'akash', 'Compute Lease', true, 'Global Network', 0.57, 'Low', null],
  ['RTX 6000 Ada', 1, 48, 'lambda', 'Cloud VM', true, 'US · Dallas', 0.69, 'Available', null],
  ['L40S', 4, 48, 'vast', 'Dedicated Machine', true, 'Asia · Taipei', 0.73, 'Available', 99.4],
  ['L4', 1, 24, 'scaleway', 'Cloud VM', true, 'EU · Paris / Warsaw', 0.95, 'Available', null],
  ['L40S', 1, 48, 'crusoe', 'Cloud VM', true, 'EU · Kristiansand', 0.97, 'Available', null],
  ['A100 SXM', 1, 80, 'lambda', 'Cloud VM', true, 'US · Phoenix', 1.29, 'Available', null],
  ['H100 SXM', 1, 80, 'vast', 'Dedicated Machine', true, 'Germany, DE', 2.15, 'Low', 99.6],
  ['H100 PCIe', 1, 80, 'scaleway', 'Cloud VM', true, 'EU · Paris', 2.3, 'Available', null],
  ['H100 SXM', 8, 80, 'crusoe', 'Bare Metal', true, 'US · Texas', 2.39, 'Available', null],
  ['H200 SXM', 1, 141, 'cudo', 'Cloud VM', true, 'US · Virginia', 2.72, 'Low', null],
  ['H200 SXM', 8, 141, 'crusoe', 'Bare Metal', true, 'US · Oregon', 2.98, 'Available', null],
  ['MI300X', 8, 192, 'cudo', 'Bare Metal', true, 'US · Chicago', 3.85, 'Available', null],
  ['B200', 8, 192, 'vast', 'Dedicated Machine', true, 'Iceland, IS', 9.4, 'Low', 99.9],
];

const storageFor = (provider) => (provider === 'lambda' ? 0.1 : 0.05);
const egressFor = (provider) => (provider === 'lambda' || provider === 'crusoe' ? 0.03 : 0.02);

export const OFFERS = RAW.map((row, i) => {
  const [
    model,
    gpuCount,
    vramGb,
    provider,
    category,
    confirmed,
    region,
    ratePerGpuHourUsd,
    stock,
    reliability,
  ] = row;
  return {
    id: `offer-${String(i + 1).padStart(3, '0')}`,
    model,
    gpuCount,
    vramGb,
    vramTotal: Math.round(vramGb * gpuCount * 10) / 10,
    provider,
    providerName: PROVIDERS.find((p) => p.slug === provider)?.name ?? provider,
    category,
    confirmed,
    region,
    ratePerGpuHourUsd,
    totalPerHourUsd: Math.round(ratePerGpuHourUsd * gpuCount * 100) / 100,
    storagePerGbMonthUsd: storageFor(provider),
    egressPerGbUsd: egressFor(provider),
    stock,
    reliability,
  };
});

export const GPU_MODELS = [...new Set(OFFERS.map((o) => o.model))].sort();
