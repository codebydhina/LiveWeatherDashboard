const form = document.getElementById("searchForm");
const input = document.getElementById("cityInput");
const errorBox = document.getElementById("errorMessage");
const weatherContent = document.getElementById("weatherContent");
const emptyState = document.getElementById("emptyState");
const weatherCodes = {
  0:["Clear sky","☀"],1:["Mainly clear","🌤"],2:["Partly cloudy","⛅"],3:["Overcast","☁"],
  45:["Foggy","🌫"],48:["Rime fog","🌫"],51:["Light drizzle","🌦"],53:["Drizzle","🌦"],55:["Heavy drizzle","🌧"],
  56:["Freezing drizzle","🌧"],57:["Freezing drizzle","🌧"],61:["Light rain","🌦"],63:["Rain","🌧"],65:["Heavy rain","🌧"],
  66:["Freezing rain","🌧"],67:["Freezing rain","🌧"],71:["Light snow","🌨"],73:["Snow","❄"],75:["Heavy snow","❄"],
  77:["Snow grains","❄"],80:["Rain showers","🌦"],81:["Rain showers","🌧"],82:["Heavy showers","⛈"],
  85:["Snow showers","🌨"],86:["Heavy snow showers","🌨"],95:["Thunderstorm","⛈"],96:["Thunderstorm + hail","⛈"],99:["Thunderstorm + hail","⛈"]
};
const describe = code => weatherCodes[code] || ["Weather conditions","🌤"];
const niceDate = value => new Date(value + "T12:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});

async function searchCity(city) {
  errorBox.textContent = "";
  if (!city || city.trim().length < 2 || !/[a-zA-Z]/.test(city)) {
    errorBox.textContent = "Enter a city name with at least two letters.";
    input.focus(); return;
  }
  const query = city.trim();
  setLoading(true);
  try {
    const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
    if (!geoResponse.ok) throw new Error("City search is temporarily unavailable. Try again.");
    const geo = await geoResponse.json();
    if (!geo.results?.length) throw new Error("We couldn't find that city. Check the spelling and try again.");
    const place = geo.results[0];
    const params = new URLSearchParams({
      latitude: place.latitude, longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto", forecast_days: "6"
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!response.ok) throw new Error("Couldn't load the forecast. Please try again.");
    const data = await response.json();
    renderWeather(place, data);
    await saveSearch(place.name);
    input.value = "";
  } catch (error) {
    errorBox.textContent = error.message || "Something went wrong. Please try again.";
  } finally { setLoading(false); }
}

function setLoading(loading) {
  const button = form.querySelector("button");
  button.disabled = loading;
  button.innerHTML = loading ? '<span class="spinner"></span> Loading' : 'Search <span>→</span>';
  form.classList.toggle("is-loading", loading);
}
function renderWeather(place, data) {
  const current = data.current;
  const [condition, icon] = describe(current.weather_code);
  const region = [place.admin1, place.country].filter(Boolean).join(", ");
  document.getElementById("cityName").textContent = place.name + (region ? `, ${region}` : "");
  document.getElementById("currentDate").textContent = new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
  document.getElementById("currentIcon").textContent = current.is_day ? icon : (current.weather_code === 0 ? "🌙" : icon);
  document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
  document.getElementById("condition").textContent = condition;
  document.getElementById("feelsLike").textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
  document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  const grid = document.getElementById("forecastGrid");
  grid.innerHTML = "";
  data.daily.time.slice(1,6).forEach((day,index) => {
    const [label, symbol] = describe(data.daily.weather_code[index+1]);
    const card = document.createElement("article");
    card.className = "forecast-card";
    const date = document.createElement("span"); date.className="forecast-date"; date.textContent=niceDate(day);
    const ico = document.createElement("span"); ico.className="forecast-icon"; ico.textContent=symbol;
    const cond = document.createElement("span"); cond.className="forecast-condition"; cond.textContent=label;
    const temps = document.createElement("strong"); temps.className="forecast-temps";
    temps.textContent=`${Math.round(data.daily.temperature_2m_max[index+1])}° / ${Math.round(data.daily.temperature_2m_min[index+1])}°`;
    const rain = document.createElement("small"); rain.className="rain-chance"; rain.textContent=`💧 ${data.daily.precipitation_probability_max[index+1] ?? 0}% rain`;
    [date,ico,cond,temps,rain].forEach(el=>card.appendChild(el)); grid.appendChild(card);
  });
  emptyState.classList.add("hidden");
  weatherContent.classList.remove("hidden");
}
async function saveSearch(city) {
  try {
    const response = await fetch("/api/history",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({city})});
    if (response.ok) updateHistory(city);
  } catch (_) { /* Weather still works if saving history is temporarily unavailable. */ }
}
function updateHistory(city) {
  const list=document.querySelector(".history-list");
  const empty=list.querySelector(".history-empty"); if(empty) empty.remove();
  const old=[...list.querySelectorAll(".history-chip")].find(el=>el.dataset.city.toLowerCase()===city.toLowerCase());
  if(old) old.remove();
  const chip=document.createElement("button"); chip.className="history-chip"; chip.dataset.city=city;
  const icon=document.createElement("span"); icon.textContent="◷";
  const name=document.createTextNode(city);
  const arrow=document.createElement("b"); arrow.textContent="↗";
  chip.append(icon,name,arrow); list.prepend(chip);
  while(list.children.length>6) list.lastElementChild.remove();
}
form.addEventListener("submit",e=>{e.preventDefault();searchCity(input.value);});
document.addEventListener("click",e=>{
  const target=e.target.closest("[data-city]");
  if(target) searchCity(target.dataset.city);
});
