/* ==========================================
   PERAVURANI BUS FINDER V2
   script.js - PART 1
========================================== */

let buses = [];
let places = [];

/* DOM */

const fromInput = document.getElementById("from");
const toInput = document.getElementById("to");

const fromSuggestions = document.getElementById("fromSuggestions");
const toSuggestions = document.getElementById("toSuggestions");

const results = document.getElementById("results");
const searchBtn = document.getElementById("searchBtn");

/* ==========================
   INITIALIZE
========================== */

window.addEventListener("DOMContentLoaded", async () => {

    await loadPlaces();

    await loadBuses();

    setupAutocomplete(fromInput, fromSuggestions);

    setupAutocomplete(toInput, toSuggestions);

});

/* ==========================
   LOAD PLACES
========================== */

async function loadPlaces(){

    try{

        const response = await fetch("data/places.json");

        places = await response.json();

    }

    catch(error){

        console.error("Places JSON Error");

    }

}

/* ==========================
   LOAD BUSES
========================== */

async function loadBuses(){

    try{

        const response = await fetch("data/buses.json");

        buses = await response.json();

    }

    catch(error){

        console.error("Bus JSON Error");

    }

}

/* ==========================
   AUTOCOMPLETE
========================== */

function setupAutocomplete(input, box){

    input.addEventListener("input", () => {

        const value = input.value.trim().toLowerCase();

        box.innerHTML = "";

        if(value === ""){

            box.style.display = "none";

            return;

        }

        const filtered = places.filter(place =>

            place.toLowerCase().includes(value)

        );

        filtered.forEach(place => {

            const item = document.createElement("div");

            item.className = "suggestion-item";

            item.textContent = place;

            item.onclick = () => {

                input.value = place;

                box.style.display = "none";

            };

            box.appendChild(item);

        });

        box.style.display = filtered.length ? "block" : "none";

    });

}

/* ==========================
   HIDE AUTOCOMPLETE
========================== */

document.addEventListener("click",(e)=>{

    if(!fromInput.contains(e.target)){

        fromSuggestions.style.display="none";

    }

    if(!toInput.contains(e.target)){

        toSuggestions.style.display="none";

    }

});
/* ==========================================
/* ==========================================
   PART 2
   SEARCH & DISPLAY RESULTS
========================================== */

/* ==========================
   TIME TO MINUTES
========================== */

function timeToMinutes(time) {

    const [clock, period] = time.split(" ");

    let [hour, minute] = clock.split(":").map(Number);

    if (period === "PM" && hour !== 12) hour += 12;

    if (period === "AM" && hour === 12) hour = 0;

    return hour * 60 + minute;

}

/* ==========================
   SEARCH BUS
========================== */

async function searchBus() {

    const from = fromInput.value.trim().toLowerCase();
    const to = toInput.value.trim().toLowerCase();

    if (from === "" || to === "") {

        alert("Please enter both From and To locations.");

        return;

    }

    searchBtn.disabled = true;
    searchBtn.innerHTML = "⏳ Searching...";

    results.innerHTML = `
        <div class="loading-card">
            <h3>Searching buses...</h3>
            <p>Please wait</p>
        </div>
    `;

    await new Promise(resolve => setTimeout(resolve, 500));

    const filtered = buses.filter(bus =>
        bus.from.toLowerCase() === from &&
        bus.to.toLowerCase() === to
    );

    searchBtn.disabled = false;
    searchBtn.innerHTML = "🔍 Search Bus";

    if (filtered.length === 0) {

        results.innerHTML = `
            <div class="no-result">
                <h2>🚌 No Buses Found</h2>
                <p>No buses are available for this route.</p>
            </div>
        `;

        return;

    }

    filtered.sort((a, b) =>
        timeToMinutes(a.departure) - timeToMinutes(b.departure)
    );

    displayResults(filtered);

}

/* ==========================
   DISPLAY RESULTS
========================== */

function displayResults(busList) {

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let nextBusFound = false;

    results.innerHTML = "";

    busList.forEach((bus) => {

        const card = document.createElement("div");
        card.className = "bus-card";

        const departureMinutes = timeToMinutes(bus.departure);

        const isNextBus =
            !nextBusFound &&
            departureMinutes >= currentMinutes;

        if (isNextBus) {
            nextBusFound = true;
        }

        card.innerHTML = `

        <div class="bus-top">

            <div class="bus-name">
                🚌 ${bus.operator}
            </div>

            <div class="bus-type">
                ${bus.type}
            </div>

        </div>

        <div class="route">
            ${bus.from} → ${bus.to}
        </div>

        <div class="time-row">

            <div class="time-box">
                <h2>${bus.departure}</h2>
                <p>Departure</p>
            </div>

            <div class="arrow">➜</div>

            <div class="time-box">
                <h2>${bus.arrival}</h2>
                <p>Arrival</p>
            </div>

        </div>

        <div class="via">
            📍 Via : ${bus.via}
        </div>

        <div class="badges">

            <span class="badge">
                ${bus.type}
            </span>

            ${isNextBus ? '<span class="badge next">⭐ Next Bus</span>' : ''}

        </div>

        `;

        results.appendChild(card);

    });

}
/* ==========================================
   PART 3
   UTILITIES & EVENTS
========================================== */

/* ==========================
   SWAP PLACES
========================== */

function swapPlaces() {

    const temp = fromInput.value;

    fromInput.value = toInput.value;

    toInput.value = temp;

}

/* ==========================
   QUICK SEARCH
========================== */

function quickSearch(from, to) {

    fromInput.value = from;

    toInput.value = to;

    searchBus();

}

/* ==========================
   CLEAR RESULTS
========================== */

function clearResults() {

    if (fromInput.value === "" || toInput.value === "") {

        results.innerHTML = "";

    }

}

fromInput.addEventListener("input", clearResults);

toInput.addEventListener("input", clearResults);

/* ==========================
   ENTER KEY SEARCH
========================== */

fromInput.addEventListener("keypress", function (e) {

    if (e.key === "Enter") {

        searchBus();

    }

});

toInput.addEventListener("keypress", function (e) {

    if (e.key === "Enter") {

        searchBus();

    }

});

/* ==========================
   SCROLL TO RESULTS
========================== */

const oldDisplayResults = displayResults;

displayResults = function (busList) {

    oldDisplayResults(busList);

    results.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

};

/* ==========================
   HIDE SUGGESTIONS AFTER SEARCH
========================== */

function hideSuggestions() {

    fromSuggestions.style.display = "none";

    toSuggestions.style.display = "none";

}

const originalSearch = searchBus;

searchBus = async function () {

    hideSuggestions();

    await originalSearch();

};

/* ==========================
   SEARCH BUTTON EFFECT
========================== */

searchBtn.addEventListener("mousedown", () => {

    searchBtn.style.transform = "scale(0.97)";

});

searchBtn.addEventListener("mouseup", () => {

    searchBtn.style.transform = "scale(1)";

});

searchBtn.addEventListener("mouseleave", () => {

    searchBtn.style.transform = "scale(1)";

});

/* ==========================
   PAGE READY
========================== */

console.log("✅ Peravurani Bus Finder Loaded Successfully");
/* ==========================
   LIVE DATE & TIME
========================== */

function updateDateTime(){

    const now = new Date();

    const dateOptions = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    };

    const timeOptions = {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    };

    document.getElementById("todayDate").textContent =
        "📅 " + now.toLocaleDateString("en-IN", dateOptions);

    document.getElementById("liveClock").textContent =
        "🕒 " + now.toLocaleTimeString("en-IN", timeOptions);

}

updateDateTime();

setInterval(updateDateTime,1000);