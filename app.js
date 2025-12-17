let movies = JSON.parse(localStorage.getItem('movieWatchlist')) || [];
let currentFilter = 'all';
let currentSort = 'date-added';
let selectedRating = 0;
let editMovieId = null;
let editRating = 0;
let editStatus = 'to-watch';

const movieTitleInput = document.getElementById('movie-title');
const movieYearInput = document.getElementById('movie-year');
const movieGenreSelect = document.getElementById('movie-genre');
const movieNotesInput = document.getElementById('movie-notes');
const ratingStars = document.querySelectorAll('.rating-stars i');
const ratingValue = document.getElementById('rating-value');
const statusButtons = document.querySelectorAll('.status-btn');
const addMovieBtn = document.getElementById('add-movie-btn');
const searchMovieInput = document.getElementById('search-movie');
const filterButtons = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sort-movies');
const moviesContainer = document.getElementById('movies-container');
const watchedCount = document.getElementById('watched-count');
const toWatchCount = document.getElementById('to-watch-count');
const avgRating = document.getElementById('avg-rating');
const totalMovies = document.getElementById('total-movies');
const quickButtons = document.querySelectorAll('.quick-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const exportBtn = document.getElementById('export-btn');
const editModal = document.getElementById('edit-modal');
const closeModalBtn = document.querySelector('.close-modal');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const updateMovieBtn = document.getElementById('update-movie-btn');
const editTitleInput = document.getElementById('edit-title');
const editYearInput = document.getElementById('edit-year');
const editGenreSelect = document.getElementById('edit-genre');
const editNotesInput = document.getElementById('edit-notes');
const editRatingStars = document.querySelectorAll('.rating-stars i[data-edit-rating]');
const editRatingValue = document.getElementById('edit-rating-value');
const editStatusButtons = document.querySelectorAll('.status-btn[data-edit-status]');

function init() {
    const currentYear = new Date().getFullYear();
    movieYearInput.value = currentYear;
    movieYearInput.min = 1900;
    movieYearInput.max = currentYear + 5;
    
    ratingStars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            selectedRating = rating;
            updateRatingStars(ratingStars, rating);
            ratingValue.textContent = `${rating}/5`;
        });
    });
    
    statusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            statusButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    addMovieBtn.addEventListener('click', addMovie);
    
    searchMovieInput.addEventListener('input', filterAndSortMovies);
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterAndSortMovies();
        });
    });
    
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        filterAndSortMovies();
    });
    
    quickButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const movieText = this.dataset.movie;
            const match = movieText.match(/(.*)\s\((\d{4})\)/);
            
            if (match) {
                movieTitleInput.value = match[1];
                movieYearInput.value = match[2];
                
                showMessage(`Quick added: ${movieText}`, 'success');
                
                setTimeout(() => {
                    movieTitleInput.focus();
                }, 100);
            }
        });
    });
    
    clearAllBtn.addEventListener('click', clearAllMovies);
    exportBtn.addEventListener('click', exportWatchlist);
    
    closeModalBtn.addEventListener('click', closeEditModal);
    cancelEditBtn.addEventListener('click', closeEditModal);
    updateMovieBtn.addEventListener('click', updateMovie);
    
    editRatingStars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.editRating);
            editRating = rating;
            updateRatingStars(editRatingStars, rating);
            editRatingValue.textContent = `${rating}/5`;
        });
    });
    
    editStatusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            editStatusButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            editStatus = this.dataset.editStatus;
        });
    });
    
    loadMovies();
    updateStats();
    filterAndSortMovies();
}

function addMovie() {
    const title = movieTitleInput.value.trim();
    const year = parseInt(movieYearInput.value);
    const genre = movieGenreSelect.value;
    const notes = movieNotesInput.value.trim();
    const status = document.querySelector('.status-btn.active').dataset.status;
    
    if (!title) {
        showMessage('Please enter movie title', 'error');
        movieTitleInput.focus();
        return;
    }
    
    if (!year || year < 1900 || year > 2030) {
        showMessage('Please enter a valid year between 1900 and 2030', 'error');
        movieYearInput.focus();
        return;
    }
    
    const movie = {
        id: Date.now(),
        title: title,
        year: year,
        genre: genre,
        rating: selectedRating,
        status: status,
        notes: notes,
        addedDate: new Date().toISOString()
    };
    
    movies.push(movie);
    
    localStorage.setItem('movieWatchlist', JSON.stringify(movies));
    
    movieTitleInput.value = '';
    movieYearInput.value = new Date().getFullYear();
    movieNotesInput.value = '';
    selectedRating = 0;
    updateRatingStars(ratingStars, 0);
    ratingValue.textContent = 'Not rated';
    
    updateStats();
    filterAndSortMovies();
    
    showMessage(`"${title}" added to watchlist!`, 'success');
    
    addMovieBtn.innerHTML = '<i class="fas fa-check"></i> Added!';
    addMovieBtn.style.background = '#4ecdc4';
    
    setTimeout(() => {
        addMovieBtn.innerHTML = '<i class="fas fa-plus"></i> Add to Watchlist';
        addMovieBtn.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%)';
    }, 1500);
}

function updateRatingStars(stars, rating) {
    stars.forEach(star => {
        const starRating = parseInt(star.dataset.rating || star.dataset.editRating);
        if (starRating <= rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

function loadMovies() {
    moviesContainer.innerHTML = '';
    
    if (movies.length === 0) {
        moviesContainer.innerHTML = `
            <div class="empty-movies">
                <div class="empty-icon">
                    <i class="fas fa-film"></i>
                </div>
                <h3>No movies in your watchlist</h3>
                <p>Add your first movie using the form on the left!</p>
            </div>
        `;
        return;
    }
}

function filterAndSortMovies() {
    let filteredMovies = [...movies];
    
    if (currentFilter !== 'all') {
        if (currentFilter === 'watched' || currentFilter === 'to-watch') {
            filteredMovies = filteredMovies.filter(movie => movie.status === currentFilter);
        } else {
            filteredMovies = filteredMovies.filter(movie => movie.genre === currentFilter);
        }
    }
    
    const searchText = searchMovieInput.value.toLowerCase();
    if (searchText) {
        filteredMovies = filteredMovies.filter(movie => 
            movie.title.toLowerCase().includes(searchText) || 
            movie.notes.toLowerCase().includes(searchText)
        );
    }
    
    filteredMovies.sort((a, b) => {
        switch (currentSort) {
            case 'rating':
                return b.rating - a.rating;
            case 'year':
                return b.year - a.year;
            case 'title':
                return a.title.localeCompare(b.title);
            default:
                return new Date(b.addedDate) - new Date(a.addedDate);
        }
    });
    
    displayMovies(filteredMovies);
}

function displayMovies(movieList) {
    moviesContainer.innerHTML = '';
    
    if (movieList.length === 0) {
        moviesContainer.innerHTML = `
            <div class="empty-movies">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>No movies found</h3>
                <p>Try changing your search or filter</p>
            </div>
        `;
        return;
    }
    
    movieList.forEach((movie, index) => {
        const genreIcons = {
            'action': '🎬',
            'comedy': '😂',
            'drama': '🎭',
            'horror': '👻',
            'sci-fi': '🚀',
            'romance': '💖',
            'thriller': '🔪',
            'animation': '🐰'
        };
        
        const genreNames = {
            'action': 'Action',
            'comedy': 'Comedy',
            'drama': 'Drama',
            'horror': 'Horror',
            'sci-fi': 'Sci-Fi',
            'romance': 'Romance',
            'thriller': 'Thriller',
            'animation': 'Animation'
        };
        
        const movieElement = document.createElement('div');
        movieElement.className = `movie-card ${movie.status}`;
        movieElement.style.animationDelay = `${index * 0.1}s`;
        
        const previewNotes = movie.notes.length > 100 ? 
            movie.notes.substring(0, 100) + '...' : 
            movie.notes;
        
        movieElement.innerHTML = `
            <div class="movie-header">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-year">${movie.year}</div>
            </div>
            <div class="movie-meta">
                <div class="movie-genre">
                    ${genreIcons[movie.genre] || '🎬'} ${genreNames[movie.genre] || movie.genre}
                </div>
                <div class="movie-status">
                    <i class="fas fa-${movie.status === 'watched' ? 'eye' : 'clock'}"></i>
                    ${movie.status === 'watched' ? 'Watched' : 'To Watch'}
                </div>
                <div class="movie-rating">
                    <i class="fas fa-star"></i>
                    ${movie.rating > 0 ? `${movie.rating}/5` : 'Not rated'}
                </div>
            </div>
            <div class="movie-notes" id="notes-${movie.id}">
                ${previewNotes.replace(/\n/g, '<br>')}
                ${movie.notes.length > 100 ? '<div class="read-more" onclick="toggleNotes(' + movie.id + ')">Read more</div>' : ''}
            </div>
            <div class="movie-actions">
                <button class="movie-btn edit-btn" onclick="openEditModal(${movie.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="movie-btn toggle-btn" onclick="toggleMovieStatus(${movie.id})">
                    <i class="fas fa-${movie.status === 'watched' ? 'clock' : 'eye'}"></i>
                    ${movie.status === 'watched' ? 'Mark Unwatched' : 'Mark Watched'}
                </button>
                <button class="movie-btn delete-btn" onclick="deleteMovie(${movie.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        
        moviesContainer.appendChild(movieElement);
    });
}

function toggleNotes(movieId) {
    const notesEl = document.getElementById(`notes-${movieId}`);
    const movie = movies.find(m => m.id === movieId);
    
    if (notesEl.classList.contains('expanded')) {
        const preview = movie.notes.length > 100 ? 
            movie.notes.substring(0, 100) + '...' : 
            movie.notes;
        notesEl.innerHTML = preview.replace(/\n/g, '<br>') + 
            (movie.notes.length > 100 ? '<div class="read-more" onclick="toggleNotes(' + movieId + ')">Read more</div>' : '');
        notesEl.classList.remove('expanded');
    } else {
        notesEl.innerHTML = movie.notes.replace(/\n/g, '<br>') + 
            '<div class="read-more" onclick="toggleNotes(' + movieId + ')">Read less</div>';
        notesEl.classList.add('expanded');
    }
}

function updateStats() {
    const watchedMovies = movies.filter(movie => movie.status === 'watched');
    const toWatchMovies = movies.filter(movie => movie.status === 'to-watch');
    
    watchedCount.textContent = watchedMovies.length;
    toWatchCount.textContent = toWatchMovies.length;
    totalMovies.textContent = movies.length;
    
    const ratedMovies = movies.filter(movie => movie.rating > 0);
    if (ratedMovies.length > 0) {
        const totalRating = ratedMovies.reduce((sum, movie) => sum + movie.rating, 0);
        avgRating.textContent = (totalRating / ratedMovies.length).toFixed(1);
    } else {
        avgRating.textContent = '0.0';
    }
}

function openEditModal(movieId) {
    const movie = movies.find(m => m.id === movieId);
    editMovieId = movieId;
    editRating = movie.rating;
    editStatus = movie.status;
    
    editTitleInput.value = movie.title;
    editYearInput.value = movie.year;
    editGenreSelect.value = movie.genre;
    editNotesInput.value = movie.notes;
    
    updateRatingStars(editRatingStars, movie.rating);
    editRatingValue.textContent = movie.rating > 0 ? `${movie.rating}/5` : 'Not rated';
    
    editStatusButtons.forEach(btn => {
        if (btn.dataset.editStatus === movie.status) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    editModal.style.display = 'flex';
}

function closeEditModal() {
    editModal.style.display = 'none';
    editMovieId = null;
    editRating = 0;
    editStatus = 'to-watch';
}

function updateMovie() {
    if (editMovieId === null) return;
    
    const title = editTitleInput.value.trim();
    const year = parseInt(editYearInput.value);
    const genre = editGenreSelect.value;
    const notes = editNotesInput.value.trim();
    
    if (!title) {
        showMessage('Please enter movie title', 'error');
        editTitleInput.focus();
        return;
    }
    
    if (!year || year < 1900 || year > 2030) {
        showMessage('Please enter a valid year between 1900 and 2030', 'error');
        editYearInput.focus();
        return;
    }
    
    const index = movies.findIndex(movie => movie.id === editMovieId);
    if (index !== -1) {
        movies[index].title = title;
        movies[index].year = year;
        movies[index].genre = genre;
        movies[index].rating = editRating;
        movies[index].status = editStatus;
        movies[index].notes = notes;
        
        localStorage.setItem('movieWatchlist', JSON.stringify(movies));
        
        updateStats();
        filterAndSortMovies();
        closeEditModal();
        
        showMessage(`"${title}" updated successfully!`, 'success');
    }
}

function toggleMovieStatus(movieId) {
    const index = movies.findIndex(movie => movie.id === movieId);
    if (index !== -1) {
        movies[index].status = movies[index].status === 'watched' ? 'to-watch' : 'watched';
        
        localStorage.setItem('movieWatchlist', JSON.stringify(movies));
        
        updateStats();
        filterAndSortMovies();
        
        const status = movies[index].status === 'watched' ? 'watched' : 'unwatched';
        showMessage(`Marked as ${status}`, 'success');
    }
}

function deleteMovie(movieId) {
    const movie = movies.find(m => m.id === movieId);
    if (!movie) return;
    
    if (confirm(`Delete "${movie.title}" from your watchlist?`)) {
        const movieElement = document.querySelector(`[onclick="deleteMovie(${movieId})"]`).closest('.movie-card');
        if (movieElement) {
            movieElement.style.transform = 'scale(0.8)';
            movieElement.style.opacity = '0';
            
            setTimeout(() => {
                const index = movies.findIndex(m => m.id === movieId);
                if (index !== -1) {
                    movies.splice(index, 1);
                }
                
                localStorage.setItem('movieWatchlist', JSON.stringify(movies));
                updateStats();
                filterAndSortMovies();
                
                showMessage(`"${movie.title}" deleted`, 'error');
            }, 300);
        }
    }
}

function clearAllMovies() {
    if (movies.length === 0) {
        showMessage('No movies to clear!', 'info');
        return;
    }
    
    if (confirm('Clear ALL movies from your watchlist? This cannot be undone.')) {
        movies = [];
        
        localStorage.removeItem('movieWatchlist');
        
        updateStats();
        loadMovies();
        
        showMessage('All movies cleared', 'error');
    }
}

function exportWatchlist() {
    if (movies.length === 0) {
        showMessage('No movies to export!', 'info');
        return;
    }
    
    const exportData = {
        movies: movies,
        exportDate: new Date().toISOString(),
        totalMovies: movies.length
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileName = `movie-watchlist-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileName);
    linkElement.click();
    
    showMessage('Watchlist exported successfully!', 'success');
}

function showMessage(text, type) {
    const existingMsg = document.querySelector('.message-toast');
    if (existingMsg) existingMsg.remove();
    
    const message = document.createElement('div');
    message.className = `message-toast ${type}`;
    message.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${text}</span>
    `;
    
    message.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4ecdc4' : type === 'error' ? '#ff6b6b' : '#3498db'};
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        animation: slideInUp 0.3s ease-out;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.style.animation = 'slideOutDown 0.3s ease-out';
        setTimeout(() => message.remove(), 300);
    }, 3000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from { transform: translateY(100px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    @keyframes slideOutDown {
        from { transform: translateY(0); opacity: 1; }
        to { transform: translateY(100px); opacity: 0; }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', init);