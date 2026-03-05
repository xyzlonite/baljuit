// AES-256-GCM encryption/decryption
// Uses CREDENTIAL_ENCRYPTION_KEY env var (64-char hex = 32 bytes)

const ALGORITHM = 'AES-GCM'
const IV_LENGTH = 12 // bytes (96-bit - GCM standard)
const KEY_LENGTH = 256

function getKey(): Promise<CryptoKey> {
  const hexKey = process.env.CREDENTIAL_ENCRYPTION_KEY
  if (!hexKey || hexKey.length !== 64) {
    throw new Error(
      'CREDENTIAL_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)',
    )
  }
  const keyBytes = hexToUint8Array(hexKey)
  return crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt'],
  )
}

function hexToUint8Array(hex: string): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(hex.length / 2)
  const bytes = new Uint8Array(buffer)
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16)
  }
  return bytes
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}

function base64ToUint8Array(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}

export async function encrypt(plaintext: string): Promise<string> {
  const key = await getKey()
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))
  const encoded = new TextEncoder().encode(plaintext)
  const ciphertext = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    encoded,
  )
  const result = new Uint8Array(IV_LENGTH + ciphertext.byteLength)
  result.set(iv, 0)
  result.set(new Uint8Array(ciphertext), IV_LENGTH)
  return uint8ArrayToBase64(result)
}

export async function decrypt(encryptedBase64: string): Promise<string> {
  const key = await getKey()
  const data = base64ToUint8Array(encryptedBase64)
  const iv = data.slice(0, IV_LENGTH)
  const ciphertext = data.slice(IV_LENGTH)
  const plaintext = await crypto.subtle.decrypt(
    { name: ALGORITHM, iv },
    key,
    ciphertext,
  )
  return new TextDecoder().decode(plaintext)
}
