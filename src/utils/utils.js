// Utility Functions

export function unique(items) {
  return Array.from(new Set(items.filter(Boolean)));
}

export function shuffle(items) {
  const array = items.slice();
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

export function sampleUnique(items, count) {
  return shuffle(unique(items)).slice(0, count);
}

export function clamp(value, min, max, fallback) {
  if (Number.isNaN(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

export function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function base64UrlEncode(array) {
  let binary = '';
  array.forEach((value) => {
    binary += String.fromCharCode(value);
  });
  let base64 = btoa(binary);
  base64 = base64.replaceAll('+', '-').replaceAll('/', '_');
  while (base64.endsWith('=')) {
    base64 = base64.slice(0, -1);
  }
  return base64;
}

export function mapLimit(items, limit, iterator) {
  const results = [];
  let index = 0;

  const workers = new Array(limit).fill(null).map(async () => {
    while (index < items.length) {
      const currentIndex = index;
      index += 1;
      results[currentIndex] = await iterator(items[currentIndex], currentIndex);
    }
  });

  return Promise.all(workers).then(() => results);
}
