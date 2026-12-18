import CryptoJS from 'crypto-js';

let ENCRYPTION_KEY = null;

const getKey = () => {
  if (ENCRYPTION_KEY === null) {
    ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
    if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length !== 32) {
      throw new Error('ENCRYPTION_KEY must be exactly 32 characters');
    }
  }
  return ENCRYPTION_KEY;
};

export const encrypt = (text) => {
  if (!text) return text;
  return CryptoJS.AES.encrypt(text, getKey()).toString();
};

export const decrypt = (ciphertext) => {
  if (!ciphertext) return ciphertext;
  const bytes = CryptoJS.AES.decrypt(ciphertext, getKey());
  return bytes.toString(CryptoJS.enc.Utf8);
};