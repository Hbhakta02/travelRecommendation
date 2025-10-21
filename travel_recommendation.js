const API_URL = 'travel_recommendation_api.json';

const searchForm = document.querySelector('nav .search');
const searchInput = searchForm?.querySelector('input[type="search"]');
const searchBtn = searchForm?.querySelector('.btn-primary');
const clearBtn = searchForm?.querySelector('.btn-ghost');

// Create results
function ensureResultsContainer() {
  let container = document.querySelector('#results');
  if (!container) {
    container = document.createElement('section');
    container.id = 'results';
    document.body.appendChild(container);
  }

  // Card styling
  if (!document.getElementById('results-style')) {
    const style = document.createElement('style');
    style.id = 'results-style';
    style.textContent = `
      #results .grid {
        display: flex;
        flex-direction: column; /* Stack vertically */
        gap: 24px;
      }
      #results .card {
        background: rgba(2, 6, 23, 0.55);
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 18px;
        overflow: hidden;
        color: #f8fafc;
        box-shadow: 0 6px 16px rgba(0,0,0,0.25);
        display: flex;
        flex-direction: column;
        max-width: 100%;
        animation: fadeIn 0.5s ease;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      #results .card img {
        width: 100%;
        height: 250px; /* Larger image */
        object-fit: cover;
      }
      #results .card .body {
        padding: 18px 22px;
        display: grid;
        gap: 10px;
      }
      #results .card .title {
        font-weight: 800;
        font-size: 1.3rem;
      }
      #results .card .desc {
        color: #d1d5db;
        line-height: 1.5;
        font-size: 1rem;
      }
      #results .visit-btn {
        background: linear-gradient(90deg, #10b981, #0ea5e9);
        color: white;
        font-weight: 600;
        padding: 10px 14px;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        width: fit-content;
        margin-top: 4px;
      }
      #results .visit-btn:hover { filter: brightness(1.1); }
      #results .empty {
        color: #cbd5e1;
        font-size: 1rem;
        padding: 6px 0 2px;
      }
    `;
    document.head.appendChild(style);
  }

  return container;
}

function hideResultsPanel() {
  const container = ensureResultsContainer();
  container.classList.remove('show');
}
function showResultsPanel() {
  const container = ensureResultsContainer();
  container.classList.add('show');
}
function clearResults() {
  const container = ensureResultsContainer();
  container.innerHTML = '';
  hideResultsPanel();
}

// Normalize JSON data
function normalizeData(data) {
  const items = [];

  (data.countries || []).forEach(country => {
    (country.cities || []).forEach(city => {
      items.push({
        type: 'city',
        country: country.name.toLowerCase(),
        name: city.name,
        description: city.description,
        imageUrl: city.imageUrl
      });
    });
  });

  (data.temples || []).forEach(t => {
    items.push({
      type: 'temple',
      name: t.name,
      description: t.description,
      imageUrl: t.imageUrl
    });
  });

  (data.beaches || []).forEach(b => {
    items.push({
      type: 'beach',
      name: b.name,
      description: b.description,
      imageUrl: b.imageUrl
    });
  });

  return items;
}

// Render cards
function renderResults(items) {
  const container = ensureResultsContainer();
  container.innerHTML = '';
  showResultsPanel();

  if (!items.length) {
    const msg = document.createElement('div');
    msg.className = 'empty';
    msg.textContent = 'No matches found. Try searching for "beach", "temple", "Tokyo", or "Australia".';
    container.appendChild(msg);
    return;
  }

  const grid = document.createElement('div');
  grid.className = 'grid';

  items.forEach(it => {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = it.imageUrl;
    img.alt = it.name;

    const body = document.createElement('div');
    body.className = 'body';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = it.name;

    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = it.description;

    const btn = document.createElement('button');
    btn.className = 'visit-btn';
    btn.textContent = 'Visit';
    btn.onclick = () => alert(`More about ${it.name}`);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(btn);

    card.appendChild(img);
    card.appendChild(body);
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

// Plural and keyword handling
function normalizeKeyword(word) {
  const w = word.toLowerCase().trim();

  if (w === 'beaches' || w === 'beache' || w === 'beachs') return 'beach';
  if (w === 'temples' || w === 'templ') return 'temple';
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y'; // cities → city
  if (w.endsWith('s')) return w.slice(0, -1);
  return w;
}

// Search function
function searchItems(data, query) {
  const q = normalizeKeyword(query);
  if (!q) return [];

  const allItems = normalizeData(data);

  // Match by keyword, type, city name, or country
  return allItems.filter(it =>
    it.name.toLowerCase().includes(q) ||
    it.country?.includes(q) ||
    it.type === q
  );
}

// Init function
async function initRecommendations() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Failed to fetch ${API_URL}: ${res.status}`);
    const data = await res.json();
    console.log('✅ Data loaded:', data);

    if (searchBtn && searchInput && clearBtn) {
      searchBtn.addEventListener('click', () => {
        const term = searchInput.value;
        const results = searchItems(data, term);
        renderResults(results);
      });

      searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          searchBtn.click();
        }
      });

      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearResults();
        searchInput.focus();
      });
    }

    hideResultsPanel();
  } catch (err) {
    console.error('Error:', err);
  }
}

initRecommendations();
