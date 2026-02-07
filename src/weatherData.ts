/** Supported weather condition types */
type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'partly-cloudy';

/** Current weather data for a city */
interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDegrees: number;
  uvIndex: number;
  condition: WeatherCondition;
  city: string;
}

/** Single day forecast entry */
interface ForecastDay {
  high: number;
  low: number;
  date: string;
  condition: WeatherCondition;
}

/** Single hourly forecast entry */
interface HourlyEntry {
  hour: number;
  temperature: number;
}

/** Number of supported cities in the mock data set */
const SUPPORTED_CITY_COUNT = 5;

/** Number of days in the extended forecast */
const FORECAST_DAYS = 5;

/** Number of hours in a full day */
const HOURS_IN_DAY = 24;

/** Compass direction count for wind calculations */
const COMPASS_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

/** Degrees per compass sector */
const DEGREES_PER_SECTOR = 45;

/** Half-sector offset for rounding to nearest direction */
const HALF_SECTOR = 22.5;

/** Full rotation in degrees */
const FULL_ROTATION = 360;

/** Mock weather data for all supported cities */
const CITY_WEATHER_DATA: Record<string, CurrentWeather> = {
  'New York': {
    temperature: 22,
    humidity: 65,
    windSpeed: 15,
    windDegrees: 180,
    uvIndex: 6,
    condition: 'partly-cloudy',
    city: 'New York',
  },
  'London': {
    temperature: 14,
    humidity: 78,
    windSpeed: 20,
    windDegrees: 225,
    uvIndex: 3,
    condition: 'cloudy',
    city: 'London',
  },
  'Tokyo': {
    temperature: 28,
    humidity: 70,
    windSpeed: 10,
    windDegrees: 90,
    uvIndex: 8,
    condition: 'sunny',
    city: 'Tokyo',
  },
  'Paris': {
    temperature: 18,
    humidity: 60,
    windSpeed: 12,
    windDegrees: 270,
    uvIndex: 5,
    condition: 'partly-cloudy',
    city: 'Paris',
  },
  'Sydney': {
    temperature: 26,
    humidity: 55,
    windSpeed: 18,
    windDegrees: 0,
    uvIndex: 9,
    condition: 'sunny',
    city: 'Sydney',
  },
};

/** Mock 5-day forecast data for all supported cities */
const CITY_FORECAST_DATA: Record<string, ForecastDay[]> = {
  'New York': [
    { high: 24, low: 18, date: '2026-02-07', condition: 'partly-cloudy' },
    { high: 22, low: 16, date: '2026-02-08', condition: 'cloudy' },
    { high: 20, low: 14, date: '2026-02-09', condition: 'rainy' },
    { high: 23, low: 17, date: '2026-02-10', condition: 'sunny' },
    { high: 25, low: 19, date: '2026-02-11', condition: 'sunny' },
  ],
  'London': [
    { high: 16, low: 10, date: '2026-02-07', condition: 'cloudy' },
    { high: 14, low: 9, date: '2026-02-08', condition: 'rainy' },
    { high: 13, low: 8, date: '2026-02-09', condition: 'rainy' },
    { high: 15, low: 10, date: '2026-02-10', condition: 'cloudy' },
    { high: 17, low: 11, date: '2026-02-11', condition: 'partly-cloudy' },
  ],
  'Tokyo': [
    { high: 30, low: 24, date: '2026-02-07', condition: 'sunny' },
    { high: 29, low: 23, date: '2026-02-08', condition: 'sunny' },
    { high: 27, low: 22, date: '2026-02-09', condition: 'partly-cloudy' },
    { high: 28, low: 23, date: '2026-02-10', condition: 'cloudy' },
    { high: 31, low: 25, date: '2026-02-11', condition: 'sunny' },
  ],
  'Paris': [
    { high: 20, low: 14, date: '2026-02-07', condition: 'partly-cloudy' },
    { high: 19, low: 13, date: '2026-02-08', condition: 'cloudy' },
    { high: 17, low: 12, date: '2026-02-09', condition: 'rainy' },
    { high: 21, low: 15, date: '2026-02-10', condition: 'sunny' },
    { high: 22, low: 16, date: '2026-02-11', condition: 'sunny' },
  ],
  'Sydney': [
    { high: 28, low: 22, date: '2026-02-07', condition: 'sunny' },
    { high: 27, low: 21, date: '2026-02-08', condition: 'sunny' },
    { high: 25, low: 20, date: '2026-02-09', condition: 'partly-cloudy' },
    { high: 29, low: 23, date: '2026-02-10', condition: 'sunny' },
    { high: 30, low: 24, date: '2026-02-11', condition: 'sunny' },
  ],
};

/**
 * Generates mock hourly forecast data for a city based on its current weather.
 * Temperatures vary sinusoidally around the current temperature.
 */
function generateHourlyData(city: string): HourlyEntry[] {
  const weather = CITY_WEATHER_DATA[city];
  if (!weather) {
    return [];
  }

  const baseTemp = weather.temperature;
  const entries: HourlyEntry[] = [];

  for (let hour = 0; hour < HOURS_IN_DAY; hour++) {
    // Simulate temperature curve: cooler at night, warmer midday
    const offset = Math.round(Math.sin(((hour - 6) / HOURS_IN_DAY) * Math.PI * 2) * 4);
    entries.push({
      hour,
      temperature: baseTemp + offset,
    });
  }

  return entries;
}

/**
 * Returns current weather data for a given city.
 * @param cityName - Name of the city (case-sensitive, whitespace is trimmed)
 * @returns Weather data object or null if city is not supported
 */
export function getWeatherForCity(cityName: string): CurrentWeather | null {
  if (!cityName || !cityName.trim()) {
    return null;
  }

  const trimmed = cityName.trim();
  const data = CITY_WEATHER_DATA[trimmed];

  return data ? { ...data } : null;
}

/**
 * Returns the list of all supported city names.
 * @returns Array of city name strings
 */
export function getCityList(): string[] {
  return Object.keys(CITY_WEATHER_DATA);
}

/**
 * Searches for cities matching a partial query string (case-insensitive).
 * @param query - Partial city name to search for
 * @returns Array of matching city names, or empty array if no matches
 */
export function searchCity(query: string): string[] {
  if (!query || !query.trim()) {
    return [];
  }

  const lowerQuery = query.toLowerCase().trim();

  return getCityList().filter((city) =>
    city.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Returns the 24-hour forecast for a given city.
 * @param cityName - Name of the city
 * @returns Array of 24 hourly entries or null if city is not supported
 */
export function getHourlyForecast(cityName: string): HourlyEntry[] | null {
  if (!CITY_WEATHER_DATA[cityName]) {
    return null;
  }

  return generateHourlyData(cityName);
}

/**
 * Returns the 5-day forecast for a given city.
 * @param cityName - Name of the city
 * @returns Array of 5 forecast day entries or null if city is not supported
 */
export function getFiveDayForecast(cityName: string): ForecastDay[] | null {
  const forecast = CITY_FORECAST_DATA[cityName];

  return forecast ? forecast.map((day) => ({ ...day })) : null;
}

/**
 * Formats a temperature value with a degree symbol and unit suffix.
 * @param temp - Temperature value
 * @param unit - Temperature unit ('C' for Celsius, 'F' for Fahrenheit)
 * @returns Formatted temperature string (e.g., "25°C")
 */
export function formatTemperature(temp: number, unit: 'C' | 'F'): string {
  return `${temp}°${unit}`;
}

/** Weather icon identifiers mapped to conditions */
const WEATHER_ICONS: Record<string, string> = {
  sunny: '☀️',
  cloudy: '☁️',
  rainy: '🌧️',
  snowy: '❄️',
  'partly-cloudy': '⛅',
};

/** Default icon for unrecognized weather conditions */
const DEFAULT_WEATHER_ICON = '🌡️';

/**
 * Returns a weather icon identifier for a given condition.
 * @param condition - Weather condition string
 * @returns Icon identifier string
 */
export function getWeatherIcon(condition: string): string {
  return WEATHER_ICONS[condition] ?? DEFAULT_WEATHER_ICON;
}

/**
 * Converts wind direction in degrees to a compass direction string.
 * @param degrees - Wind direction in degrees (0-360)
 * @returns Compass direction string (N, NE, E, SE, S, SW, W, NW)
 */
export function getWindDirection(degrees: number): string {
  const normalized = ((degrees % FULL_ROTATION) + FULL_ROTATION) % FULL_ROTATION;
  const index = Math.round(normalized / DEGREES_PER_SECTOR) % COMPASS_DIRECTIONS.length;

  return COMPASS_DIRECTIONS[index];
}
