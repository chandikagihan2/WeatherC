const apiKey = "API";

// HTML ELEMENTS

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

// MAP INITIALIZATION

const map = L.map("weatherMap").setView([6.9271, 79.8612], 10);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap"
}).addTo(map);

const marker = L.marker([6.9271, 79.8612]).addTo(map);

// GET WEATHER

function getWeather(city) {
    const encodedCity = encodeURIComponent(city);
    const apiURL = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric`;

    fetch(apiURL)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("City not found");
            }
            return response.json();
        })
        .then(function (data) {
            console.log(data);

            cityName.innerText = `${data.name}, ${data.sys.country}`;
            temperature.innerText = `${Math.round(data.main.temp)}°C`;
            description.innerText = data.weather[0].description;
            humidity.innerText = `${data.main.humidity}%`;
            wind.innerText = `${data.wind.speed} m/s`;
            weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            weatherIcon.alt = data.weather[0].description;

            const lat = data.coord.lat;
            const lon = data.coord.lon;

            map.setView([lat, lon], 10);
            marker.setLatLng([lat, lon]);

            getForecast(lat, lon);
        })
        .catch(function (error) {
            alert("City not found or API error!");
            console.error(error);
        });
}

// GET WEATHER BY LOCATION

function getWeatherByLocation(lat, lon) {

    const apiURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(apiURL)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            cityName.innerText = `${data.name}, ${data.sys.country}`;
            temperature.innerText = `${Math.round(data.main.temp)}°C`;
            description.innerText = data.weather[0].description;
            humidity.innerText = `${data.main.humidity}%`;
            wind.innerText = `${data.wind.speed} m/s`;

            weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

            map.setView([lat, lon], 10);
            marker.setLatLng([lat, lon]);

            getForecast(lat, lon);

        })
        .catch(function (error) {
            console.log(error);
        });

}

// SEARCH BUTTON
searchBtn.addEventListener("click", function () {
    const city = cityInput.value.trim();
    if (city !== "") {
        getWeather(city);
    }
});

// ENTER KEY
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// DATE
const today = new Date();
if (dateEl) {
    dateEl.innerText = today.toDateString();
}

// GET FORECAST
function getForecast(lat, lon) {

    const forecastURL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    fetch(forecastURL)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            console.log(data);

            showHourlyForecast(data);
            showWeeklyForecast(data);

        })
        .catch(function (error) {
            console.log(error);
        });
}

// SHOW HOURLY FORECAST
function showHourlyForecast(data) {

    hourlyForecast.innerHTML = "";

    const currentHour = new Date().getHours();

    for (let i = currentHour; i < currentHour + 10; i++) {

        const time = data.hourly.time[i];
        const temp = data.hourly.temperature_2m[i];
        const rain = data.hourly.precipitation_probability[i];

        const hour = time.split("T")[1];

        const card = `
            <div class="hour-card">
                <p>${hour}</p>
                <h5>${Math.round(temp)}°C</h5>
                <small>${rain}% Rain</small>
            </div>
        `;

        hourlyForecast.innerHTML += card;

    }

}

// SHOW WEEKLY FORECAST
function showWeeklyForecast(data) {

    weeklyForecast.innerHTML = "";

    for (let i = 0; i < 7; i++) {

        const day = data.daily.time[i];
        const maxTemp = data.daily.temperature_2m_max[i];
        const minTemp = data.daily.temperature_2m_min[i];
        const code = data.daily.weather_code[i];

        const date = new Date(day + "T00:00:00");

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const weatherText = getWeatherText(code);

        const card = `
            <div class="day-card">
                <h6>${dayName}</h6>
                <p>${weatherText}</p>
                <span>${Math.round(maxTemp)}°</span>
                <small>${Math.round(minTemp)}°</small>
            </div>
        `;

        weeklyForecast.innerHTML += card;

    }

}

// WEATHER DESCRIPTION
function getWeatherText(code) {

    if (code === 0) {
        return "Clear";
    }
    else if (code === 1 || code === 2) {
        return "Partly Cloudy";
    }
    else if (code === 3) {
        return "Cloudy";
    }
    else if (code >= 45 && code <= 48) {
        return "Fog";
    }
    else if (code >= 51 && code <= 67) {
        return "Rain";
    }
    else if (code >= 71 && code <= 77) {
        return "Snow";
    }
    else if (code >= 80 && code <= 82) {
        return "Rain Showers";
    }
    else if (code >= 95) {
        return "Thunderstorm";
    }
    else {
        return "Unknown";
    }

}

// GET CURRENT LOCATION

navigator.geolocation.getCurrentPosition(

    function (position) {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        getWeatherByLocation(lat, lon);

    },

    function (error) {

        console.log(error);

        getWeather("Colombo");

    }

);

