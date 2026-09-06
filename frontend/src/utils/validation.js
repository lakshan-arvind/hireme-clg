/**
 * validation.js — Shared input validation utilities.
 * Lightweight validators; no external framework dependency.
 */

import config from '../config/env';

export function validateEmail(email) {
  if (!email?.trim()) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return 'Enter a valid email address';
  return null;
}

export function validatePassword(password, minLength = 6) {
  if (!password) return 'Password is required';
  if (password.length < minLength) return `Password must be at least ${minLength} characters`;
  return null;
}

export function validateRequired(value, fieldName = 'This field') {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${fieldName} is required`;
  }
  return null;
}

export function validateUrl(url) {
  if (!url?.trim()) return null;
  try {
    new URL(url.startsWith('http') ? url : `https://${url}`);
    return null;
  } catch {
    return 'Enter a valid URL';
  }
}

export function validateNumeric(value, { min, max, fieldName = 'Value' } = {}) {
  const num = Number(value);
  if (Number.isNaN(num)) return `${fieldName} must be a number`;
  if (min !== undefined && num < min) return `${fieldName} must be at least ${min}`;
  if (max !== undefined && num > max) return `${fieldName} must be at most ${max}`;
  return null;
}

export function validateFile(file, { maxSizeMb, allowedTypes } = {}) {
  if (!file) return 'Please select a file';
  const maxMb = maxSizeMb ?? config.maxResumeSizeMb;
  const types = allowedTypes ?? config.supportedFileTypes;
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!types.includes(ext)) {
    return `Supported file types: ${types.join(', ')}`;
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `File size must be under ${maxMb}MB`;
  }
  return null;
}

export function validateDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Enter a valid date';
  return null;
}

/** Run multiple validators; returns first error or null */
export function validateAll(validators) {
  for (const fn of validators) {
    const err = fn();
    if (err) return err;
  }
  return null;
}

export default {
  validateEmail, validatePassword, validateRequired, validateUrl,
  validateNumeric, validateFile, validateDate, validateAll,
};
