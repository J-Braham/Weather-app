'use client';

import { useState } from 'react';
import {FORECAST_QUERY, GEOCODING_QUERY, SearchParams} from "@/app/api/routing";

interface ForecastDay {
  date: string;
  maxTemp: number;
  minTemp: number;
}

export default function Home() {
  const [city, setCity] = useState('Manchester');
  const [postcode, setPostcode] = useState('');
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');

  const [weather, setWeather] = useState<{ location: string; forecast: ForecastDay[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (
      params: SearchParams) => {
    // 2. Return early if all inputs are empty, need both lat and long if only that

    if (!params.city.trim() && !params.postcode.trim() && (!params.lat || !params.lng)) return;
    setLoading(true);
    setError(null);

    try {
      // 1. Geocoding API call
      const query = GEOCODING_QUERY(params)

      console.log(query)
      const geoRes = await fetch(query);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Location not found. Please try another location.');
      }

      const topResult = geoData.results[0];
      const targetLat = topResult.geometry.lat;
      const targetLng = topResult.geometry.lng;

      // Extract place name (OpenCage provides a nicely formatted string)
      const locationName = topResult.formatted;

      // 2. Open-Meteo Weather API Call
      const weatherRes = await fetch(FORECAST_QUERY(targetLat, targetLng));
      if (!weatherRes.ok) throw new Error('Failed to fetch weather forecast data.');

      const weatherData = await weatherRes.json();

      const forecast: ForecastDay[] = weatherData.daily.time.map((date: string, idx: number) => ({
        date,
        maxTemp: weatherData.daily.temperature_2m_max[idx],
        minTemp: weatherData.daily.temperature_2m_min[idx],
      }));

      setWeather({ location: locationName, forecast });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch weather details.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const searchMyLocation = () => {
      if (!navigator.geolocation) return setError("Geolocation not supported");
      setLoading(true);
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Fetch weather directly using latitude and longitude
        await handleSearch({city : '', postcode: '', lat: latitude.toString(), lng: longitude.toString()});
      });
  }

  return (
      <main className="max-w-2xl mx-auto p-6 font-sans">
        <h1 className="text-3xl font-bold mb-6 text-center">Weather Forecast</h1>
        {/* Wrap everything in a single form */}
        <form
            onSubmit={(e) => {
              e.preventDefault(); // Prevents page reload
              handleSearch({city, postcode, lat, lng}); // Pass your state values
            }}
            className="flex flex-col gap-4 max-w-md mx-auto mb-6"
        >
          <p className="text-sm text-gray-600 font-medium">
            Search by entering any field below:
          </p>

          {/* City Field */}
          <div className="flex flex-col gap-1">
            <label htmlFor="city" className="text-sm font-semibold text-gray-700">
              City Name
            </label>
            <input
                id="city"
                type="text"
                placeholder="e.g. London"
                className="p-2 border rounded shadow-sm text-black focus:ring-2 focus:ring-blue-500 outline-none"
                value={city}
                onChange={(e) => setCity(e.target.value)}
            />
          </div>

          {/* Postcode Field */}
          <div className="flex flex-col gap-1">
            <label htmlFor="postcode" className="text-sm font-semibold text-gray-700">
              Postcode (or Outward Code)
            </label>
            <input
                id="postcode"
                type="text"
                placeholder="e.g. SW1A or SW1A 1AA"
                className="p-2 border rounded shadow-sm text-black focus:ring-2 focus:ring-blue-500 outline-none"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
            />
          </div>
          {/* Side-by-Side Coordinates Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="latitude" className="text-sm font-semibold text-gray-700">
                Latitude
              </label>
              <input
                  id="latitude"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  placeholder="e.g. 51.5074"
                  className="p-2 border rounded shadow-sm text-black"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="longitude" className="text-sm font-semibold text-gray-700">
                Longitude
              </label>
              <input
                  id="longitude"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  placeholder="e.g. -0.1278"
                  className="p-2 border rounded shadow-sm text-black"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
              type="submit"
              disabled={!city.trim() && !postcode.trim() && (!lat || !lng)} // Disable if not enough info
              className="mt-2 px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center',}}>
          <button
              onClick={searchMyLocation}
              className="px-4 py-2 bg-blue-400 text-white font-small rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Find my location'}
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