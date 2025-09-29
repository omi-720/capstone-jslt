import CryptoJS from "crypto-js";

const AES_KEY = "1234567887654321";

export function encryptAES(plaintext: string): string {
  const key = CryptoJS.enc.Utf8.parse(AES_KEY);

  const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });

  return encrypted.toString();
}

export function decryptAES(ciphertextBase64: string): string {
  try {
    const key = CryptoJS.enc.Utf8.parse(AES_KEY);

    // Pass the base64 string directly to decrypt
    const decrypted = CryptoJS.AES.decrypt(ciphertextBase64, key, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });

    return CryptoJS.enc.Utf8.stringify(decrypted) || "";
  } catch (err) {
    console.error("Decryption error:", err);
    return "";
  }
}
