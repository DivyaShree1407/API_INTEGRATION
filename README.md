# 🌦️ SkyCast – Advanced Weather Dashboard

SkyCast is a responsive weather dashboard developed using **HTML, CSS, and JavaScript**. It provides real-time weather information, air quality details, wind conditions, and weather forecasts for different cities.

## 🚀 Features

- **City Search:** Search for weather information by entering a city name.
- **Current Weather:** Displays temperature, weather condition, humidity, and feels-like temperature.
- **Wind Information:** Shows wind speed, wind direction, wind gusts, and breeze classification.
- **Hourly Forecast:** Displays upcoming hourly weather conditions.
- **5-Day Forecast:** Provides weather predictions for the next five days.
- **Air Quality Index (AQI):** Displays AQI, PM2.5, PM10, and ozone information.
- **UV Index:** Shows UV intensity and its risk category.
- **Sunrise and Sunset:** Displays daily sunrise and sunset timings.
- **Current Location:** Detects the user's location to display local weather.
- **Temperature Conversion:** Switches between Celsius and Fahrenheit.
- **Dark and Light Mode:** Allows users to change the dashboard theme.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structure of the dashboard |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic and API integration |
| Open-Meteo Weather API | Weather data and forecasts |
| Open-Meteo Geocoding API | City search and coordinates |
| Open-Meteo Air Quality API | Air quality information |

## 📁 Project Structure

```text
SkyCast-Weather-Dashboard/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## ⚙️ How to Run the Project

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Install the **Live Server** extension.
4. Right-click `index.html`.
5. Select **Open with Live Server**.
6. Search for a city to view its weather information.

**Note:** Internet access is required to retrieve live weather and air quality data. Location access generally requires localhost or HTTPS.

## 🌐 APIs Used

SkyCast uses the Open-Meteo API services:

- **Weather Forecast API:**  
  https://open-meteo.com/en/docs

- **Geocoding API:**  
  https://open-meteo.com/en/docs/geocoding-api

- **Air Quality API:**  
  https://open-meteo.com/en/docs/air-quality-api

These APIs provide weather forecasts, geographical coordinates, and air quality information.

## 🔄 How It Works

1. The user enters a city name.
2. The Geocoding API finds the city's latitude and longitude.
3. The Weather API retrieves current weather and forecast information.
4. The Air Quality API retrieves AQI and pollutant details.
5. JavaScript processes the API responses.
6. The dashboard displays the information dynamically.

## 🎯 Project Objective

The main objective of SkyCast is to provide users with weather forecasts and environmental information through a simple, attractive, and user-friendly dashboard.

## 🔮 Future Enhancements

- Weather alerts and notifications.
- Interactive weather maps.
- Weather comparison between multiple cities.
- More detailed 7-day forecasts.
- Historical weather analysis.
- Improved mobile experience.

## 👩‍💻 Developed By

**Divya Shree B.**

Computer Science and Business Systems (CSBS)

**Project:** SkyCast – Advanced Weather Dashboard

---

⭐ If you find this project useful, consider giving the repository a star!
