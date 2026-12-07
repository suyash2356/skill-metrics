import { describe, expect, it } from 'vitest';
import { decryptMessage, encryptMessageForRecipients, generateKeyPair, isEncryptedMessage } from './chatCrypto';

describe('group message encryption', () => {
  it('lets listed members decrypt a message while excluding unlisted accounts', async () => {
    const [sender, member, outsider] = await Promise.all([
      generateKeyPair(),
      generateKeyPair(),
      generateKeyPair(),
    ]);
    const plaintext = 'A private group update';
    const encrypted = await encryptMessageForRecipients(plaintext, 'sender', sender.publicKey, [
      { userId: 'member', publicKey: member.publicKey },
    ]);

    expect(isEncryptedMessage(encrypted)).toBe(true);
    await expect(decryptMessage(encrypted, sender.privateKey, 'sender')).resolves.toBe(plaintext);
    await expect(decryptMessage(encrypted, member.privateKey, 'member')).resolves.toBe(plaintext);
    await expect(decryptMessage(encrypted, outsider.privateKey, 'outsider')).rejects.toThrow();
  });
});