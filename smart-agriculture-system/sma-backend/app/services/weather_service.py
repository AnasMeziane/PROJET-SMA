"""Weather data service using Open-Meteo (free, no API key required)."""
import httpx


async def get_weather_data(location: str) -> dict:
    """Fetch current weather data for a location using Open-Meteo geocoding + weather API.

    Returns dict with temperature, humidity, and rainfall.
    Falls back to default values if the API is unavailable.
    """
    defaults = {"temperature": 25.0, "humidity": 60.0, "rainfall": 50.0}

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Step 1: Geocode the location name
            geo_resp = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": location, "count": 1, "language": "fr"},
            )
            geo_data = geo_resp.json()

            if not geo_data.get("results"):
                return defaults

            lat = geo_data["results"][0]["latitude"]
            lon = geo_data["results"][0]["longitude"]

            # Step 2: Get current weather
            weather_resp = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current_weather": True,
                    "daily": "precipitation_sum,relative_humidity_2m_mean",
                    "timezone": "auto",
                    "forecast_days": 1,
                },
            )
            weather_data = weather_resp.json()

            temperature = weather_data.get("current_weather", {}).get("temperature", defaults["temperature"])
            humidity = defaults["humidity"]
            rainfall = defaults["rainfall"]

            daily = weather_data.get("daily", {})
            if daily.get("relative_humidity_2m_mean"):
                humidity = daily["relative_humidity_2m_mean"][0]
            if daily.get("precipitation_sum"):
                rainfall = daily["precipitation_sum"][0]

            return {
                "temperature": temperature,
                "humidity": humidity,
                "rainfall": rainfall,
            }

    except Exception:
        return defaults
