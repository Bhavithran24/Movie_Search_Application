const apiKey = '738b03fc'; // 🔑 Replace with your OMDb API key
const searchBtn = document.getElementById('searchBtn');
const queryInput = document.getElementById('query');
const moviesContainer = document.getElementById('movies');
const searchHistoryContainer = document.getElementById('searchHistory');

let searchHistory = [];

// Fetch movie list by title
async function fetchMovies(query) {
  try {
    const response = await fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${apiKey}`);
    const data = await response.json();

    if (data.Response === "False") {
      moviesContainer.innerHTML = `<p>No results found.</p>`;
      return;
    }

    displayMovies(data.Search);
  } catch (error) {
    console.error("Fetch error:", error);
    moviesContainer.innerHTML = `<p>Something went wrong. Please try again.</p>`;
  }
}

// Fetch movie details by IMDb ID
async function fetchMovieDetails(imdbID) {
  const response = await fetch(`https://www.omdbapi.com/?i=${imdbID}&apikey=${apiKey}`);
  const data = await response.json();
  return data;
}

// Display movie cards
function displayMovies(movies) {
  moviesContainer.innerHTML = "";

  movies.forEach(movie => {
    const poster = movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/120x180?text=No+Image";

    const card = document.createElement("div");
    card.className = "movie-card";

    card.innerHTML = `
      <div class="card-content">
        <img src="${poster}" alt="${movie.Title}" />
        <div class="details">
          <div class="movie-title">${movie.Title}</div>
          <div class="movie-year">${movie.Year}</div>
          <div class="extra-details"></div>
        </div>
      </div>
    `;

    const img = card.querySelector("img");
    const extraDetails = card.querySelector(".extra-details");

    img.addEventListener("click", async () => {
      if (extraDetails.innerHTML.trim() !== "") {
        extraDetails.style.display = extraDetails.style.display === "none" ? "block" : "none";
      } else {
        const details = await fetchMovieDetails(movie.imdbID);
        extraDetails.innerHTML = `
          <p><strong>Genre:</strong> ${details.Genre}</p>
          <p><strong>Runtime:</strong> ${details.Runtime}</p>
          <p><strong>Plot:</strong> ${details.Plot}</p>
        `;
        extraDetails.style.display = "block";
      }
    });

    moviesContainer.appendChild(card);
  });
}

// Add to search history
function addToSearchHistory(term) {
  if (!searchHistory.includes(term)) {
    searchHistory.unshift(term);
    if (searchHistory.length > 5) {
      searchHistory.pop();
    }
    renderSearchHistory();
  }
}

// Render search history
function renderSearchHistory() {
  searchHistoryContainer.innerHTML = "<h3>Recent Searches</h3>";
  searchHistory.forEach(term => {
    const btn = document.createElement("button");
    btn.textContent = term;
    btn.addEventListener("click", () => {
      queryInput.value = term;
      fetchMovies(term);
    });
    searchHistoryContainer.appendChild(btn);
  });
}

// On Search Button Click
searchBtn.addEventListener("click", () => {
  const query = queryInput.value.trim();
  if (query) {
    fetchMovies(query);
    addToSearchHistory(query);
  }
});
