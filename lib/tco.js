export const BILLING_MONTH_HOURS = 730;

export function computeTco({
  ratePerGpuHourUsd,
  gpuCount = 1,
  durationHours = 24,
  storageGb = 0,
  storagePerGbMonthUsd = 0.05,
  egressGb = 0,
  egressPerGbUsd = 0.02,
  flatSurchargesUsd = 0,
}) {
  const gpu = ratePerGpuHourUsd * gpuCount * durationHours;
  const storage = storageGb * storagePerGbMonthUsd * (durationHours / BILLING_MONTH_HOURS);
  const egress = egressGb * egressPerGbUsd;
  const total = gpu + storage + egress + flatSurchargesUsd;
  const round = (n) => Math.round(n * 100) / 100;
  return {
    gpu: round(gpu),
    storage: round(storage),
    egress: round(egress),
    surcharges: round(flatSurchargesUsd),
    total: round(total),
    perGpuHour: round(total / Math.max(1, gpuCount * durationHours)),
  };
}

export function sizeWorkload({ paramsB, quant, contextLen }) {
  const bytesPerParam = { fp32: 4, fp16: 2, int8: 1, int4: 0.5 }[quant] ?? 2;
  const weightsGb = (paramsB * 1e9 * bytesPerParam) / 1e9;
  const kvCacheGb = (paramsB / 7) * (contextLen / 4096) * 0.9 * (bytesPerParam / 2);
  const activationGb = weightsGb * 0.15;
  const overheadGb = weightsGb * 0.1;
  const minVramGb = Math.ceil((weightsGb + kvCacheGb + activationGb + overheadGb) * 1.1);
  return {
    quant,
    weightsGb: Math.round(weightsGb * 10) / 10,
    kvCacheGb: Math.round(kvCacheGb * 10) / 10,
    activationGb: Math.round(activationGb * 10) / 10,
    overheadGb: Math.round(overheadGb * 10) / 10,
    minVramGb,
  };
}

export function matchOffers(offers, minVramGb, maxBudget) {
  return offers
    .filter((o) => o.vramTotal >= minVramGb)
    .filter((o) => (maxBudget ? o.ratePerGpuHourUsd <= maxBudget : true))
    .sort((a, b) => a.ratePerGpuHourUsd - b.ratePerGpuHourUsd);
}

export const usd = (n) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

export const utcNow = () => {
  const d = new Date();
  return d.toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
};
