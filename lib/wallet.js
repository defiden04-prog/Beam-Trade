// Lightweight client-side EVM (EIP-1193) + Solana wallet connector & transaction signer.

export const CHAIN_META = {
  SOL: { name: 'Solana', chainId: 0, hexId: null, kind: 'sol', explorer: 'https://solscan.io/tx/' },
  ROBINHOOD: { name: 'Robinhood', chainId: 4663, hexId: '0x1237', kind: 'evm', explorer: 'https://robinhoodchain.blockscout.com/tx/' },
  BASE: { name: 'Base', chainId: 8453, hexId: '0x2105', kind: 'evm', explorer: 'https://basescan.org/tx/' },
  ETH: { name: 'Ethereum', chainId: 1, hexId: '0x1', kind: 'evm', explorer: 'https://etherscan.io/tx/' },
  ARB: { name: 'Arbitrum', chainId: 42161, hexId: '0xa4b1', kind: 'evm', explorer: 'https://arbiscan.io/tx/' },
  BSC: { name: 'BNB Chain', chainId: 56, hexId: '0x38', kind: 'evm', explorer: 'https://bscscan.com/tx/' },
};

export function shortAddr(addr) {
  if (!addr || addr.length < 10) return addr || '';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function explorerTxUrl(chain, hash) {
  const base = CHAIN_META[chain]?.explorer || 'https://solscan.io/tx/';
  return `${base}${hash}`;
}

export async function connectEvmWallet() {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No EVM wallet detected. Install MetaMask, Rabby, or Coinbase Wallet.');
  }
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  const address = accounts?.[0];
  if (!address) throw new Error('No account returned by EVM wallet.');
  const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
  return { kind: 'evm', address, chainId: parseInt(chainIdHex, 16) };
}

export async function switchEvmChain(chainKey) {
  const meta = CHAIN_META[chainKey];
  if (!meta || meta.kind !== 'evm' || !window.ethereum) return;
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: meta.hexId }],
    });
  } catch (err) {
    if (err?.code === 4902) {
      throw new Error(`Please add ${meta.name} network in your wallet.`);
    }
    throw err;
  }
}

export async function connectSolanaWallet() {
  if (typeof window === 'undefined') throw new Error('Browser required');
  const provider = window.phantom?.solana || window.solflare || window.solana;
  if (!provider) {
    throw new Error('No Solana wallet detected. Install Phantom or Solflare.');
  }
  const res = await provider.connect();
  const address = res?.publicKey?.toString?.() || provider.publicKey?.toString?.();
  if (!address) throw new Error('No public key returned by Solana wallet.');
  return { kind: 'sol', address, provider };
}

// Compact RLP decoder for unsigned EIP-1559 (0x02...) / Legacy EVM transactions
function hexToBytes(hex) {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes) {
  return (
    '0x' +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  );
}

function readRlp(bytes, offset = 0) {
  const prefix = bytes[offset];
  if (prefix <= 0x7f) {
    return { value: bytes.slice(offset, offset + 1), next: offset + 1 };
  }
  if (prefix <= 0xb7) {
    const len = prefix - 0x80;
    return { value: bytes.slice(offset + 1, offset + 1 + len), next: offset + 1 + len };
  }
  if (prefix <= 0xbf) {
    const lenOfLen = prefix - 0xb7;
    let len = 0;
    for (let i = 0; i < lenOfLen; i++) len = (len << 8) + bytes[offset + 1 + i];
    const start = offset + 1 + lenOfLen;
    return { value: bytes.slice(start, start + len), next: start + len };
  }
  const isShortList = prefix <= 0xf7;
  const lenOfLen = isShortList ? 0 : prefix - 0xf7;
  let listLen = isShortList ? prefix - 0xc0 : 0;
  for (let i = 0; i < lenOfLen; i++) listLen = (listLen << 8) + bytes[offset + 1 + i];
  const start = offset + 1 + lenOfLen;
  const end = start + listLen;
  const items = [];
  let cursor = start;
  while (cursor < end) {
    const decoded = readRlp(bytes, cursor);
    items.push(decoded.value);
    cursor = decoded.next;
  }
  return { value: items, next: end };
}

export function decodeRawEvmTx(rawHex) {
  const bytes = hexToBytes(rawHex);
  // EIP-1559 (0x02): [chainId, nonce, maxPriorityFeePerGas, maxFeePerGas, gasLimit, to, value, data, accessList]
  if (bytes[0] === 0x02) {
    const { value: fields } = readRlp(bytes, 1);
    const gas = bytesToHex(fields[4]);
    const to = bytesToHex(fields[5]);
    const value = fields[6]?.length ? bytesToHex(fields[6]) : '0x0';
    const data = bytesToHex(fields[7]);
    return { to, value, data, gas: gas === '0x' ? undefined : gas };
  }
  // Legacy: [nonce, gasPrice, gasLimit, to, value, data, ...]
  const { value: fields } = readRlp(bytes, 0);
  const gas = bytesToHex(fields[2]);
  const to = bytesToHex(fields[3]);
  const value = fields[4]?.length ? bytesToHex(fields[4]) : '0x0';
  const data = bytesToHex(fields[5]);
  return { to, value, data, gas: gas === '0x' ? undefined : gas };
}

export async function sendEvmRawTx(rawHex, fromAddress, chainKey) {
  await switchEvmChain(chainKey);
  const txParams = decodeRawEvmTx(rawHex);
  const hash = await window.ethereum.request({
    method: 'eth_sendTransaction',
    params: [{ from: fromAddress, ...txParams }],
  });
  return hash;
}

export async function signAndExecuteSolanaTx({ base64Trade, quoteId, mev = true }) {
  const provider = window.phantom?.solana || window.solflare || window.solana;
  if (!provider) throw new Error('Solana wallet not connected');

  const bin = atob(base64Trade);
  const rawBytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) rawBytes[i] = bin.charCodeAt(i);

  let signedBase64;
  if (typeof provider.signAndSendTransaction === 'function' && !quoteId) {
    const res = await provider.signAndSendTransaction(rawBytes);
    return { hash: res.signature, via: 'wallet' };
  }
  if (typeof provider.signTransaction === 'function') {
    const signed = await provider.signTransaction({ serialize: () => rawBytes });
    const serialized = typeof signed?.serialize === 'function' ? signed.serialize() : signed;
    let str = '';
    for (let i = 0; i < serialized.length; i++) str += String.fromCharCode(serialized[i]);
    signedBase64 = btoa(str);
  } else {
    throw new Error('Connected Solana wallet does not support transaction signing');
  }

  const res = await fetch('/api/swap/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      trade: signedBase64,
      chain: 'SOL',
      quoteId,
      mev,
      simulation: true,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.success) {
    throw new Error(data?.error || 'Naos execute failed');
  }
  return { hash: data.txHash || data.signature || data.hash, via: 'naos', data };
}
