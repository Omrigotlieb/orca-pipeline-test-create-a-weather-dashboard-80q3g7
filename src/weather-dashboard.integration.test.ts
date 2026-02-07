import { describe, it, expect, beforeEach, vi } from 'vitest';

import {
  getWeatherForCity,
  getFiveDayForecast,
  getHourlyForecast,
  searchCity,
  getCityList,
} from './weatherData';

import {
  renderDashboard,
  updateCityWeather,
  renderForecast,
  renderHourlyChart,
  handleCitySearch,
} from './dashboard';

import {
  toggleDarkMode,
  initTheme,
  isDarkMode,
} from './theme';

// ============================================================
// INTEGRATION TESTS — Dashboard + Data Layer
// ============================================================

describe('Dashboard Integration', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
    document.documentElement.className = '';
  });

  describe('city search and weather display flow', () => {
    it('should render weather data for a city when user searches and selects a city', () => {
      renderDashboard(document.body);

      const results = searchCity('New');
      expect(results.length).toBeGreaterThan(0);

      const cityName = results[0];
      updateCityWeather(cityName);

      const tempDisplay = document.querySelector('[data-testid="current-temperature"]');
      expect(tempDisplay).not.toBeNull();
      expect(tempDisplay!.textContent).toBeTruthy();
    });

    it('should update forecast section when a new city is selected', () => {
      renderDashboard(document.body);
      updateCityWeather('Tokyo');

      const forecastCards = document.querySelectorAll('[data-testid="forecast-day"]');
      expect(forecastCards.length).toBe(5);
    });

    it('should display search results matching user input in the search dropdown', () => {
      renderDashboard(document.body);

      const results = handleCitySearch('Lon');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some((r: string) => r.toLowerCase().includes('lon'))).toBe(true);
    });

    it('should show empty state when search query matches no cities', () => {
      renderDashboard(document.body);

      const results = handleCitySearch('xyznonexistent');
      expect(results).toEqual([]);
    });
  });

  describe('weather data consistency across views', () => {
    it('should display consistent temperature between current weather and hourly chart for the same city', () => {
      const city = 'Paris';
      const currentWeather = getWeatherForCity(city);
      const hourly = getHourlyForecast(city);

      expect(currentWeather).not.toBeNull();
      expect(hourly).not.toBeNull();

      // Current temp should be within the range of today's hourly temps
      const temps = hourly!.map((h: { temperature: number }) => h.temperature);
      const minTemp = Math.min(...temps);
      const maxTemp = Math.max(...temps);
      expect(currentWeather!.temperature).toBeGreaterThanOrEqual(minTemp - 5);
      expect(currentWeather!.temperature).toBeLessThanOrEqual(maxTemp + 5);
    });

    it('should have the first forecast day temperature consistent with current temperature', () => {
      const city = 'London';
      const current = getWeatherForCity(city);
      const forecast = getFiveDayForecast(city);

      expect(current).not.toBeNull();
      expect(forecast).not.toBeNull();

      // Current temp should be between the first day's low and high
      const firstDay = forecast![0];
      expect(current!.temperature).toBeGreaterThanOrEqual(firstDay.low - 5);
      expect(current!.temperature).toBeLessThanOrEqual(firstDay.high + 5);
    });
  });

  describe('theme integration with dashboard rendering', () => {
    it('should apply dark mode styles to dashboard when dark mode is toggled on', () => {
      initTheme();
      renderDashboard(document.body);

      toggleDarkMode();
      expect(isDarkMode()).toBe(true);
      expect(document.documentElement.classList.contains('dark-mode')).toBe(true);

      // Dashboard container should exist and be within dark mode context
      const dashboard = document.querySelector('[data-testid="dashboard"]');
      expect(dashboard).not.toBeNull();
    });

    it('should preserve weather data display when toggling between light and dark mode', () => {
      initTheme();
      renderDashboard(document.body);
      updateCityWeather('Sydney');

      const tempBefore = document.querySelector('[data-testid="current-temperature"]')?.textContent;

      toggleDarkMode();

      const tempAfter = document.querySelector('[data-testid="current-temperature"]')?.textContent;
      expect(tempAfter).toBe(tempBefore);
    });
  });

  describe('full dashboard render with all components', () => {
    it('should render all major sections when dashboard is initialized with a default city', () => {
      renderDashboard(document.body);
      updateCityWeather('New York');

      // Verify all major UI sections exist
      expect(document.querySelector('[data-testid="dashboard"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="current-temperature"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="humidity-card"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="wind-card"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="uv-card"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="forecast-section"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="hourly-chart"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="city-search"]')).not.toBeNull();
      expect(document.querySelector('[data-testid="dark-mode-toggle"]')).not.toBeNull();
    });

    it('should render weather icon with animation class for the current condition', () => {
      renderDashboard(document.body);
      updateCityWeather('Tokyo');

      const weatherIcon = document.querySelector('[data-testid="weather-icon"]');
      expect(weatherIcon).not.toBeNull();
      expect(weatherIcon!.classList.contains('animated')).toBe(true);
    });

    it('should render hourly chart data points when city weather is loaded', () => {
      renderDashboard(document.body);
      renderHourlyChart('Paris');

      const chartPoints = document.querySelectorAll('[data-testid="chart-point"]');
      expect(chartPoints.length).toBe(24);
    });

    it('should display all supported cities when getCityList results are rendered', () => {
      const cities = getCityList();
      renderDashboard(document.body);

      cities.forEach((city: string) => {
        const weather = getWeatherForCity(city);
        expect(weather).not.toBeNull();
        expect(weather!.city).toBe(city);
      });
    });
  });
});
