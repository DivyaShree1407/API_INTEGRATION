
const $ = (id) => document.getElementById(id);

let currentUnit = "celsius";
let latestWeather = null;

let currentPlace = {
  name: "Chennai",
  latitude: 13.0827,
  longitude: 80.2707,
  timezone: "Asia/Kolkata"
};

// Weather descriptions and icons
const weatherInfo = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "❄️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  85: ["Snow showers", "🌨️"],
  86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Severe thunderstorm", "⛈️"]
};

function weatherFor(code) {
  return weatherInfo[code] || ["Unknown conditions", "🌡️"];
}

// Convert temperature
function temp(value) {
  if (value === null || value === undefined ||
      Number.isNaN(Number(value))) {
    return "--°";
  }

  let converted = Number(value);

  if (currentUnit === "fahrenheit") {
    converted = converted * 9 / 5 + 32;
  }

  return Math.round(converted) + "°";
}

// Format time
function formatTime(value) {
  if (!value) return "--:--";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: currentPlace.timezone
  }).format(new Date(value));
}

// Format day
function formatDay(value) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    timeZone: currentPlace.timezone
  }).format(new Date(value));
}

// Wind direction
function direction(degrees) {
  const directions = [
    "N", "NE", "E", "SE",
    "S", "SW", "W", "NW"
  ];

  return directions[
    Math.round(degrees / 45) % 8
  ];
}

// Breeze classification
function windText(speed) {
  if (speed < 1) return "Calm";
  if (speed < 6) return "Light breeze";
  if (speed < 12) return "Gentle breeze";
  if (speed < 20) return "Moderate breeze";
  if (speed < 29) return "Fresh breeze";
  if (speed < 39) return "Strong breeze";

  return "Very strong wind";
}

// Status message
function setStatus(message, isError = false) {
  $("status").textContent = message;
  $("status").classList.toggle("error", isError);
}

// Search city using geocoding API
async function geocodeCity(city) {

  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not search for this city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling.");
  }

  const place = data.results[0];

  return {
    name: [
      place.name,
      place.admin1,
      place.country
    ].filter(Boolean).filter(
      (v, i, a) => a.indexOf(v) === i
    ).join(", "),

    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone || "auto"
  };
}

// Get current weather and forecast
async function getWeather(place) {

  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,

    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m",

    hourly:
      "temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,uv_index",

    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",

    timezone: "auto",
    forecast_days: "6",
    wind_speed_unit: "kmh"
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`
  );

  if (!response.ok) {
    throw new Error("Weather service is unavailable.");
  }

  return response.json();
}

// Get air quality
async function getAirQuality(place) {

  const params = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,

    current: "us_aqi,pm2_5,pm10,ozone",

    timezone: "auto"
  });

  const response = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`
  );

  if (!response.ok) {
    throw new Error("Air quality data unavailable.");
  }

  return response.json();
}

// Dew point calculation
function estimateDewPoint(temperature, humidity) {

  const a = 17.27;
  const b = 237.7;

  const alpha =
    (a * temperature) / (b + temperature) +
    Math.log(Math.max(1, humidity) / 100);

  return (b * alpha) / (a - alpha);
}

// UV description
function uvDescription(value) {

  if (value < 3) return "Low exposure";
  if (value < 6) return "Moderate exposure";
  if (value < 8) return "High - use protection";
  if (value < 11) return "Very high - extra care";

  return "Extreme - avoid direct sun";
}

// Display current weather
function renderWeather(data, place) {

  latestWeather = data;

  const c = data.current;
  const d = data.daily;
  const today = 0;

  const [description, icon] =
    weatherFor(c.weather_code);

  $("cityName").textContent = place.name;

  $("dateLabel").textContent =
    new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: place.timezone
    }).format(new Date());

  $("mainIcon").textContent = icon;
  $("condition").textContent = description;

  $("temperature").textContent =
    temp(c.temperature_2m);

  $("feelsLike").textContent =
    `Feels like ${temp(c.apparent_temperature)}`;

  $("highLow").textContent =
    `H: ${temp(d.temperature_2m_max[today])} L: ${temp(d.temperature_2m_min[today])}`;

  $("humidity").textContent =
    c.relative_humidity_2m + "%";

  $("wind").textContent =
    Math.round(c.wind_speed_10m) + " km/h";

  $("windDirection").textContent =
    `Direction: ${direction(c.wind_direction_10m)} (${Math.round(c.wind_direction_10m)}°)`;

  $("breeze").textContent =
    windText(c.wind_speed_10m);

  $("gust").textContent =
    `Gusts: ${Math.round(c.wind_gusts_10m)} km/h`;

  $("pressure").textContent =
    Math.round(c.pressure_msl) + " hPa";

  $("dewPoint").textContent =
    temp(estimateDewPoint(
      c.temperature_2m,
      c.relative_humidity_2m
    ));

  $("uv").textContent =
    d.uv_index_max[today] ?? "--";

  $("uvNote").textContent =
    uvDescription(d.uv_index_max[today] ?? 0);

  $("sunrise").textContent =
    formatTime(d.sunrise[today]);

  $("sunset").textContent =
    formatTime(d.sunset[today]);

  renderHourly(data.hourly);
  renderDaily(data.daily);
}

// Hourly forecast
function renderHourly(hourly) {

  const now = Date.now();

  let start = hourly.time.findIndex(
    time => new Date(time).getTime() >= now - 3600000
  );

  if (start < 0) start = 0;

  const indexes = Array.from(
    { length: 8 },
    (_, i) => start + i * 2
  ).filter(i => i < hourly.time.length);

  $("hourlyForecast").innerHTML =
    indexes.map((i, position) => {

      const [description, icon] =
        weatherFor(hourly.weather_code[i]);

      const label =
        position === 0
          ? "Now"
          : formatTime(hourly.time[i]);

      return `
        <div class="hour-item">

          <small>${label}</small>

          <div class="hour-icon" title="${description}">
            ${icon}
          </div>

          <strong>
            ${temp(hourly.temperature_2m[i])}
          </strong>

          <em>
            💧 ${hourly.precipitation_probability[i] ?? 0}%
          </em>

        </div>
      `;

    }).join("");
}

// Five-day forecast
function renderDaily(daily) {

  $("dailyForecast").innerHTML =
    daily.time.slice(0, 5).map((day, i) => {

      const [description, icon] =
        weatherFor(daily.weather_code[i]);

      const label =
        i === 0 ? "Today" : formatDay(day);

      return `
        <div class="daily-row">

          <span class="daily-day">
            ${label}
          </span>

          <span>
            <span class="daily-icon">${icon}</span>
          </span>

          <span class="daily-weather">
            ${description}
          </span>

          <span class="daily-temp">
            ${temp(daily.temperature_2m_max[i])}
            /
            ${temp(daily.temperature_2m_min[i])}
          </span>

          <span class="rain-chance">
            ${daily.precipitation_probability_max[i] ?? 0}% rain
          </span>

        </div>
      `;

    }).join("");
}

// AQI classification
function aqiInfo(value) {

  if (value <= 50) {
    return [
      "Good",
      "Air quality is considered satisfactory."
    ];
  }

  if (value <= 100) {
    return [
      "Moderate",
      "Acceptable air quality."
    ];
  }

  if (value <= 150) {
    return [
      "Unhealthy for sensitive groups",
      "Sensitive groups should reduce prolonged outdoor activity."
    ];
  }

  if (value <= 200) {
    return [
      "Unhealthy",
      "Consider limiting prolonged outdoor activity."
    ];
  }

  if (value <= 300) {
    return [
      "Very unhealthy",
      "Health alert: reduce outdoor activity."
    ];
  }

  return [
    "Hazardous",
    "Avoid outdoor exertion."
  ];
}

// Display air quality
function renderAir(data) {

  const c = data.current;
  const value = Math.round(c.us_aqi ?? 0);

  const [label, advice] = aqiInfo(value);

  $("aqi").textContent =
    c.us_aqi == null ? "--" : value;

  $("aqiLabel").textContent =
    c.us_aqi == null ? "Unavailable" : label;

  $("aqiAdvice").textContent =
    c.us_aqi == null
      ? "No air quality reading available."
      : advice;

  $("aqiBar").style.left =
    `${Math.min(98, Math.max(0, value / 300 * 100))}%`;

  $("pm25").textContent =
    c.pm2_5 == null ? "--" : Number(c.pm2_5).toFixed(1);

  $("pm10").textContent =
    c.pm10 == null ? "--" : Number(c.pm10).toFixed(1);

  $("ozone").textContent =
    c.ozone == null ? "--" : Number(c.ozone).toFixed(1);
}

// Load weather for selected location
async function loadPlace(place) {

  currentPlace = place;

  setStatus(
    "Fetching current conditions, forecast and air quality..."
  );

  $("searchBtn").disabled = true;

  try {

    const [weather, airResult] =
      await Promise.allSettled([
        getWeather(place),
        getAirQuality(place)
      ]);

    if (weather.status === "rejected") {
      throw weather.reason;
    }

    renderWeather(weather.value, place);

    if (airResult.status === "fulfilled") {

      renderAir(airResult.value);

    } else {

      $("aqi").textContent = "--";
      $("aqiLabel").textContent = "Unavailable";

      $("aqiAdvice").textContent =
        "Air quality service could not be reached.";

      $("pm25").textContent = "--";
      $("pm10").textContent = "--";
      $("ozone").textContent = "--";
    }

    setStatus(
      `Updated just now • ${place.timezone}`
    );

  } catch (error) {

    setStatus(
      error.message || "Something went wrong.",
      true
    );

  } finally {

    $("searchBtn").disabled = false;
  }
}

// Search city
async function searchCity() {

  const city = $("cityInput").value.trim();

  if (!city) {
    setStatus("Please enter a city name.", true);
    return;
  }

  try {

    const place = await geocodeCity(city);

    await loadPlace(place);

  } catch (error) {

    setStatus(error.message, true);
  }
}

// Current location
function useMyLocation() {

  if (!navigator.geolocation) {

    setStatus(
      "Geolocation is not supported by this browser.",
      true
    );

    return;
  }

  setStatus("Finding your location...");

  navigator.geolocation.getCurrentPosition(

    async position => {

      const { latitude, longitude } =
        position.coords;

      await loadPlace({
        name: "Your current location",
        latitude,
        longitude,
        timezone: "auto"
      });

    },

    () => {

      setStatus(
        "Location permission denied or unavailable. Search for a city instead.",
        true
      );

    },

    {
      enableHighAccuracy: true,
      timeout: 10000
    }
  );
}

// Change temperature unit
function updateUnitButton() {

  $("unitBtn").textContent =
    currentUnit === "celsius" ? "°C" : "°F";
}

function rerenderTemperatures() {

  if (!latestWeather) return;

  renderWeather(latestWeather, currentPlace);
}

// Event listeners
$("searchBtn").addEventListener(
  "click",
  searchCity
);

$("cityInput").addEventListener(
  "keydown",
  event => {
    if (event.key === "Enter") {
      searchCity();
    }
  }
);

$("locationBtn").addEventListener(
  "click",
  useMyLocation
);

$("unitBtn").addEventListener(
  "click",
  () => {

    currentUnit =
      currentUnit === "celsius"
        ? "fahrenheit"
        : "celsius";

    updateUnitButton();
    rerenderTemperatures();
  }
);

// Dark and light theme
$("themeBtn").addEventListener(
  "click",
  () => {

    document.body.classList.toggle("light");

    $("themeBtn").textContent =
      document.body.classList.contains("light")
        ? "☀"
        : "☾";
  }
);

// Initial application setup
updateUnitButton();
loadPlace(currentPlace);
