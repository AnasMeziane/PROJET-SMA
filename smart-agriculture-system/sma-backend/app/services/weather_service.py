"""Weather data service using Open-Meteo (free, no API key required).

Provides real-time temperature & humidity via the *current* endpoint, and
an **annualised rainfall estimate** derived from the last 30 days of
observed precipitation (daily sum × 12).  This annualised value aligns
with the optimal-rainfall ranges stored in ``crop_data.CROP_YIELD_RANGES``
(which are expressed in mm/year).
"""
import httpx

# Number of past days used to estimate annual rainfall
_PAST_DAYS = 30


async def get_weather_data(location: str) -> dict:
    """Fetch current weather data for a location using Open-Meteo.

    Returns dict with:
        - temperature  (°C, current)
        - humidity     (%, current)
        - rainfall     (mm/year estimate based on last 30 days)
        - location_name (resolved city name for display)
        - source       ("Open-Meteo" or "default")
    """
    defaults = {
        "temperature": 25.0,
        "humidity": 60.0,
        "rainfall": 400.0,
        "location_name": location,
        "source": "default",
    }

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

            place = geo_data["results"][0]
            lat = place["latitude"]
            lon = place["longitude"]
            resolved_name = place.get("name", location)

            # Step 2: Current weather (temperature + humidity)
            weather_resp = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m",
                    "daily": "precipitation_sum",
                    "past_days": _PAST_DAYS,
                    "forecast_days": 1,
                    "timezone": "auto",
                },
            )
            weather_data = weather_resp.json()

            # --- Temperature & Humidity from "current" block ---
            current = weather_data.get("current", {})
            temperature = current.get("temperature_2m", defaults["temperature"])
            humidity = current.get("relative_humidity_2m", defaults["humidity"])

            # --- Annualised rainfall from daily precipitation_sum ---
            daily = weather_data.get("daily", {})
            precip_list = daily.get("precipitation_sum", [])
            if precip_list:
                valid = [v for v in precip_list if v is not None]
                if valid:
                    total_mm = sum(valid)
                    days_counted = len(valid)
                    rainfall_annual = round((total_mm / days_counted) * 365, 1)
                else:
                    rainfall_annual = defaults["rainfall"]
            else:
                rainfall_annual = defaults["rainfall"]

            return {
                "temperature": round(temperature, 1),
                "humidity": round(humidity, 1),
                "rainfall": rainfall_annual,
                "location_name": resolved_name,
                "source": "Open-Meteo",
            }

    except Exception:
        return defaults
