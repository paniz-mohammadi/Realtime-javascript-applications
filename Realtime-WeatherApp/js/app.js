const inputElement = document.querySelector('input');
const body = document.getElementById('body');
const weatherIcon = document.getElementById('weather-icon');

const apiData = {
    url: 'https://api.openweathermap.org/data/2.5/weather?q=',
    key: '27931f9b35c7466fbbd1cc44024ca894'
}

const defaultCity = "Antwerp";

// Fetch weather data for a given city
function fetchData(city) {
    if(!city) return;

    fetch(`${apiData.url}${city}&appid=${apiData.key}`)
        .then(res => res.json())
        .then(data => {
            showData(data);
        })
        .catch(err => {
            alert("City not found. Please try again!");
        });
}

// Show data in UI
function showData(data) {
    document.querySelector('.city').innerHTML = `${data.name}, ${data.sys.country}`;
    document.querySelector('.date').innerHTML = showDate();
    document.querySelector('.temp').innerHTML = `${Math.floor(data.main.temp - 273.15)}<span>°C</span>`;
    document.querySelector('.weather').innerHTML = data.weather[0].main;
    document.querySelector('.high-low').innerHTML = `${Math.floor(data.main.temp_min - 273.15)}°C / ${Math.floor(data.main.temp_max - 273.15)}°C`;

    updateBackgroundAndIcon(data.weather[0].main);
}

// Show current date
function showDate() {
    const months = ["January", "February", "March", "April", "May", "June", "July",
                    "August", "September", "October", "November", "December"];
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const time = new Date();
    return `${days[time.getDay()]} ${time.getDate()} ${months[time.getMonth()]} ${time.getFullYear()}`;
}

// Update background and weather icon dynamically
function updateBackgroundAndIcon(weatherMain) {
    body.className = "";  // reset previous classes

    switch(weatherMain) {
        case "Clear":
            body.classList.add("sunny");
            weatherIcon.src = "./images/sun.svg";
            break;
        case "Clouds":
            body.classList.add("cloudy");
            weatherIcon.src = "./images/cloud.svg";
            break;
        case "Rain":
        case "Drizzle":
            body.classList.add("rainy");
            weatherIcon.src = "./images/rain.svg";
            break;
        case "Snow":
            body.classList.add("snow");
            body.style.color = "#333";
            weatherIcon.src = "./images/snow.svg";
            break;
        default:
            body.classList.add("mist");
            weatherIcon.src = "./images/mist.svg";
    }

    weatherIcon.alt = weatherMain;
}

// Trigger search on Enter
inputElement.addEventListener('keypress', (event) => {
    if(event.key === "Enter") {
        fetchData(inputElement.value);
    }
});

// Load default city on page load
window.addEventListener('load', () => {
    inputElement.value = defaultCity;
    fetchData(defaultCity);
});
