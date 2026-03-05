import { describe, it, expect, beforeAll } from 'vitest'
import { encrypt, decrypt } from '@/lib/crypto/credentials'

describe('credentials crypto', () => {
  beforeAll(() => {
    // Set 32-byte hex key for testing
    process.env.CREDENTIAL_ENCRYPTION_KEY =
      '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
  })

  it('should encrypt and decrypt a string', async () => {
    const plaintext = 'my-secret-password'
    const encrypted = await encrypt(plaintext)

    expect(encrypted).not.toBe(plaintext)
    expect(typeof encrypted).toBe('string')

    const decrypted = await decrypt(encrypted)
    expect(decrypted).toBe(plaintext)
  })

  it('should produce different ciphertext for same plaintext (random IV)', async () => {
    const plaintext = 'same-text'
    const encrypted1 = await encrypt(plaintext)
    const encrypted2 = await encrypt(plaintext)

    expect(encrypted1).not.toBe(encrypted2)

    // But decryption results should be identical
    expect(await decrypt(encrypted1)).toBe(plaintext)
    expect(await decrypt(encrypted2)).toBe(plaintext)
  })

  it('should encrypt JSON credentials', async () => {
    const credentials = { username: 'admin', password: 'secret123' }
    const json = JSON.stringify(credentials)

    const encrypted = await encrypt(json)
    const decrypted = await decrypt(encrypted)

    expect(JSON.parse(decrypted)).toEqual(credentials)
  })

  it('should throw if CREDENTIAL_ENCRYPTION_KEY is missing', async () => {
    const originalKey = process.env.CREDENTIAL_ENCRYPTION_KEY
    delete process.env.CREDENTIAL_ENCRYPTION_KEY

    await expect(encrypt('test')).rejects.toThrow('CREDENTIAL_ENCRYPTION_KEY')

    process.env.CREDENTIAL_ENCRYPTION_KEY = originalKey
  })
})
