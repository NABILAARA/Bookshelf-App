const STORAGE_KEY = "BOOKSHELF_APP_ADVANCED";
let books = [];

const incompleteContainer = document.getElementById("incompleteBookList");
const completeContainer = document.getElementById("completeBookList");
const bookForm = document.getElementById("bookForm");
const titleField = document.getElementById("bookFormTitle");
const authorField = document.getElementById("bookFormAuthor");
const yearField = document.getElementById("bookFormYear");
const isCompleteCheckbox = document.getElementById("bookFormIsComplete");
const dynamicLabelSpan = document.getElementById("dynamicStatusLabel");
const searchInput = document.getElementById("searchBookTitle");
const searchFormElem = document.getElementById("searchBookForm");
const resetSearchBtn = document.getElementById("resetSearchBtn");
const showAllBtn = document.getElementById("showAllBtn");
const incompleteCountSpan = document.getElementById("incompleteCount");
const completeCountSpan = document.getElementById("completeCount");

let searchQuery = "";
let isShowingAll = false;

const SAMPLE_BOOKS = [
    {
        id: "sample-1-dodo",
        title: "Dodo si Burung",
        author: "Petualang Cilik",
        year: 2024,
        isComplete: false
    },
    {
        id: "sample-2-laravel",
        title: "Laravel untuk Pemula",
        author: "Sandhika Galih",
        year: 2023,
        isComplete: true
    },
    {
        id: "sample-3-javascript",
        title: "JavaScript Modern",
        author: "M. Fauzan",
        year: 2024,
        isComplete: false
    },
    {
        id: "sample-4-python",
        title: "Python Crash Course",
        author: "Eric Matthes",
        year: 2019,
        isComplete: true
    }
];

function updateSubmitLabel() {
    if (dynamicLabelSpan) {
        dynamicLabelSpan.innerText = isCompleteCheckbox.checked ? "Selesai dibaca" : "Belum selesai";
    }
}

function loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            books = JSON.parse(stored);
            books = books.map(b => ({ ...b, year: typeof b.year === 'string' ? Number(b.year) : b.year }));
        } catch(e) { 
            books = [...SAMPLE_BOOKS];
        }
    } else {
        books = [...SAMPLE_BOOKS];
        saveToStorage();
    }
}

function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function generateBookId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 8)}`;
}

function getFilteredBooks() {
    if (isShowingAll) {
        return [...books];
    }
    if (!searchQuery.trim()) return [...books];
    const query = searchQuery.trim().toLowerCase();
    return books.filter(book => book.title.toLowerCase().includes(query));
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function updateCounters() {
    const incompleteCount = books.filter(book => !book.isComplete).length;
    const completeCount = books.filter(book => book.isComplete).length;
    if (incompleteCountSpan) incompleteCountSpan.innerText = incompleteCount;
    if (completeCountSpan) completeCountSpan.innerText = completeCount;
}

function addNewBook(title, author, year, isComplete) {
    if (!title.trim() || !author.trim() || isNaN(year) || year <= 0) {
        alert("Mohon isi data dengan benar (tahun harus angka positif).");
        return false;
    }
    const newBook = {
        id: generateBookId(),
        title: title.trim(),
        author: author.trim(),
        year: Number(year),
        isComplete: Boolean(isComplete),
    };
    books.push(newBook);
    saveToStorage();
    renderAll();
    return true;
}

function deleteBookById(id) {
    if (confirm("Hapus buku ini?")) {
        books = books.filter(book => book.id !== id);
        saveToStorage();
        renderAll();
    }
}

function toggleBookCompletion(id) {
    const idx = books.findIndex(b => b.id === id);
    if (idx !== -1) {
        books[idx].isComplete = !books[idx].isComplete;
        saveToStorage();
        renderAll();
    }
}

function editBook(bookId, newTitle, newAuthor, newYear) {
    const targetBook = books.find(b => b.id === bookId);
    if (targetBook) {
        if (newTitle !== undefined && newTitle.trim() !== "") 
            targetBook.title = newTitle.trim();
        if (newAuthor !== undefined && newAuthor.trim() !== "") 
            targetBook.author = newAuthor.trim();
        if (newYear !== undefined && !isNaN(Number(newYear)) && Number(newYear) > 0) 
            targetBook.year = Number(newYear);
        saveToStorage();
        renderAll();
        return true;
    }
    return false;
}

function showEditModal(book) {
    const modalDiv = document.createElement("div");
    modalDiv.style.position = "fixed";
    modalDiv.style.top = "0";
    modalDiv.style.left = "0";
    modalDiv.style.width = "100%";
    modalDiv.style.height = "100%";
    modalDiv.style.backgroundColor = "rgba(0,0,0,0.4)";
    modalDiv.style.display = "flex";
    modalDiv.style.alignItems = "center";
    modalDiv.style.justifyContent = "center";
    modalDiv.style.zIndex = "1000";
    
    const modalContent = document.createElement("div");
    modalContent.style.backgroundColor = "white";
    modalContent.style.borderRadius = "16px";
    modalContent.style.padding = "1.5rem";
    modalContent.style.width = "90%";
    modalContent.style.maxWidth = "400px";
    modalContent.style.boxShadow = "0 20px 35px rgba(0,0,0,0.15)";
    
    modalContent.innerHTML = `
        <h3 style="margin-bottom: 1.2rem; font-size: 1.2rem; font-weight: 600; color: #0f172a;">Edit Buku</h3>
        <label style="display:block; margin-bottom: 0.3rem; font-weight: 500; color: #334155;">Judul</label>
        <input id="editTitle" type="text" value="${escapeHtml(book.title)}" style="width:100%; padding:10px; border-radius:10px; border:1px solid #cbd5e1; margin-bottom:1rem; font-size:0.9rem;" />
        <label style="display:block; margin-bottom: 0.3rem; font-weight: 500; color: #334155;">Penulis</label>
        <input id="editAuthor" type="text" value="${escapeHtml(book.author)}" style="width:100%; padding:10px; border-radius:10px; border:1px solid #cbd5e1; margin-bottom:1rem; font-size:0.9rem;" />
        <label style="display:block; margin-bottom: 0.3rem; font-weight: 500; color: #334155;">Tahun</label>
        <input id="editYear" type="number" value="${book.year}" style="width:100%; padding:10px; border-radius:10px; border:1px solid #cbd5e1; margin-bottom:1.2rem; font-size:0.9rem;" />
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button id="modalCancelBtn" style="background:#e2e8f0; color:#334155;">Batal</button>
            <button id="modalSaveBtn" style="background:#10b981;">Simpan</button>
        </div>
    `;
    
    modalDiv.appendChild(modalContent);
    document.body.appendChild(modalDiv);
    
    const cancelBtn = modalContent.querySelector("#modalCancelBtn");
    const saveBtn = modalContent.querySelector("#modalSaveBtn");
    const editTitleInput = modalContent.querySelector("#editTitle");
    const editAuthorInput = modalContent.querySelector("#editAuthor");
    const editYearInput = modalContent.querySelector("#editYear");
    
    const closeModal = () => modalDiv.remove();
    
    cancelBtn.addEventListener("click", closeModal);
    saveBtn.addEventListener("click", () => {
        const newTitle = editTitleInput.value.trim();
        const newAuthor = editAuthorInput.value.trim();
        let newYear = parseInt(editYearInput.value, 10);
        
        if (!newTitle) {
            alert("Judul tidak boleh kosong!");
            return;
        }
        if (!newAuthor) {
            alert("Penulis tidak boleh kosong!");
            return;
        }
        if (isNaN(newYear) || newYear <= 0) {
            alert("Tahun harus angka positif!");
            return;
        }
        editBook(book.id, newTitle, newAuthor, newYear);
        closeModal();
    });
}

function renderAll() {
    const filtered = getFilteredBooks();
    const incompleteBooks = filtered.filter(book => !book.isComplete);
    const completeBooks = filtered.filter(book => book.isComplete);
    
    renderRack(incompleteContainer, incompleteBooks);
    renderRack(completeContainer, completeBooks);
    updateCounters();
}

function renderRack(container, bookList) {
    container.innerHTML = "";
    
    if (bookList.length === 0) {
        const emptyDiv = document.createElement("div");
        emptyDiv.className = "empty-msg";
        if (isShowingAll) {
            emptyDiv.innerHTML = "Belum ada buku. Yuk tambah buku baru!";
        } else if (searchQuery) {
            emptyDiv.innerHTML = `Tidak ada buku dengan judul "${escapeHtml(searchQuery)}"`;
        } else {
            emptyDiv.innerHTML = "Rak kosong. Yuk tambah buku baru!";
        }
        container.appendChild(emptyDiv);
        return;
    }

    bookList.forEach(book => {
        const bookCard = document.createElement("div");
        bookCard.setAttribute("data-bookid", book.id);
        bookCard.setAttribute("data-testid", "bookItem");

        const titleElem = document.createElement("h3");
        titleElem.setAttribute("data-testid", "bookItemTitle");
        titleElem.innerText = book.title;

        const authorElem = document.createElement("p");
        authorElem.setAttribute("data-testid", "bookItemAuthor");
        authorElem.innerText = `Penulis: ${book.author}`;

        const yearElem = document.createElement("p");
        yearElem.setAttribute("data-testid", "bookItemYear");
        yearElem.innerText = `Tahun: ${book.year}`;

        const buttonGroup = document.createElement("div");
        buttonGroup.className = "card-actions";

        const toggleBtn = document.createElement("button");
        toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
        toggleBtn.innerText = book.isComplete ? "Belum selesai" : "Selesai dibaca";
        toggleBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleBookCompletion(book.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
        deleteBtn.innerText = "Hapus";
        deleteBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            deleteBookById(book.id);
        });

        const editBtn = document.createElement("button");
        editBtn.setAttribute("data-testid", "bookItemEditButton");
        editBtn.innerText = "Edit";
        editBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            showEditModal(book);
        });

        buttonGroup.appendChild(toggleBtn);
        buttonGroup.appendChild(deleteBtn);
        buttonGroup.appendChild(editBtn);
        
        bookCard.appendChild(titleElem);
        bookCard.appendChild(authorElem);
        bookCard.appendChild(yearElem);
        bookCard.appendChild(buttonGroup);
        container.appendChild(bookCard);
    });
}

function handleAddBookSubmit(e) {
    e.preventDefault();
    const title = titleField.value.trim();
    const author = authorField.value.trim();
    const yearRaw = yearField.value.trim();
    
    if (!title || !author || !yearRaw) {
        alert("Semua field harus diisi!");
        return;
    }
    
    const yearNum = Number(yearRaw);
    if (isNaN(yearNum) || !Number.isInteger(yearNum) || yearNum <= 0) {
        alert("Tahun harus berupa bilangan bulat positif");
        return;
    }
    
    const isComplete = isCompleteCheckbox.checked;
    addNewBook(title, author, yearNum, isComplete);
    
    titleField.value = "";
    authorField.value = "";
    yearField.value = "";
    isCompleteCheckbox.checked = false;
    updateSubmitLabel();
}

function handleSearchSubmit(e) {
    e.preventDefault();
    isShowingAll = false;
    searchQuery = searchInput.value;
    renderAll();
}

function resetSearch() {
    searchInput.value = "";
    searchQuery = "";
    isShowingAll = false;
    renderAll();
}

function showAllBooks() {
    searchInput.value = "";
    searchQuery = "";
    isShowingAll = true;
    renderAll();
}

function onSearchInput() {
    if (isShowingAll) {
        isShowingAll = false;
    }
    searchQuery = searchInput.value;
    renderAll();
}

function initApp() {
    loadFromStorage();
    renderAll();
    
    if (isCompleteCheckbox) {
        isCompleteCheckbox.addEventListener("change", updateSubmitLabel);
        updateSubmitLabel();
    }
    
    bookForm.addEventListener("submit", handleAddBookSubmit);
    searchFormElem.addEventListener("submit", handleSearchSubmit);
    resetSearchBtn.addEventListener("click", resetSearch);
    if (showAllBtn) showAllBtn.addEventListener("click", showAllBooks);
    searchInput.addEventListener("input", onSearchInput);
}

initApp();