// Rules for short links, shared by the create and redirect pages.
// firestore.rules enforces the same on the server side; keep them in step.

export const CODE_LENGTH = 8
// 32 characters, so a random byte maps onto them without bias
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'
const MAX_URL_LENGTH = 2048

// Returns the normalised address, or '' when it may not be stored or opened.
// Only http(s), and no "name@host" addresses (https://paypal.com@evil.example).
export const safeUrl = input => {
  const text = String(input || '').trim()
  if (!/^https?:\/\//i.test(text)) return ''
  try {
    const url = new URL(text)
    if (url.username || url.password) return ''
    // The normalised form shows look-alike domains as xn--...
    return url.href.length <= MAX_URL_LENGTH ? url.href : ''
  } catch (e) {
    return ''
  }
}

// Unpredictable code (32^8 possibilities), so links cannot be guessed
export const newCode = (random = window.crypto) =>
  Array.from(random.getRandomValues(new Uint8Array(CODE_LENGTH)), byte => ALPHABET[byte % 32]).join('')

// A code is used as a database document id, so reject anything else in the address bar
export const isCode = code => /^[a-z0-9]{1,32}$/.test(code)
