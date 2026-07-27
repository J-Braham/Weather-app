'use client';

import { useState } from 'react';
import {FORECAST_QUERY, GEOCODING_QUERY, SearchParams} from "@/app/api/routing";
import {ForecastDay, HourlyData, WeatherGraph, WeatherGraphProps} from "@/app/components/WeatherGraph";

export default function Home() {
  //Form states for location
  const [city, setCity] = useState('Manchester');
  const [postcode, setPostcode] = useState('');
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  //States for storing forecasts
  const [weather, setWeather] = useState<WeatherGraphProps| null>(null);
  //Perfunctory states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (
      params: SearchParams) => {
    //Return early if all inputs are empty, need both lat and long if only that
    if (!params.city.trim() && !params.postcode.trim() && (!params.lat || !params.lng)) return;
    setLoading(true);
    setError(null);

    try {
      const query = GEOCODING_QUERY(params)
      const geoRes = await fetch(query);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Location not found. Please try another location.');
      }

      const topResult = geoData.results[0];
      const targetLat = topResult.geometry.lat;
      const targetLng = topResult.geometry.lng;

      const locationName = topResult.formatted;

      const weatherRes = await fetch(FORECAST_QUERY(targetLat, targetLng));
      if (!weatherRes.ok) throw new Error('Failed to fetch weather forecast data.');

      const weatherData = await weatherRes.json();

      const forecast: ForecastDay[] = weatherData.daily.time.map((date: string, idx: number) => ({
        date,
        maxTemp: weatherData.daily.temperature_2m_max[idx],
        minTemp: weatherData.daily.temperature_2m_min[idx],
      }));
      const hourly: HourlyData[] = weatherData.hourly.time.map((time: string, idx: number) => ({
        time,
        temp: weatherData.hourly.temperature_2m[idx],
      }));

      setWeather({ location: locationName, forecast, hourly });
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
              e.preventDefault();
              handleSearch({city, postcode, lat, lng});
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
        {/* My location button */}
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
        {weather && <WeatherGraph {...weather}/>}
      </main>
  );
}