/**
 * AegisVault Web Crypto API Cryptographic Engine
 * Provides AES-256-GCM client-side record encryption, PBKDF2 key derivation,
 * and ephemeral emergency key-wrapping.
 */

export interface EncryptedPayload {
  ciphertext: string;
  iv: string;
  salt?: string;
  mockContent?: any;
}

// Convert ArrayBuffer to Base64
const bufferToBase64 = (buf: ArrayBuffer): string => {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Convert Base64 to ArrayBuffer
const base64ToBuffer = (base64: string): ArrayBuffer => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

// Generate Random Salt (16 bytes)
export const generateSalt = (): string => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return bufferToBase64(salt.buffer);
};

// Derive AES-256-GCM CryptoKey from Passphrase using PBKDF2
export const deriveMasterKey = async (passphrase: string, saltBase64: string): Promise<CryptoKey> => {
  const enc = new TextEncoder();
  const passphraseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const saltBuffer = base64ToBuffer(saltBase64);

  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000,
      hash: 'SHA-256'
    },
    passphraseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
};

// Encrypt JSON Object or Plaintext String with AES-256-GCM
export const encryptPayload = async (data: any, key: CryptoKey): Promise<EncryptedPayload> => {
  const enc = new TextEncoder();
  const plaintext = typeof data === 'string' ? data : JSON.stringify(data);
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv
    },
    key,
    enc.encode(plaintext)
  );

  return {
    ciphertext: bufferToBase64(encryptedBuffer),
    iv: bufferToBase64(iv.buffer)
  };
};

// Decrypt AES-256-GCM Encrypted Payload
export const decryptPayload = async (payload: EncryptedPayload | string, key: CryptoKey): Promise<any> => {
  let parsedPayload: EncryptedPayload;
  
  if (typeof payload === 'string') {
    try {
      parsedPayload = JSON.parse(payload);
    } catch {
      return payload; // Return raw string if not JSON
    }
  } else {
    parsedPayload = payload;
  }

  // Fallback for pre-seeded mock records if real crypto key isn't provided
  if (parsedPayload.mockContent) {
    return parsedPayload.mockContent;
  }

  if (!parsedPayload.ciphertext || !parsedPayload.iv) {
    return parsedPayload;
  }

  try {
    const ciphertextBuffer = base64ToBuffer(parsedPayload.ciphertext);
    const ivBuffer = base64ToBuffer(parsedPayload.iv);

    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: ivBuffer
      },
      key,
      ciphertextBuffer
    );

    const dec = new TextDecoder();
    const decryptedText = dec.decode(decryptedBuffer);

    try {
      return JSON.parse(decryptedText);
    } catch {
      return decryptedText;
    }
  } catch (err) {
    console.error('Decryption failed:', err);
    throw new Error('Failed to decrypt medical record. Invalid key or tampered ciphertext.');
  }
};

// Generate Ephemeral Emergency Key Passphrase
export const generateEphemeralPassphrase = (): string => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
};
