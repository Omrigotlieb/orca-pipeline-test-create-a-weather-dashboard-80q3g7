import { describe, it, expect, beforeEach, vi } from 'vitest';

// Import modules that will be implemented
import {
  getWeatherForCity,
  getCityList,
  searchCity,
  getHourlyForecast,
  getFiveDayForecast,
  formatTemperature,
  getWeatherIcon,
  getWindDirection,
} from './weatherData';

import {
  toggleDarkMode,
  isDarkMode,
  initTheme,
} from './theme';

// ============================================================
// UNIT TESTS — Weather Data Module
// ============================================================

describe('weatherData module', () => {
  // --- Happy Path Tests ---

  describe('getWeatherForCity', () => {
    it('should return current weather data when given a valid city name', () => {
      const weather = getWeatherForCity('New York');
      expect(weather).toBeDefined();
      expect(weather).toHaveProperty('temperature');
      expect(weather).toHaveProperty('humidity');
      expect(weather).toHaveProperty('windSpeed');
      expect(weather).toHaveProperty('uvIndex');
      expect(weather).toHaveProperty('condition');
      expect(weather).toHaveProperty('city');
      expect(weather.city).toBe('New York');
    });

    it('should return numeric temperature value when given a valid city', () => {
      const weather = getWeatherForCity('London');
      expect(typeof weather.temperature).toBe('number');
      expect(weather.temperature).not.toBeNaN();
    });

    it('should return humidity as a percentage between 0 and 100 when given a valid city', () => {
      const weather = getWeatherForCity('Tokyo');
      expect(weather.humidity).toBeGreaterThanOrEqual(0);
      expect(weather.humidity).toBeLessThanOrEqual(100);
    });
  });

  describe('getCityList', () => {
    it('should return an array of exactly 5 supported cities', () => {
      const cities = getCityList();
      expect(Array.isArray(cities)).toBe(true);
      expect(cities).toHaveLength(5);
    });

    it('should return city names as non-empty strings when called', () => {
      const cities = getCityList();
      cities.forEach((city: string) => {
        expect(typeof city).toBe('string');
        expect(city.length).toBeGreaterThan(0);
      });
    });
  });

  describe('searchCity', () => {
    it('should return matching cities when given a partial city name', () => {
      const results = searchCity('New');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some((c: string) => c.includes('New'))).toBe(true);
    });

    it('should return case-insensitive results when given lowercase input', () => {
      const results = searchCity('london');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('getFiveDayForecast', () => {
    it('should return exactly 5 forecast entries when given a valid city', () => {
      const forecast = getFiveDayForecast('New York');
      expect(forecast).toHaveLength(5);
    });

    it('should include high and low temperatures for each forecast day', () => {
      const forecast = getFiveDayForecast('Tokyo');
      forecast.forEach((day: { high: number; low: number; date: string; condition: string }) => {
        expect(day).toHaveProperty('high');
        expect(day).toHaveProperty('low');
        expect(day).toHaveProperty('date');
        expect(day).toHaveProperty('condition');
        expect(day.high).toBeGreaterThanOrEqual(day.low);
      });
    });
  });

  describe('getHourlyForecast', () => {
    it('should return 24 hourly entries when given a valid city', () => {
      const hourly = getHourlyForecast('Paris');
      expect(hourly).toHaveLength(24);
    });

    it('should contain temperature and hour for each hourly entry', () => {
      const hourly = getHourlyForecast('Sydney');
      hourly.forEach((entry: { hour: number; temperature: number }) => {
        expect(entry).toHaveProperty('hour');
        expect(entry).toHaveProperty('temperature');
        expect(entry.hour).toBeGreaterThanOrEqual(0);
        expect(entry.hour).toBeLessThanOrEqual(23);
      });
    });
  });

  // --- Edge Case Tests ---

  describe('edge cases', () => {
    it('should return null when getWeatherForCity is called with an empty string', () => {
      const result = getWeatherForCity('');
      expect(result).toBeNull();
    });

    it('should return null when getWeatherForCity is called with an unsupported city', () => {
      const result = getWeatherForCity('Atlantis');
      expect(result).toBeNull();
    });

    it('should return an empty array when searchCity is called with an empty string', () => {
      const results = searchCity('');
      expect(results).toEqual([]);
    });

    it('should return an empty array when searchCity finds no matching cities', () => {
      const results = searchCity('zzzzz');
      expect(results).toEqual([]);
    });

    it('should handle whitespace-padded city names in getWeatherForCity', () => {
      const result = getWeatherForCity('  New York  ');
      expect(result).not.toBeNull();
      expect(result?.city).toBe('New York');
    });
  });

  // --- Utility Function Tests ---

  describe('formatTemperature', () => {
    it('should format a positive temperature with degree symbol when given Celsius', () => {
      const formatted = formatTemperature(25, 'C');
      expect(formatted).toBe('25°C');
    });

    it('should format a negative temperature correctly when given a below-zero value', () => {
      const formatted = formatTemperature(-5, 'C');
      expect(formatted).toBe('-5°C');
    });

    it('should format temperature in Fahrenheit when unit is F', () => {
      const formatted = formatTemperature(77, 'F');
      expect(formatted).toBe('77°F');
    });

    it('should handle zero temperature correctly', () => {
      const formatted = formatTemperature(0, 'C');
      expect(formatted).toBe('0°C');
    });
  });

  describe('getWeatherIcon', () => {
    it('should return a sun icon identifier when condition is sunny', () => {
      const icon = getWeatherIcon('sunny');
      expect(icon).toBeDefined();
      expect(typeof icon).toBe('string');
      expect(icon.length).toBeGreaterThan(0);
    });

    it('should return a cloud icon identifier when condition is cloudy', () => {
      const icon = getWeatherIcon('cloudy');
      expect(icon).toBeDefined();
      expect(icon).not.toBe(getWeatherIcon('sunny'));
    });

    it('should return a rain icon identifier when condition is rainy', () => {
      const icon = getWeatherIcon('rainy');
      expect(icon).toBeDefined();
    });

    it('should return a default icon when given an unknown condition', () => {
      const icon = getWeatherIcon('volcanic_ash');
      expect(icon).toBeDefined();
      expect(typeof icon).toBe('string');
    });
  });

  describe('getWindDirection', () => {
    it('should return N when degrees is 0', () => {
      expect(getWindDirection(0)).toBe('N');
    });

    it('should return E when degrees is 90', () => {
      expect(getWindDirection(90)).toBe('E');
    });

    it('should return S when degrees is 180', () => {
      expect(getWindDirection(180)).toBe('S');
    });

    it('should return W when degrees is 270', () => {
      expect(getWindDirection(270)).toBe('W');
    });

    it('should return N when degrees is 360 (full rotation)', () => {
      expect(getWindDirection(360)).toBe('N');
    });
  });

  // --- Error Handling Tests ---

  describe('error handling', () => {
    it('should return null when getFiveDayForecast is called with an unsupported city', () => {
      const result = getFiveDayForecast('Atlantis');
      expect(result).toBeNull();
    });

    it('should return null when getHourlyForecast is called with an unsupported city', () => {
      const result = getHourlyForecast('Atlantis');
      expect(result).toBeNull();
    });
  });
});

// ============================================================
// UNIT TESTS — Theme Module
// ============================================================

describe('theme module', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    localStorage.clear();
  });

  it('should default to light mode when no preference is stored', () => {
    initTheme();
    expect(isDarkMode()).toBe(false);
  });

  it('should toggle to dark mode when toggleDarkMode is called from light mode', () => {
    initTheme();
    toggleDarkMode();
    expect(isDarkMode()).toBe(true);
  });

  it('should toggle back to light mode when toggleDarkMode is called twice', () => {
    initTheme();
    toggleDarkMode();
    toggleDarkMode();
    expect(isDarkMode()).toBe(false);
  });

  it('should persist dark mode preference to localStorage when toggled', () => {
    initTheme();
    toggleDarkMode();
    expect(localStorage.getItem('darkMode')).toBe('true');
  });

  it('should restore dark mode from localStorage when initTheme is called', () => {
    localStorage.setItem('darkMode', 'true');
    initTheme();
    expect(isDarkMode()).toBe(true);
  });

  it('should add dark-mode class to document element when dark mode is enabled', () => {
    initTheme();
    toggleDarkMode();
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
  });
});
