
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weatherIcon");
const dateEl = document.getElementById("date");

const hourlyForecast = document.getElementById("hourlyForecast");
const weeklyForecast = document.getElementById("weeklyForecast");

// MAP

const map = L.map("weatherMap").setView([6.9271, 79.8612], 10);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
}).addTo(map);

const marker = L.marker([6.9271, 79.8612]).addTo(map);

// WEATHER ICONS

function getWeatherIcon(code) {

    if (code === 0) return "bi-sun-fill";

    if (code <= 2) return "bi-cloud-sun-fill";

    if (code === 3) return "bi-cloud-fill";

    if (code <= 48) return "bi-cloud-fog2-fill";

    if (code <= 67) return "bi-cloud-rain-heavy-fill";

    if (code <= 77) return "bi-snow";

    if (code <= 82) return "bi-cloud-rain-fill";

    if (code <= 86) return "bi-cloud-snow-fill";

    if (code >= 95) return "bi-cloud-lightning-rain-fill";

    return "bi-cloud-fill";
}

// WEATHER DESCRIPTION

function getWeatherText(code) {

    if (code === 0) return "Clear Sky";

    if (code === 1) return "Mainly Clear";

    if (code === 2) return "Partly Cloudy";

    if (code === 3) return "Overcast";

    if (code <= 48) return "Fog";

    if (code <= 55) return "Drizzle";

    if (code <= 67) return "Rain";

    if (code <= 77) return "Snow";

    if (code <= 82) return "Rain Showers";

    if (code <= 86) return "Snow Showers";

    if (code >= 95) return "Thunderstorm";

    return "Unknown";
}

// SEARCH CITY

function getWeather(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    fetch(url)

        .then(response => {

            if (!response.ok) {
                throw new Error("City search failed");
            }

            return response.json();

        })

        .then(data => {

            if (!data.results || data.results.length === 0) {
                throw new Error("City not found");
            }

            const location = data.results[0];

            getWeatherByLocation(
                location.latitude,
                location.longitude,
                location.name,
                location.country
            );

        })

        .catch(error => {

            console.error(error);

            alert("City not found! Please enter a valid city.");

        });

}

// CURRENT LOCATION WEATHER

function getWeatherByLocation(lat, lon, name = "", country = "") {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;

    fetch(url)

        .then(response => {

            if (!response.ok) {
                throw new Error("Weather API Error");
            }

            return response.json();

        })

        .then(data => {

            console.log(data);

            showWeather(data, name, country);

            showHourlyForecast(data);

            showWeeklyForecast(data);

            // UPDATE MAP

            map.setView([lat, lon], 10);

            marker.setLatLng([lat, lon]);

        })

        .catch(error => {

            console.error(error);

            alert("Unable to load weather information!");

        });

}

// DISPLAY CURRENT WEATHER

function showWeather(data, name, country) {

    const current = data.current;

    cityName.innerText = name
        ? `${name}, ${country}`
        : "My Location";

    temperature.innerText =
        `${Math.round(current.temperature_2m)}°C`;

    description.innerText =
        getWeatherText(current.weather_code);

    humidity.innerText =
        `${current.relative_humidity_2m}%`;

    wind.innerText =
        `${current.wind_speed_10m} km/h`;

    // WEATHER ICON

    weatherIcon.className =
        `bi ${getWeatherIcon(current.weather_code)}`;

    // DATE

    dateEl.innerText = new Date(
        current.time
    ).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric"
    });

}

// HOURLY FORECAST

function showHourlyForecast(data) {

    hourlyForecast.innerHTML = "";

    const times = data.hourly.time;

    const currentTime = new Date(data.current.time);

    let startIndex = times.findIndex(time => {

        return new Date(time) >= currentTime;

    });

    if (startIndex === -1) startIndex = 0;

    let html = "";

    for (
        let i = startIndex;
        i < startIndex + 14 && i < times.length;
        i++
    ) {

        const time = times[i];

        const temp = data.hourly.temperature_2m[i];

        const rain = data.hourly.precipitation_probability[i];

        const code = data.hourly.weather_code[i];

        const hour = time.split("T")[1];

        html += `
            <div class="hour-card">

                <p>${hour}</p>

                <i class="bi ${getWeatherIcon(code)}"></i>

                <h5>${Math.round(temp)}°C</h5>

                <small>${rain ?? 0}% Rain</small>

            </div>
        `;

    }

    hourlyForecast.innerHTML = html;

}

// WEEKLY FORECAST

function showWeeklyForecast(data) {

    weeklyForecast.innerHTML = "";

    let html = "";

    for (let i = 0; i < data.daily.time.length; i++) {

        const day = data.daily.time[i];

        const maxTemp = data.daily.temperature_2m_max[i];

        const minTemp = data.daily.temperature_2m_min[i];

        const code = data.daily.weather_code[i];

        const date = new Date(day + "T12:00:00");

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        html += `
            <div class="day-card">

                <h6>${dayName}</h6>

                <i class="bi ${getWeatherIcon(code)}"></i>

                <p>${getWeatherText(code)}</p>

                <span>${Math.round(maxTemp)}°</span>

                <small>${Math.round(minTemp)}°</small>

            </div>
        `;

    }

    weeklyForecast.innerHTML = html;

}

// SEARCH BUTTON

searchBtn.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {

        alert("Please enter a city name!");

        return;

    }

    getWeather(city);

});

// ENTER KEY

cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        getWeather(cityInput.value.trim());

    }

});

// CURRENT LOCATION

navigator.geolocation.getCurrentPosition(

    function (position) {

        const lat = position.coords.latitude;

        const lon = position.coords.longitude;

        getWeatherByLocation(lat, lon);

    },

    function (error) {

        console.log(error);

        getWeather("Colombo");

    },

    {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
    }

);
