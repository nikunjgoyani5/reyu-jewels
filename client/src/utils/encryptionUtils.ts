import CryptoJS from "crypto-js";

const SECRET_KEY = import.meta.env.VITE_ENCRYPTION_KEY || "reyu-jewels-default-secure-key-2026";

/**
 * Encrypts a string using AES algorithm.
 * @param data The string to encrypt (e.g., password)
 * @returns The encrypted string (base64 encoded)
 */
export const encryptData = (data: string): string => {
    try {
        if (!data) return "";
        return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
    } catch (error) {
        console.error("Encryption error:", error);
        return "";
    }
};

/**
 * Decrypts an AES encrypted string.
 * @param encryptedData The base64 encoded encrypted string
 * @returns The decrypted string, or empty string if decryption fails
 */
export const decryptData = (encryptedData: string): string => {
    try {
        if (!encryptedData) return "";
        const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);
        return decrypted;
    } catch (error) {
        // If decryption fails (e.g., if the data was stored in plain text previously),
        // we return an empty string or handle it gracefully.
        console.error("Decryption error:", error);
        return "";
    }
};
