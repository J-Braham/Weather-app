export const GEOCODING_URL =
    "https://geocoding-api.open-meteo.com/v1/"
export const GEOCODING_QUERY = (query: string) => {
    return GEOCODING_URL + `search?name=${encodeURIComponent(query)}` +
    `&count=1&language=en&format=json`
}

export const FORECAST_URL = 'https://api.open-meteo.com/v1/'

export const FORECAST_QUERY = (latitude: string, longitude: string) => {
    return FORECAST_URL + `forecast?` +
        `latitude=${latitude}&` +
        `longitude=${longitude}` +
        `&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
}