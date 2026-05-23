// ═══════════════════════════════════════════
//   MODULE : État de l'application
// ═══════════════════════════════════════════
const AppState = {
  unit: 'celsius',
  currentCity: null,
  currentWeather: null,
  currentForecast: null,
};

// ═══════════════════════════════════════════
//   MODULE : Web Storage (localStorage)
// ═══════════════════════════════════════════
const Storage = {
  HISTORY_KEY: 'skycast_history',
  FAVORITES_KEY: 'skycast_favorites',
  UNIT_KEY: 'skycast_unit',

  getHistory() {
    try {
      return JSON.parse(localStorage.getItem(this.HISTORY_KEY) || '[]');
    } catch { return []; }
  },

  addToHistory(city) {
    let history = this.getHistory();
    // Éviter les doublons
    history = history.filter(h => h.name.toLowerCase() !== city.name.toLowerCase());
    history.unshift({
      name: city.name,
      country: city.country,
      lat: city.lat,
      lon: city.lon,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    });
    if (history.length > 8) history = history.slice(0, 8);
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
  },

  deleteFromHistory(name) {
    let history = this.getHistory().filter(h => h.name !== name);
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
  },

  getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(this.FAVORITES_KEY) || '[]');
    } catch { return []; }
  },

  isFavorite(name) {
    return this.getFavorites().some(f => f.name.toLowerCase() === name.toLowerCase());
  },

  toggleFavorite(city) {
    let favs = this.getFavorites();
    if (this.isFavorite(city.name)) {
      favs = favs.filter(f => f.name.toLowerCase() !== city.name.toLowerCase());
    } else {
      favs.unshift({ name: city.name, country: city.country, lat: city.lat, lon: city.lon });
      if (favs.length > 6) favs = favs.slice(0, 6);
    }
    localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(favs));
  },

  saveUnit(unit) {
    localStorage.setItem(this.UNIT_KEY, unit);
  },

  loadUnit() {
    return localStorage.getItem(this.UNIT_KEY) || 'celsius';
  }
};

// ═══════════════════════════════════════════
//   MODULE : API — fetch() + async/await
// ═══════════════════════════════════════════
const API = {
  GEOCODE_URL: 'https://geocoding-api.open-meteo.com/v1/search',
  WEATHER_URL: 'https://api.open-meteo.com/v1/forecast',

  async geocodeCity(name) {
    const url = `${this.GEOCODE_URL}?name=${encodeURIComponent(name)}&count=1&language=fr`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Erreur réseau : ${response.status}`);
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      throw new Error(`Ville introuvable : "${name}"`);
    }
    const r = data.results[0];
    return { name: r.name, country: r.country, lat: r.latitude, lon: r.longitude };
  },

  async fetchWeather(lat, lon, unit) {
    const tempUnit = unit === 'fahrenheit' ? 'fahrenheit' : 'celsius';
    const url = `${this.WEATHER_URL}?latitude=${lat}&longitude=${lon}`
      + `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature`
      + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum`
      + `&wind_speed_unit=kmh&temperature_unit=${tempUnit}&timezone=auto&forecast_days=7`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Erreur API météo : ${response.status}`);
    return response.json();
  }
};

// ═══════════════════════════════════════════
//   MODULE : Utilitaires
// ═══════════════════════════════════════════
const Utils = {
  weatherCodeToEmoji(code) {
    if (code === 0) return '☀️';
    if (code <= 2) return '⛅';
    if (code <= 3) return '☁️';
    if (code <= 48) return '🌫️';
    if (code <= 67) return '🌧️';
    if (code <= 77) return '❄️';
    if (code <= 82) return '🌦️';
    if (code <= 86) return '🌨️';
    if (code <= 99) return '⛈️';
    return '🌡️';
  },

  weatherCodeToDesc(code) {
    if (code === 0) return 'Ciel dégagé';
    if (code <= 2) return 'Partiellement nuageux';
    if (code <= 3) return 'Couvert';
    if (code <= 48) return 'Brouillard';
    if (code <= 67) return 'Pluie';
    if (code <= 77) return 'Neige';
    if (code <= 82) return 'Averses';
    if (code <= 86) return 'Averses de neige';
    if (code <= 99) return 'Orage';
    return 'Inconnu';
  },

  getDayName(dateStr) {
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('fr-FR', { weekday: 'short' });
  },

  unitSymbol() {
    return AppState.unit === 'celsius' ? '°C' : '°F';
  }
};

// ═══════════════════════════════════════════
//   MODULE : Render — Manipulation du DOM
// ═══════════════════════════════════════════
const Render = {
  showSpinner(visible) {
    document.getElementById('spinner').style.display = visible ? 'flex' : 'none';
  },

  showBanner(msg, type = 'error') {
    const el = document.getElementById('banner');
    el.textContent = msg;
    el.className = `banner ${type}`;
    setTimeout(() => { el.className = 'banner'; }, 5000);
  },

  hideBanner() {
    document.getElementById('banner').className = 'banner';
  },

  weather(city, data) {
    const c = data.current;
    const sym = Utils.unitSymbol();
    const isFav = Storage.isFavorite(city.name);

    document.getElementById('placeholder').style.display = 'none';

    const section = document.getElementById('weather-section');
    section.style.display = 'block';
    section.innerHTML = `
      <div class="weather-card">
        <div class="card-top">
          <div>
            <div class="city-name">${city.name}</div>
            <div class="city-country">${city.country} · ${data.timezone}</div>
          </div>
          <div style="text-align:right">
            <div class="weather-icon">${Utils.weatherCodeToEmoji(c.weather_code)}</div>
            <div class="weather-desc">${Utils.weatherCodeToDesc(c.weather_code)}</div>
          </div>
        </div>

        <div style="display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-bottom:1.2rem;">
          <div class="main-temp">${Math.round(c.temperature_2m)}<sup>${sym}</sup></div>
          <button class="btn-fav ${isFav ? 'active' : ''}" id="btn-fav" onclick="toggleFavorite()">
            ${isFav ? '★ Favori' : '☆ Ajouter aux favoris'}
          </button>
        </div>

        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-label">Ressenti</div>
            <div class="stat-value">${Math.round(c.apparent_temperature)}${sym}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Humidité</div>
            <div class="stat-value">${c.relative_humidity_2m}%</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Vent</div>
            <div class="stat-value">${Math.round(c.wind_speed_10m)} km/h</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Pluie auj.</div>
            <div class="stat-value">${data.daily.precipitation_sum[0]} mm</div>
          </div>
        </div>
      </div>
    `;
  },

  forecast(data) {
    const { daily } = data;
    const sym = Utils.unitSymbol();
    const row = document.getElementById('forecast-row');
    row.innerHTML = '';

    for (let i = 0; i < 7; i++) {
      const div = document.createElement('div');
      div.className = 'forecast-day';
      div.innerHTML = `
        <div class="fc-day">${Utils.getDayName(daily.time[i])}</div>
        <div class="fc-icon">${Utils.weatherCodeToEmoji(daily.weather_code[i])}</div>
        <div class="fc-max">${Math.round(daily.temperature_2m_max[i])}${sym}</div>
        <div class="fc-min">${Math.round(daily.temperature_2m_min[i])}${sym}</div>
      `;
      row.appendChild(div);
    }

    document.getElementById('forecast-section').style.display = 'block';
  },

  history() {
    const list = document.getElementById('history-list');
    const items = Storage.getHistory();
    if (items.length === 0) {
      list.innerHTML = '<li><span class="empty-msg">Aucune recherche</span></li>';
    } else {
      list.innerHTML = items.map(h => `
        <li onclick="searchByCoords(${h.lat}, ${h.lon}, '${h.name}', '${h.country}')">
          <span>${h.name}</span>
          <span class="city-time">${h.time}</span>
          <button class="btn-del" title="Supprimer" onclick="event.stopPropagation(); deleteHistory('${h.name}')">✕</button>
        </li>
      `).join('');
    }
    const size = JSON.stringify(localStorage).length;
    document.getElementById('storage-info').textContent = `localStorage : ~${size} octets`;
  },

  favorites() {
    const list = document.getElementById('favorites-list');
    const items = Storage.getFavorites();
    if (items.length === 0) {
      list.innerHTML = '<li><span class="empty-msg">Aucun favori</span></li>';
    } else {
      list.innerHTML = items.map(f => `
        <li onclick="searchByCoords(${f.lat}, ${f.lon}, '${f.name}', '${f.country}')">
          <span>⭐ ${f.name}</span>
          <button class="btn-del" title="Retirer" onclick="event.stopPropagation(); removeFavorite('${f.name}')">✕</button>
        </li>
      `).join('');
    }
  }
};

// ═══════════════════════════════════════════
//   MODULE : Contrôleur principal
// ═══════════════════════════════════════════
async function searchCity(name) {
  // Validation des données
  name = name.trim();
  if (!name) {
    Render.showBanner('Veuillez saisir un nom de ville.', 'error');
    return;
  }
  if (name.length < 2) {
    Render.showBanner('Le nom de ville doit contenir au moins 2 caractères.', 'error');
    return;
  }

  Render.hideBanner();
  Render.showSpinner(true);

  try {
    const city = await API.geocodeCity(name);
    await loadWeatherForCity(city);
  } catch (err) {
    Render.showBanner(err.message, 'error');
  } finally {
    Render.showSpinner(false);
  }
}

async function searchByCoords(lat, lon, cityName, country) {
  Render.hideBanner();
  Render.showSpinner(true);
  try {
    const city = { name: cityName, country, lat, lon };
    await loadWeatherForCity(city);
  } catch (err) {
    Render.showBanner(err.message, 'error');
  } finally {
    Render.showSpinner(false);
  }
}

async function loadWeatherForCity(city) {
  const weatherData = await API.fetchWeather(city.lat, city.lon, AppState.unit);
  AppState.currentCity = city;
  AppState.currentWeather = weatherData;
  Storage.addToHistory(city);
  Render.weather(city, weatherData);
  Render.forecast(weatherData);
  Render.history();
  Render.favorites();
}

function toggleFavorite() {
  if (!AppState.currentCity) return;
  Storage.toggleFavorite(AppState.currentCity);
  Render.weather(AppState.currentCity, AppState.currentWeather);
  Render.favorites();
}

function deleteHistory(name) {
  Storage.deleteFromHistory(name);
  Render.history();
}

function removeFavorite(name) {
  Storage.toggleFavorite({ name });
  Render.favorites();
  if (AppState.currentCity && AppState.currentCity.name === name) {
    Render.weather(AppState.currentCity, AppState.currentWeather);
  }
}

function setUnit(unit) {
  AppState.unit = unit;
  Storage.saveUnit(unit);
  document.getElementById('btn-celsius').classList.toggle('active', unit === 'celsius');
  document.getElementById('btn-fahrenheit').classList.toggle('active', unit === 'fahrenheit');
  if (AppState.currentCity) {
    loadWeatherForCity(AppState.currentCity);
  }
}

// ═══════════════════════════════════════════
//   Gestion des événements
// ═══════════════════════════════════════════
document.getElementById('btn-search').addEventListener('click', () => {
  searchCity(document.getElementById('search-input').value);
});

document.getElementById('search-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchCity(e.target.value);
});

// ═══════════════════════════════════════════
//   Initialisation
// ═══════════════════════════════════════════
(function init() {
  const savedUnit = Storage.loadUnit();
  AppState.unit = savedUnit;
  setUnit(savedUnit);
  Render.history();
  Render.favorites();

  const history = Storage.getHistory();
  if (history.length > 0) {
    const last = history[0];
    searchByCoords(last.lat, last.lon, last.name, last.country);
  }
})();
