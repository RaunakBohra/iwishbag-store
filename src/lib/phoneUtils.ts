/**
 * Comprehensive phone number utilities for E.164 format validation and formatting
 * Supports multiple countries with proper validation
 */

export interface CountryCode {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  maxLength: number;
}

// Common country codes
export const COUNTRY_CODES: CountryCode[] = [
  { code: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸', maxLength: 10 },
  { code: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦', maxLength: 10 },
  { code: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳', maxLength: 10 },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧', maxLength: 11 },
  { code: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺', maxLength: 9 },
  { code: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷', maxLength: 10 },
  { code: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪', maxLength: 11 },
  { code: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵', maxLength: 11 },
  { code: 'CN', name: 'China', dialCode: '+86', flag: '🇨🇳', maxLength: 11 },
  { code: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷', maxLength: 11 },
];

export interface PhoneValidationResult {
  isValid: boolean;
  formatted: string;
  e164: string;
  country?: CountryCode;
  error?: string;
}

/**
 * Clean phone number by removing all non-numeric characters
 */
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

/**
 * Detect country from phone number
 */
export function detectCountryFromPhone(phone: string): CountryCode | null {
  const cleaned = cleanPhoneNumber(phone);
  
  // Check if it starts with +
  if (!cleaned.startsWith('+')) {
    return null;
  }
  
  // Find matching country code
  for (const country of COUNTRY_CODES) {
    if (cleaned.startsWith(country.dialCode)) {
      return country;
    }
  }
  
  return null;
}

/**
 * Format phone number for display (e.g., +1 (555) 123-4567)
 */
export function formatPhoneForDisplay(phone: string, country?: CountryCode): string {
  const cleaned = cleanPhoneNumber(phone);
  
  if (!cleaned) return '';
  
  // If no country provided, try to detect
  if (!country) {
    country = detectCountryFromPhone(cleaned);
  }
  
  if (!country) return cleaned;
  
  // Remove country code from number
  const nationalNumber = cleaned.replace(country.dialCode, '');
  
  // Format based on country
  switch (country.code) {
    case 'US':
    case 'CA':
      if (nationalNumber.length === 10) {
        return `${country.dialCode} (${nationalNumber.slice(0, 3)}) ${nationalNumber.slice(3, 6)}-${nationalNumber.slice(6)}`;
      }
      break;
    
    case 'IN':
      if (nationalNumber.length === 10) {
        return `${country.dialCode} ${nationalNumber.slice(0, 5)}-${nationalNumber.slice(5)}`;
      }
      break;
    
    case 'GB':
      if (nationalNumber.length === 10 || nationalNumber.length === 11) {
        return `${country.dialCode} ${nationalNumber.slice(0, 4)} ${nationalNumber.slice(4, 7)} ${nationalNumber.slice(7)}`;
      }
      break;
    
    default:
      return `${country.dialCode} ${nationalNumber}`;
  }
  
  return cleaned;
}

/**
 * Convert phone number to E.164 format
 */
export function toE164Format(phone: string, defaultCountry: string = 'US'): string {
  const cleaned = cleanPhoneNumber(phone);
  
  if (!cleaned) return '';
  
  // Already in E.164 format
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // Find default country
  const country = COUNTRY_CODES.find(c => c.code === defaultCountry);
  if (!country) {
    // Fallback to US
    return `+1${cleaned}`;
  }
  
  // Add country code
  return `${country.dialCode}${cleaned}`;
}

/**
 * Validate phone number comprehensively
 */
export function validatePhoneNumber(phone: string, country?: CountryCode): PhoneValidationResult {
  if (!phone || phone.trim() === '') {
    return {
      isValid: true, // Empty is valid (optional field)
      formatted: '',
      e164: '',
      error: undefined
    };
  }
  
  const cleaned = cleanPhoneNumber(phone);
  
  if (!cleaned) {
    return {
      isValid: false,
      formatted: phone,
      e164: '',
      error: 'Invalid phone number format'
    };
  }
  
  // Try to detect country if not provided
  if (!country) {
    if (cleaned.startsWith('+')) {
      country = detectCountryFromPhone(cleaned);
    } else {
      // Default to US for numbers without country code
      country = COUNTRY_CODES.find(c => c.code === 'US');
    }
  }
  
  if (!country) {
    return {
      isValid: false,
      formatted: phone,
      e164: cleaned.startsWith('+') ? cleaned : `+1${cleaned}`,
      error: 'Unsupported country code'
    };
  }
  
  // Convert to E.164
  let e164: string;
  if (cleaned.startsWith('+')) {
    e164 = cleaned;
  } else {
    e164 = `${country.dialCode}${cleaned}`;
  }
  
  // Extract national number for validation
  const nationalNumber = cleaned.startsWith('+') 
    ? cleaned.replace(country.dialCode, '')
    : cleaned;
  
  // Validate length
  if (nationalNumber.length < 7 || nationalNumber.length > country.maxLength) {
    return {
      isValid: false,
      formatted: phone,
      e164,
      country,
      error: `Invalid length for ${country.name}. Expected ${country.maxLength} digits.`
    };
  }
  
  // Additional country-specific validations
  if (country.code === 'US' || country.code === 'CA') {
    if (nationalNumber.length !== 10) {
      return {
        isValid: false,
        formatted: phone,
        e164,
        country,
        error: 'US/Canada numbers must be 10 digits'
      };
    }
    
    // Check for valid area code (first digit can't be 0 or 1)
    if (nationalNumber[0] === '0' || nationalNumber[0] === '1') {
      return {
        isValid: false,
        formatted: phone,
        e164,
        country,
        error: 'Invalid area code'
      };
    }
  }
  
  if (country.code === 'IN') {
    if (nationalNumber.length !== 10) {
      return {
        isValid: false,
        formatted: phone,
        e164,
        country,
        error: 'Indian numbers must be 10 digits'
      };
    }
    
    // Indian mobile numbers start with 6, 7, 8, or 9
    if (!['6', '7', '8', '9'].includes(nationalNumber[0])) {
      return {
        isValid: false,
        formatted: phone,
        e164,
        country,
        error: 'Invalid Indian mobile number'
      };
    }
  }
  
  return {
    isValid: true,
    formatted: formatPhoneForDisplay(e164, country),
    e164,
    country
  };
}

/**
 * Format phone number as user types (for input field)
 */
export function formatPhoneAsYouType(value: string, country?: CountryCode): string {
  const cleaned = cleanPhoneNumber(value);
  
  if (!cleaned) return '';
  
  // Default to US formatting if no country
  if (!country) {
    country = COUNTRY_CODES.find(c => c.code === 'US');
  }
  
  if (!country) return cleaned;
  
  // Remove country code for formatting
  let nationalNumber = cleaned;
  if (cleaned.startsWith(country.dialCode.slice(1))) {
    nationalNumber = cleaned.slice(country.dialCode.length - 1);
  }
  
  // Format based on country
  switch (country.code) {
    case 'US':
    case 'CA':
      if (nationalNumber.length <= 3) {
        return nationalNumber;
      } else if (nationalNumber.length <= 6) {
        return `(${nationalNumber.slice(0, 3)}) ${nationalNumber.slice(3)}`;
      } else {
        return `(${nationalNumber.slice(0, 3)}) ${nationalNumber.slice(3, 6)}-${nationalNumber.slice(6, 10)}`;
      }
    
    case 'IN':
      if (nationalNumber.length <= 5) {
        return nationalNumber;
      } else {
        return `${nationalNumber.slice(0, 5)}-${nationalNumber.slice(5, 10)}`;
      }
    
    default:
      return nationalNumber;
  }
}