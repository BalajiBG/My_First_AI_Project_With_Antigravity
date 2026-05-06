const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherInfo = document.getElementById('weather-info');
const emptyState = document.getElementById('empty-state');
const errorMessage = document.getElementById('error-message');
const loading = document.getElementById('loading');

// DOM Elements for updating
const cityNameEl = document.getElementById('city-name');
const tempEl = document.getElementById('temperature');
const descEl = document.getElementById('weather-description');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const iconContainer = document.getElementById('weather-icon-container');

searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) return;

    // UI State: Loading
    emptyState.classList.add('hidden');
    weatherInfo.classList.add('hidden');
    errorMessage.classList.add('hidden');
    loading.classList.remove('hidden');

    try {
        // Step 1: Geocoding
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const location = geoData.results[0];
        
        // Step 2: Weather Data
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);
        const weatherData = await weatherRes.json();
        
        updateUI(location.name, weatherData.current);
    } catch (error) {
        loading.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

function updateUI(cityName, current) {
    loading.classList.add('hidden');
    
    cityNameEl.textContent = cityName;
    tempEl.textContent = Math.round(current.temperature_2m);
    humidityEl.textContent = `${current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    
    const weatherDetails = getWeatherDetails(current.weather_code);
    descEl.textContent = weatherDetails.description;
    iconContainer.innerHTML = weatherDetails.icon;

    weatherInfo.classList.remove('hidden');
}

// WMO Weather interpretation codes
function getWeatherDetails(code) {
    let details = {
        description: 'Unknown',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
    };

    const icons = {
        sun: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
        cloud: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>',
        rain: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"></path><path d="M16 14v6"></path><path d="M8 14v6"></path><path d="M12 16v6"></path></svg>',
        snow: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"></path><path d="M8 15l2 2-2 2"></path><path d="M16 15l-2 2 2 2"></path><path d="M12 17v4"></path></svg>',
        thunder: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"></path><polyline points="13 11 9 17 15 17 11 23"></polyline></svg>'
    };

    if (code === 0) {
        details.description = 'Clear sky';
        details.icon = icons.sun;
    } else if (code === 1 || code === 2 || code === 3) {
        details.description = ['Mainly clear', 'Partly cloudy', 'Overcast'][code - 1];
        details.icon = code === 3 ? icons.cloud : icons.sun;
        if(code === 2 || code === 3) details.icon = icons.cloud;
    } else if (code >= 45 && code <= 48) {
        details.description = 'Foggy';
        details.icon = icons.cloud;
    } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        details.description = 'Rainy';
        details.icon = icons.rain;
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        details.description = 'Snowy';
        details.icon = icons.snow;
    } else if (code >= 95 && code <= 99) {
        details.description = 'Thunderstorm';
        details.icon = icons.thunder;
    }

    return details;
}
