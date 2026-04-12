import { ANSI, wrap } from './ansi.js';

export function formatDuration(ms) {
  if (ms == null || ms <= 0) return '0s';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) return `${hours}h${minutes > 0 ? ` ${minutes}m` : ''}`;
  if (minutes > 0) return `${minutes}m${seconds > 0 ? ` ${seconds}s` : ''}`;
  return `${seconds}s`;
}

export function formatCost(usd) {
  if (usd == null) return '$0.00';
  if (usd < 0.01) return `$${usd.toFixed(4)}`;
  if (usd < 1) return `$${usd.toFixed(2)}`;
  return `$${usd.toFixed(2)}`;
}

export function formatTokens(tokens) {
  if (tokens == null || tokens <= 0) return '0';
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
  return String(tokens);
}

export function buildBar(percentage, width = 10, filledChar = '\u2588', emptyChar = '\u2591') {
  const pct = Math.max(0, Math.min(100, percentage));
  const filled = Math.round((pct / 100) * width);
  return filledChar.repeat(filled) + emptyChar.repeat(width - filled);
}

export function colorByThreshold(pct, text) {
  if (pct < 50) return wrap(text, ANSI.green);
  if (pct < 70) return wrap(text, ANSI.yellow);
  if (pct < 85) return wrap(text, ANSI.orange);
  return wrap(text, ANSI.red);
}

export function colorBar(pct, width = 10) {
  const bar = buildBar(pct, width);
  return colorByThreshold(pct, bar);
}
