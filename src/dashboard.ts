import {
  getWeatherForCity,
  getFiveDayForecast,
  getHourlyForecast,
  searchCity,
  formatTemperature,
  getWeatherIcon,
  getWindDirection,
} from './weatherData';
import { initTheme, toggleDarkMode } from './theme';

/** Reference to the root container element for the dashboard */
let dashboardContainer: HTMLElement | null = null;

/**
 * Renders the complete dashboard skeleton into the provided container element.
 * Creates all major sections: search, weather display, forecast, and hourly chart.
 * @param container - The DOM element to render the dashboard into
 */
export function renderDashboard(container: HTMLElement): void {
  dashboardContainer = container;

  const dashboard = document.createElement('div');
  dashboard.setAttribute('data-testid', 'dashboard');
  dashboard.className = 'dashboard';

  // City search input
  const searchInput = document.createElement('input');
  searchInput.setAttribute('data-testid', 'city-search');
  searchInput.setAttribute('type', 'text');
  searchInput.setAttribute('placeholder', 'Search city...');
  searchInput.className = 'city-search';

  // Dark mode toggle button
  const darkModeToggle = document.createElement('button');
  darkModeToggle.setAttribute('data-testid', 'dark-mode-toggle');
  darkModeToggle.className = 'dark-mode-toggle';
  darkModeToggle.textContent = 'Toggle Dark Mode';

  // Current weather section
  const currentSection = document.createElement('div');
  currentSection.className = 'current-weather';

  const tempDisplay = document.createElement('div');
  tempDisplay.setAttribute('data-testid', 'current-temperature');
  tempDisplay.className = 'current-temperature';

  const weatherIcon = document.createElement('div');
  weatherIcon.setAttribute('data-testid', 'weather-icon');
  weatherIcon.className = 'weather-icon animated';

  const humidityCard = document.createElement('div');
  humidityCard.setAttribute('data-testid', 'humidity-card');
  humidityCard.className = 'info-card humidity-card';

  const windCard = document.createElement('div');
  windCard.setAttribute('data-testid', 'wind-card');
  windCard.className = 'info-card wind-card';

  const uvCard = document.createElement('div');
  uvCard.setAttribute('data-testid', 'uv-card');
  uvCard.className = 'info-card uv-card';

  currentSection.appendChild(tempDisplay);
  currentSection.appendChild(weatherIcon);
  currentSection.appendChild(humidityCard);
  currentSection.appendChild(windCard);
  currentSection.appendChild(uvCard);

  // Forecast section
  const forecastSection = document.createElement('div');
  forecastSection.setAttribute('data-testid', 'forecast-section');
  forecastSection.className = 'forecast-section';

  // Hourly chart section
  const hourlyChart = document.createElement('div');
  hourlyChart.setAttribute('data-testid', 'hourly-chart');
  hourlyChart.className = 'hourly-chart';

  // Assemble dashboard
  dashboard.appendChild(searchInput);
  dashboard.appendChild(darkModeToggle);
  dashboard.appendChild(currentSection);
  dashboard.appendChild(forecastSection);
  dashboard.appendChild(hourlyChart);

  container.appendChild(dashboard);

  // Initialize theme and wire up dark mode toggle
  initTheme();
  darkModeToggle.addEventListener('click', () => {
    toggleDarkMode();
  });

  // Wire up city search input
  searchInput.addEventListener('input', () => {
    const results = handleCitySearch(searchInput.value);
    if (results.length === 1) {
      updateCityWeather(results[0]);
    }
  });
}

/**
 * Updates the dashboard to display weather data for the specified city.
 * Populates current temperature, weather cards, forecast, and hourly chart.
 * @param cityName - Name of the city to display weather for
 */
export function updateCityWeather(cityName: string): void {
  const weather = getWeatherForCity(cityName);
  if (!weather || !dashboardContainer) {
    return;
  }

  // Update current temperature
  const tempDisplay = dashboardContainer.querySelector('[data-testid="current-temperature"]');
  if (tempDisplay) {
    tempDisplay.textContent = formatTemperature(weather.temperature, 'C');
  }

  // Update weather icon
  const weatherIcon = dashboardContainer.querySelector('[data-testid="weather-icon"]');
  if (weatherIcon) {
    weatherIcon.textContent = getWeatherIcon(weather.condition);
    weatherIcon.className = 'weather-icon animated';
  }

  // Update humidity card
  const humidityCard = dashboardContainer.querySelector('[data-testid="humidity-card"]');
  if (humidityCard) {
    humidityCard.textContent = `Humidity: ${weather.humidity}%`;
  }

  // Update wind card
  const windCard = dashboardContainer.querySelector('[data-testid="wind-card"]');
  if (windCard) {
    const direction = getWindDirection(weather.windDegrees);
    windCard.textContent = `Wind: ${weather.windSpeed} km/h ${direction}`;
  }

  // Update UV card
  const uvCard = dashboardContainer.querySelector('[data-testid="uv-card"]');
  if (uvCard) {
    uvCard.textContent = `UV Index: ${weather.uvIndex}`;
  }

  // Render forecast and hourly chart
  renderForecast(cityName);
  renderHourlyChart(cityName);
}

/**
 * Renders the 5-day forecast section for the specified city.
 * Creates individual forecast day cards with high/low temperatures and conditions.
 * @param cityName - Name of the city to render forecast for
 */
export function renderForecast(cityName: string): void {
  if (!dashboardContainer) {
    return;
  }

  const forecastSection = dashboardContainer.querySelector('[data-testid="forecast-section"]');
  if (!forecastSection) {
    return;
  }

  const forecast = getFiveDayForecast(cityName);
  if (!forecast) {
    return;
  }

  // Clear existing forecast cards
  forecastSection.innerHTML = '';

  forecast.forEach((day) => {
    const card = document.createElement('div');
    card.setAttribute('data-testid', 'forecast-day');
    card.className = 'forecast-day';

    const dateEl = document.createElement('div');
    dateEl.className = 'forecast-date';
    dateEl.textContent = day.date;

    const iconEl = document.createElement('div');
    iconEl.className = 'forecast-icon';
    iconEl.textContent = getWeatherIcon(day.condition);

    const tempsEl = document.createElement('div');
    tempsEl.className = 'forecast-temps';
    tempsEl.textContent = `${formatTemperature(day.high, 'C')} / ${formatTemperature(day.low, 'C')}`;

    card.appendChild(dateEl);
    card.appendChild(iconEl);
    card.appendChild(tempsEl);
    forecastSection.appendChild(card);
  });
}

/**
 * Renders the 24-hour chart for the specified city.
 * Creates individual data point elements for each hour.
 * @param cityName - Name of the city to render hourly chart for
 */
export function renderHourlyChart(cityName: string): void {
  if (!dashboardContainer) {
    return;
  }

  const hourlyChart = dashboardContainer.querySelector('[data-testid="hourly-chart"]');
  if (!hourlyChart) {
    return;
  }

  const hourly = getHourlyForecast(cityName);
  if (!hourly) {
    return;
  }

  // Clear existing chart points
  hourlyChart.innerHTML = '';

  hourly.forEach((entry) => {
    const point = document.createElement('div');
    point.setAttribute('data-testid', 'chart-point');
    point.className = 'chart-point';
    point.textContent = `${entry.hour}:00 ${formatTemperature(entry.temperature, 'C')}`;
    hourlyChart.appendChild(point);
  });
}

/**
 * Handles city search input by delegating to the searchCity function.
 * @param query - The search query string from user input
 * @returns Array of matching city names
 */
export function handleCitySearch(query: string): string[] {
  return searchCity(query);
}
