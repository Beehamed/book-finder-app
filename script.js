/**
 * 📚 JavaScript pentru aplicația Book Finder
 * Gestionează interacțiunea utilizatorului, cererile către Open Library API și afișarea rezultatelor.
 */

// --- 1. Definirea elementelor DOM și a API-ului ---
const searchForm = document.getElementById('search-form');
const keywordInput = document.getElementById('keyword');
const bookList = document.getElementById('book-list');

// URL-ul de bază pentru căutarea în Open Library API
const API_URL = 'https://openlibrary.org/search.json?q=';

// --- 2. Funcție pentru generarea cardului unei cărți ---
/**
 * Creează elementul HTML (cardul) pentru o singură carte.
 * @param {object} book Obiectul carte din răspunsul API.
 * @returns {string} Markup-ul HTML al cardului.
 */
function createBookCard(book) {
    // Open Library oferă ID-uri pentru coperți (cover_i)
    const coverId = book.cover_i;
    // URL-ul copertei (M = Medium size, L = Large size)
    const coverUrl = coverId 
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` 
        : 'https://via.placeholder.com/150x200?text=Fara+Coperta'; // Placeholder în lipsa copertei

    // Autorul este adesea un array, îl unim într-un string
    const authors = book.author_name ? book.author_name.join(', ') : 'Autor Necunoscut';

    return `
        <div class="book-card">
            <img 
                src="${coverUrl}" 
                alt="Coperta cărții ${book.title}" 
                class="book-card-cover"
                onerror="this.onerror=null;this.src='https://via.placeholder.com/150x200?text=Eroare';"
            >
            <h3>${book.title}</h3>
            <p>Autor: ${authors}</p>
            <p style="font-size: 0.8em; color: #555;">An Publicație: ${book.first_publish_year || 'N/A'}</p>
        </div>
    `;
}

// --- 3. Funcția principală de căutare (Asincronă) ---
/**
 * Preia input-ul, trimite cererea API, procesează și afișează rezultatele.
 * @param {Event} e Evenimentul de submit al formularului.
 */
async function searchBooks(e) {
    // Oprește reîncărcarea paginii la submit-ul formularului
    e.preventDefault(); 

    // Preia textul introdus de utilizator
    const keyword = keywordInput.value.trim();

    if (keyword === '') {
        bookList.innerHTML = '<p style="color: red;">Te rog, introdu un cuvânt cheie pentru căutare.</p>';
        return;
    }

    // Afișează un mesaj de încărcare
    bookList.innerHTML = '<p>Se încarcă rezultatele...</p>';

    try {
        // Trimite cererea HTTP către Open Library API
        const response = await fetch(`${API_URL}${encodeURIComponent(keyword)}&limit=20`);

        // Gestionare erori de rețea sau răspunsuri HTTP proaste
        if (!response.ok) {
            throw new Error(`Eroare HTTP: ${response.status}`);
        }

        // Primește și procesează datele sub formă JSON
        const data = await response.json();
        const books = data.docs;
        
        let resultsHTML = '';

        // Gestionare cazuri fără rezultate
        if (books.length === 0) {
            resultsHTML = `<p>😔 Nu s-au găsit rezultate pentru "${keyword}". Încearcă o altă căutare.</p>`;
        } else {
            // Afișează dinamic rezultatele
            books.forEach(book => {
                // Verifică dacă cartea are titlu și cel puțin un autor pentru a fi relevantă
                if (book.title && book.author_name) {
                    resultsHTML += createBookCard(book);
                }
            });

            if (resultsHTML === '') {
                 resultsHTML = `<p>😔 Nu s-au găsit cărți relevante cu titlu și autor pentru "${keyword}".</p>`;
            }
        }
        
        bookList.innerHTML = resultsHTML;

    } catch (error) {
        // Gestionează erorile de rețea sau procesare
        console.error('Eroare la căutare:', error);
        bookList.innerHTML = `<p style="color: red;">❌ A apărut o eroare la preluarea datelor: ${error.message}.</p>`;
    }
}

// --- 4. Atașarea evenimentului (Entry Point) ---
searchForm.addEventListener('submit', searchBooks);

// Afișează mesajul inițial la încărcarea paginii
bookList.innerHTML = '<p>Niciun rezultat afișat încă. Introdu un cuvânt cheie și apasă Căută!</p>';