import { describe, it, expect, beforeEach } from 'vitest';

import {
  renderDashboard,
  updateCityWeather,
  renderForecast,
  renderHourlyChart,
  handleCitySearch,
} from './dashboard';

import {
  getWeatherForCity,
  getHourlyForecast,
  getFiveDayForecast,
  searchCity,
  getWeatherIcon,
  getWindDirection,
  formatTemperature,
} from './weatherData';

import { initTheme, toggleDarkMode, isDarkMode } from './theme';

// ============================================================
// COVERAGE TESTS — Dashboard guard clauses and edge cases
// ============================================================

describe('Dashboard guard clauses', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.className = '';
    localStorage.clear();
  });

  describe('updateCityWeather without renderDashboard', () => {
    it('should return early without errors when dashboardContainer is null', () => {
      // Call updateCityWeather before renderDashboard — dashboardContainer is null
      expect(() => updateCityWeather('New York')).not.toThrow();
    });

    it('should return early when given an invalid city name', () => {
      renderDashboard(document.body);
      expect(() => updateCityWeather('Atlantis')).not.toThrow();
      const tempDisplay = document.querySelector('[data-testid="current-temperature"]');
      expect(tempDisplay!.textContent).toBe('');
    });
  });

  describe('renderForecast guard clauses', () => {
    it('should return early without errors when dashboardContainer is null', () => {
      expect(() => renderForecast('New York')).not.toThrow();
    });

    it('should return early when given an unsupported city', () => {
      renderDashboard(document.body);
      renderForecast('Atlantis');
      const forecastCards = document.querySelectorAll('[data-testid="forecast-day"]');
      expect(forecastCards.length).toBe(0);
    });
  });

  describe('renderHourlyChart guard clauses', () => {
    it('should return early without errors when dashboardContainer is null', () => {
      expect(() => renderHourlyChart('New York')).not.toThrow();
    });

    it('should return early when given an unsupported city', () => {
      renderDashboard(document.body);
      renderHourlyChart('Atlantis');
      const chartPoints = document.querySelectorAll('[data-testid="chart-point"]');
      expect(chartPoints.length).toBe(0);
    });
  });

  describe('handleCitySearch edge cases', () => {
    it('should return empty array for whitespace-only query', () => {
      const results = handleCitySearch('   ');
      expect(results).toEqual([]);
    });
  });
});

// ============================================================
// COVERAGE TESTS — weatherData edge cases
// ============================================================

describe('weatherData additional coverage', () => {
  describe('getWeatherIcon additional conditions', () => {
    it('should return a snow icon for snowy condition', () => {
      const icon = getWeatherIcon('snowy');
      expect(icon).toBeDefined();
      expect(icon).toBe('❄️');
    });

    it('should return a partly-cloudy icon for partly-cloudy condition', () => {
      const icon = getWeatherIcon('partly-cloudy');
      expect(icon).toBe('⛅');
    });
  });

  describe('getWindDirection additional angles', () => {
    it('should return NE for 45 degrees', () => {
      expect(getWindDirection(45)).toBe('NE');
    });

    it('should return SE for 135 degrees', () => {
      expect(getWindDirection(135)).toBe('SE');
    });

    it('should return SW for 225 degrees', () => {
      expect(getWindDirection(225)).toBe('SW');
    });

    it('should return NW for 315 degrees', () => {
      expect(getWindDirection(315)).toBe('NW');
    });

    it('should handle negative degrees', () => {
      expect(getWindDirection(-90)).toBe('W');
    });

    it('should handle degrees greater than 360', () => {
      expect(getWindDirection(450)).toBe('E');
    });
  });

  describe('searchCity additional cases', () => {
    it('should return matching cities for whitespace-padded query', () => {
      const results = searchCity('  tok  ');
      expect(results.length).toBeGreaterThan(0);
      expect(results).toContain('Tokyo');
    });
  });

  describe('getHourlyForecast data integrity', () => {
    it('should return sequential hours from 0 to 23', () => {
      const hourly = getHourlyForecast('New York');
      expect(hourly).not.toBeNull();
      hourly!.forEach((entry, index) => {
        expect(entry.hour).toBe(index);
      });
    });
  });

  describe('getFiveDayForecast data integrity', () => {
    it('should return forecast with valid date strings', () => {
      const forecast = getFiveDayForecast('Sydney');
      expect(forecast).not.toBeNull();
      forecast!.forEach((day) => {
        expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      });
    });
  });
});

// ============================================================
// COVERAGE TESTS — theme additional edge cases
// ============================================================

describe('theme additional coverage', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    localStorage.clear();
  });

  it('should remove dark-mode class when toggling back to light mode', () => {
    initTheme();
    toggleDarkMode();
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
    toggleDarkMode();
    expect(document.documentElement.classList.contains('dark-mode')).toBe(false);
  });

  it('should apply dark-mode class when initTheme loads stored dark mode', () => {
    localStorage.setItem('darkMode', 'true');
    initTheme();
    expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
  });

  it('should default to light mode when localStorage has non-true value', () => {
    localStorage.setItem('darkMode', 'false');
    initTheme();
    expect(isDarkMode()).toBe(false);
    expect(document.documentElement.classList.contains('dark-mode')).toBe(false);
  });
});

// ============================================================
// COVERAGE TESTS — Dashboard content verification
// ============================================================

describe('Dashboard content verification', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('should display formatted humidity text when weather is loaded', () => {
    renderDashboard(document.body);
    updateCityWeather('London');
    const humidityCard = document.querySelector('[data-testid="humidity-card"]');
    expect(humidityCard!.textContent).toContain('Humidity:');
    expect(humidityCard!.textContent).toContain('%');
  });

  it('should display wind speed and direction when weather is loaded', () => {
    renderDashboard(document.body);
    updateCityWeather('Paris');
    const windCard = document.querySelector('[data-testid="wind-card"]');
    expect(windCard!.textContent).toContain('Wind:');
    expect(windCard!.textContent).toContain('km/h');
  });

  it('should display UV index when weather is loaded', () => {
    renderDashboard(document.body);
    updateCityWeather('Sydney');
    const uvCard = document.querySelector('[data-testid="uv-card"]');
    expect(uvCard!.textContent).toContain('UV Index:');
  });

  it('should display weather icon for current condition', () => {
    renderDashboard(document.body);
    updateCityWeather('Tokyo');
    const weatherIcon = document.querySelector('[data-testid="weather-icon"]');
    expect(weatherIcon!.textContent).toBe('☀️');
  });

  it('should display formatted temperature in Celsius', () => {
    renderDashboard(document.body);
    updateCityWeather('New York');
    const tempDisplay = document.querySelector('[data-testid="current-temperature"]');
    expect(tempDisplay!.textContent).toBe('22°C');
  });

  it('should update forecast cards with correct high/low format', () => {
    renderDashboard(document.body);
    updateCityWeather('Tokyo');
    const forecastCards = document.querySelectorAll('[data-testid="forecast-day"]');
    expect(forecastCards.length).toBe(5);
    const firstCard = forecastCards[0];
    expect(firstCard.textContent).toContain('°C');
    expect(firstCard.textContent).toContain('/');
  });

  it('should update hourly chart points with time and temperature', () => {
    renderDashboard(document.body);
    updateCityWeather('Paris');
    const chartPoints = document.querySelectorAll('[data-testid="chart-point"]');
    expect(chartPoints.length).toBe(24);
    expect(chartPoints[0].textContent).toContain('0:00');
    expect(chartPoints[0].textContent).toContain('°C');
  });

  it('should replace forecast cards when switching cities', () => {
    renderDashboard(document.body);
    updateCityWeather('New York');
    updateCityWeather('London');
    const forecastCards = document.querySelectorAll('[data-testid="forecast-day"]');
    expect(forecastCards.length).toBe(5);
  });

  it('should replace hourly chart points when switching cities', () => {
    renderDashboard(document.body);
    updateCityWeather('New York');
    updateCityWeather('Sydney');
    const chartPoints = document.querySelectorAll('[data-testid="chart-point"]');
    expect(chartPoints.length).toBe(24);
  });
});
