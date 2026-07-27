export interface SearchParams {
    city: string;
    postcode: string;
    lat? : string;
    lng? : string;
}

export const GEOCODING_URL =
    "https://api.opencagedata.com/geocode/v1/json?key=${OPENCAGE_API_KEY}&no_annotations=1"

export const GEOCODING_QUERY = ({ city = '', postcode = '', lat, lng }: SearchQueryParams): string => {
    const apiKey = process.env.NEXT_PUBLIC_OPENCAGE_API_KEY;

    if (!apiKey) {
        console.error("OpenCage API Key is missing from environment variables!");
    }

    const trimmedCity = city.trim();
    const trimmedPostcode = postcode.trim();
    const parsedLat = lat ? parseFloat(lat) : undefined;
    const parsedLng = lng ? parseFloat(lng) : undefined;

    const hasCoords = parsedLat !== undefined && !isNaN(parsedLat) &&
        parsedLng !== undefined && !isNaN(parsedLng);
    const hasText = Boolean(trimmedCity || trimmedPostcode);

    // Base URL with API Key
    let url = `https://api.opencagedata.com/geocode/v1/json?key=${apiKey}&no_annotations=1`;

    if (hasText) {
        // 1. Forward Geocoding
        const textQuery = [trimmedCity, trimmedPostcode].filter(Boolean).join(', ');
        url += `&q=${encodeURIComponent(textQuery)}`;

        // Optional proximity biasing
        if (hasCoords) {
            url += `&proximity=${parsedLat},${parsedLng}`;
        }
    } else if (hasCoords) {
        // 2. Reverse Geocoding: OpenCage expects q=lat,lng
        url += `&q=${parsedLat},${parsedLng}`;
    }

    return url;
};

export const FORECAST_URL = 'https://api.open-meteo.com/v1/'

export const FORECAST_QUERY = (latitude: string, longitude: string) => {
    return FORECAST_URL + `forecast?` +
        `latitude=${latitude}&` +
        `longitude=${longitude}` +
        `&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
}