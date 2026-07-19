/**
 * Web Crypto API Service for MediVault
 * Provides zero-knowledge client-side AES-256-GCM encryption,
 * decryption, and URL-hash key derivation for emergency tokens.
 */

// Helper: ArrayBuffer to Base64URL
function bufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Helper: Base64URL to ArrayBuffer
function base64UrlToBuffer(base64url) {
  let base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate a fresh AES-256-GCM CryptoKey
 */
export async function generateAESKey() {
  return await window.crypto.subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256,
    },
    true, // extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Export CryptoKey to raw base64url string for hash transport
 */
export async function exportKeyToString(key) {
  const exported = await window.crypto.subtle.exportKey('raw', key);
  return bufferToBase64Url(exported);
}

/**
 * Import base64url string back into CryptoKey
 */
export async function importKeyFromString(keyString) {
  const buffer = base64UrlToBuffer(keyString);
  return await window.crypto.subtle.importKey(
    'raw',
    buffer,
    { name: 'AES-GCM' },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt a Javascript object payload
 */
export async function encryptPayload(dataObj, key) {
  const enc = new TextEncoder();
  const encodedData = enc.encode(JSON.stringify(dataObj));
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for AES-GCM

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    encodedData
  );

  return {
    ciphertext: bufferToBase64Url(ciphertextBuffer),
    iv: bufferToBase64Url(iv.buffer),
  };
}

/**
 * Decrypt ciphertext payload back into object
 */
export async function decryptPayload(ciphertextBase64, ivBase64, key) {
  try {
    const ciphertextBuffer = base64UrlToBuffer(ciphertextBase64);
    const ivBuffer = base64UrlToBuffer(ivBase64);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(ivBuffer),
      },
      key,
      ciphertextBuffer
    );

    const dec = new TextDecoder();
    const decodedString = dec.decode(decryptedBuffer);
    return JSON.parse(decodedString);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt record payload. Key may be invalid or expired.');
  }
}

/**
 * Quick hash of string for visual token finger-printing
 */
export async function generateFingerprint(text) {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex.substring(0, 10).toUpperCase();
}

/**
 * Generate complete Emergency Share Package
 */
export async function createEmergencyAccessPackage(durationMinutes = 15, allowedRecordIds = [], scope = 'full') {
  const key = await generateAESKey();
  const keyString = await exportKeyToString(key);

  const tokenId = 'EMG-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const createdAt = Date.now();
  const expiresAt = createdAt + (durationMinutes * 60 * 1000);

  const tokenMetadata = {
    tokenId,
    createdAt,
    expiresAt,
    durationMinutes,
    allowedRecordIds,
    scope,
    status: 'active',
  };

  const fingerprint = await generateFingerprint(keyString + tokenId);

  return {
    key,
    keyString,
    tokenId,
    tokenMetadata,
    fingerprint,
    // URL with decryption key stored strictly in hash fragment `#key=...`
    // Server/backends never receive the URL hash!
    emergencyUrl: `${window.location.origin}/?emergency_token=${tokenId}&scope=${scope}#key=${keyString}`,
  };
}
