// tokenStorage.ts

import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'edugaze_token';


/**
 * Stores the token in local storage.
 * @param token - The token string to be saved.
 */
export function setToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

/**
 * Retrieves the token from local storage.
 * @returns The token string if it exists, otherwise null.
 */
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

/**
 * Deletes the token from local storage.
 */
export function deleteToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
  }
}

/**
 * Decodes a given JWT token.
 * @param token - The JWT token string to decode.
 * @returns The decoded token payload or null if decoding fails.
 */
export function decodeToken<T = any>(token: string): T | null {
  try {
    return jwtDecode<T>(token);
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
}

/**
 * Retrieves the token from local storage and returns its decoded value.
 * @returns The decoded token payload or null if token doesn't exist or decoding fails.
 */
export function getDecodedToken<T = any>(): T | null {
  const token = getToken();
  if (token) {
    return decodeToken<T>(token);
  }
  return null;
}

/**
 * Checks if the current token is valid and not expired.
 * @returns True if token exists and is valid, false otherwise.
 */
export function isTokenValid(): boolean {
  const token = getToken();
  if (!token) {
    return false;
  }

  const decoded = getDecodedToken<any>();
  if (!decoded) {
    return false;
  }

  // Check if token is expired (exp is in seconds, Date.now() is in milliseconds)
  const currentTime = Date.now() / 1000;
  if (decoded.exp && decoded.exp < currentTime) {
    return false;
  }

  return true;
}
