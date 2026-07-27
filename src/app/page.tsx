'use client';

import { useState } from 'react';
import {FORECAST_QUERY, GEOCODING_QUERY} from "@/app/api/routing";

interface ForecastDay {
  date: string;
  maxTemp: number;
  minTemp: number;
}

export default function Home() {
  const [city, setCity] = useState('Manchester');
  const [weather, setWeather] = useState<{ location: string; forecast: ForecastDay[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchCity: string) => {
    if (!searchCity.trim()) return;
    setLoading(true);
    setError(null);

    try {
      // 1. Geocoding API call
      console.log(GEOCODING_QUERY(searchCity))
      const geoRes = await fetch(GEOCODING_QUERY(searchCity));
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Location not found. Please try another location.');
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // 2. Weather Forecast API call
      const weatherRes = await fetch(FORECAST_QUERY(latitude, longitude));
      const weatherData = await weatherRes.json();

      const forecast: ForecastDay[] = weatherData.daily.time.map((date: string, idx: number) => ({
        date,
        maxTemp: weatherData.daily.temperature_2m_max[idx],
        minTemp: weatherData.daily.temperature_2m_min[idx],
      }));

      const locationName = `${name}, ${country}`;
      setWeather({ location: locationName, forecast });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch weather details.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
      <main className="max-w-2xl mx-auto p-6 font-sans">
        <h1 className="text-3xl font-bold mb-6 text-center">Weather Forecast</h1>
        <div>Search by City, First half of postcode?</div>
        {/* Search Bar */}
        <div className="flex gap-2 mb-4">

          <input
              type="text"
              placeholder="Enter city name..."
              className="flex-1 p-2 border rounded shadow-sm text-black"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(city)}
          />
          <button
              onClick={() => handleSearch(city)}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Error Message */}
        {error && <div className="p-4 bg-red-100 text-red-700 rounded mb-4">{error}</div>}

        {/* Forecast Data */}
        {weather && (
            <div>
              <h2 className="text-xl font-bold mb-4">{weather.location}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {weather.forecast.map((day) => {
                  return (
                      <div key={day.date} className="p-3 bg-gray-50 rounded text-center border">
                        <p className="text-xs text-gray-500">{day.date}</p>
                        <p className="text-lg text-red-600 mt-1">{day.maxTemp}°C</p>
                        <p className="text-sm text-blue-600">{day.minTemp}°C</p>
                      </div>
                  );
                })}
              </div>
            </div>
        )}
      </main>
  );
}