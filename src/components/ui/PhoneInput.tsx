'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Phone, ChevronDown } from 'lucide-react';
import { 
  COUNTRY_CODES, 
  validatePhoneNumber, 
  formatPhoneAsYouType,
  type CountryCode,
  type PhoneValidationResult 
} from '@/lib/phoneUtils';

interface PhoneInputProps {
  value: string;
  onChange: (value: string, validation: PhoneValidationResult) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  defaultCountry?: string;
  required?: boolean;
}

export default function PhoneInput({
  value,
  onChange,
  placeholder = "Enter phone number",
  disabled = false,
  className = "",
  defaultCountry = "US",
  required = false
}: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    COUNTRY_CODES.find(c => c.code === defaultCountry) || COUNTRY_CODES[0]
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const [validation, setValidation] = useState<PhoneValidationResult>({
    isValid: true,
    formatted: '',
    e164: ''
  });
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Validate phone number when value changes
  useEffect(() => {
    const result = validatePhoneNumber(value, selectedCountry);
    setValidation(result);
    onChange(value, result);
  }, [value, selectedCountry, onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Format as user types
    const formatted = formatPhoneAsYouType(inputValue, selectedCountry);
    onChange(formatted, validation);
  };

  const handleCountrySelect = (country: CountryCode) => {
    setSelectedCountry(country);
    setShowDropdown(false);
    
    // Re-validate with new country
    const result = validatePhoneNumber(value, country);
    setValidation(result);
    onChange(value, result);
  };

  const getInputClasses = () => {
    const baseClasses = "w-full pl-20 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors";
    
    if (disabled) {
      return `${baseClasses} border-gray-200 bg-gray-50 text-gray-400`;
    }
    
    if (!required && (!value || value.trim() === '')) {
      return `${baseClasses} border-gray-300 focus:ring-blue-500 focus:border-blue-500`;
    }
    
    if (validation.isValid) {
      return `${baseClasses} border-green-300 focus:ring-green-500 focus:border-green-500`;
    } else {
      return `${baseClasses} border-red-300 focus:ring-red-500 focus:border-red-500`;
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Main Input Container */}
      <div className="relative">
        {/* Country Selector */}
        <div className="absolute left-0 top-0 h-full flex items-center">
          <button
            type="button"
            onClick={() => !disabled && setShowDropdown(!showDropdown)}
            disabled={disabled}
            className={`flex items-center gap-2 px-3 py-2 h-full border-r border-gray-300 rounded-l-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white cursor-pointer'
            }`}
          >
            <span className="text-sm">{selectedCountry.flag}</span>
            <span className="text-xs font-mono text-gray-600">{selectedCountry.dialCode}</span>
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </button>
        </div>

        {/* Phone Input */}
        <input
          type="tel"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          disabled={disabled}
          className={getInputClasses()}
          autoComplete="tel"
        />

        {/* Phone Icon */}
        <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
      </div>

      {/* Country Dropdown */}
      {showDropdown && (
        <div 
          ref={dropdownRef}
          className="absolute z-50 top-full left-0 mt-1 w-full max-w-xs bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto"
        >
          {COUNTRY_CODES.map((country) => (
            <button
              key={country.code}
              type="button"
              onClick={() => handleCountrySelect(country)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-blue-50 focus:outline-none focus:bg-blue-50 ${
                selectedCountry.code === country.code ? 'bg-blue-100' : ''
              }`}
            >
              <span className="text-sm">{country.flag}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {country.name}
                </div>
                <div className="text-xs text-gray-500 font-mono">
                  {country.dialCode}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Validation Message */}
      {value && !validation.isValid && validation.error && (
        <div className="mt-1 text-xs text-red-600 flex items-center gap-1">
          <span className="inline-block w-1 h-1 bg-red-600 rounded-full"></span>
          {validation.error}
        </div>
      )}

      {/* Valid Phone Display */}
      {value && validation.isValid && validation.e164 && (
        <div className="mt-1 text-xs text-green-600 flex items-center gap-1">
          <span className="inline-block w-1 h-1 bg-green-600 rounded-full"></span>
          Valid: {validation.formatted}
        </div>
      )}
    </div>
  );
}