// Makes the feed's pay and dates easy to read. The amounts themselves are never changed.

export function formatPay(pay: string): string {
  return pay.replace(/\s*[-–—]\s*(?=[^\d\s]?\d)/g, ' – ').replace(/\s+/g, ' ').trim();
}

export function formatPosted(posted: string, now = new Date()): string {
  const days = Math.floor((now.getTime() - Date.parse(posted)) / 86_400_000);
  if (Number.isNaN(days)) {
    return 'Not stated';
  }
  if (days <= 0) {
    return 'Today';
  }
  if (days === 1) {
    return 'Yesterday';
  }
  if (days < 14) {
    return `${days} days ago`;
  }
  return days < 60 ? `${Math.floor(days / 7)} weeks ago` : `${Math.floor(days / 30)} months ago`;
}
