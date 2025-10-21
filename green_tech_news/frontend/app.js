document.addEventListener('DOMContentLoaded', () => {
    const stack = document.getElementById('newsStack');
    const toggleLayoutBtn = document.getElementById('toggleLayoutBtn');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const addBtn = document.getElementById('addBtn');
    const addForm = document.getElementById('addForm');
    const addTitle = document.getElementById('addTitle');
    const addSummary = document.getElementById('addSummary');
    const addUrl = document.getElementById('addUrl');
    const addImage = document.getElementById('addImage');
    const cancelAddBtn = document.getElementById('cancelAddBtn');
    const editForm = document.getElementById('editForm');
    const editId = document.getElementById('editId');
    const editTitle = document.getElementById('editTitle');
    const editSummary = document.getElementById('editSummary');
    const editUrl = document.getElementById('editUrl');
    const editImage = document.getElementById('editImage');
    const currentImagePreview = document.getElementById('currentImagePreview');
    const previewImage = document.getElementById('previewImage');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    let newsData = [];
    let filteredData = [];
    let activeCount = 0;
    let isGridMode = false;

    const particles = document.getElementById('particles');
    if (particles) {
        for (let i = 0; i < 60; i++) {
            const p = document.createElement('span');
            p.style.left = Math.random() * 100 + '%';
            p.style.top = Math.random() * 100 + '%';
            p.style.animationDelay = Math.random() * 8 + 's';
            p.style.animationDuration = (Math.random() * 4 + 6) + 's';
            particles.appendChild(p);
        }
    }

    const getRadius = () => (window.innerWidth < 768 ? 200 : 300);

    const sidebar = document.createElement('div');
    sidebar.className = 'sidebar';
    sidebar.innerHTML = `
        <button id="sidebarAddBtn" class="sidebar-btn">➕ Add</button>
        <button id="sidebarSearchBtn" class="sidebar-btn">🔍 Search</button>
        <button id="sidebarEditBtn" class="sidebar-btn">✏️ Edit</button>
        <button id="sidebarDeleteBtn" class="sidebar-btn">🗑️ Delete</button>
    `;
    document.querySelector('.scene').appendChild(sidebar);

    async function fetchNews() {
        try {
            const res = await fetch('/articles');
            newsData = await res.json();
            if (!Array.isArray(newsData)) newsData = [];
            filteredData = [...newsData];
            buildCards(filteredData);
            activeCount = filteredData.length;
            layout();
            updateSidebarVisibility();
        } catch (e) {
            console.error('Failed to fetch news:', e);
            newsData = [];
            filteredData = [];
            stack.innerHTML = '<p>Unable to load news. Please check backend service.</p>';
        }
    }

    function buildCards(data) {
        stack.innerHTML = '';
        data.forEach((article, index) => {
            const card = document.createElement('div');
            card.className = 'news-card';
            card.dataset.id = article.id;
            card.style.transitionDelay = `${index * 0.1}s`;
            const imageHtml = article.imageUrl 
                ? `<div class="card-image"><img src="${escapeHtml(article.imageUrl)}" alt="${escapeHtml(article.title || 'News Image')}" class="news-image" loading="lazy" onerror="this.src='/img/placeholder.jpg'"></div>`
                : '';
            card.innerHTML = `
                ${imageHtml}
                <div class="card-content">
                    <h2>${escapeHtml(article.title || 'No Title')}</h2>
                    <a href="article.html?id=${article.id}" class="read-full-btn" target="_blank">Read Full</a>
                </div>
                ${isGridMode ? `
                <div class="card-actions">
                    <button class="edit-btn" data-id="${article.id}">✏️</button>
                    <button class="delete-btn" data-id="${article.id}">🗑️</button>
                </div>` : ''}
            `;
            stack.appendChild(card);
        });

        if (isGridMode) {
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const article = filteredData.find(a => a.id === id);
                    if (article) {
                        editId.value = article.id;
                        editTitle.value = article.title || '';
                        editSummary.value = article.summary || '';
                        editUrl.value = article.url || '';
                        if (article.imageUrl) {
                            previewImage.src = article.imageUrl;
                            currentImagePreview.style.display = 'block';
                        } else {
                            currentImagePreview.style.display = 'none';
                        }
                        editImage.value = '';
                        editForm.style.display = 'block';
                        stack.style.display = 'none';
                        document.querySelector('.controls.grid-only').style.display = 'none';
                    }
                });
            });

            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (confirm('Confirm to delete this news?')) {
                        try {
                            await fetch(`/articles/${btn.dataset.id}`, { method: 'DELETE' });
                            await fetchNews();
                        } catch (e) {
                            console.error('Delete failed:', e);
                        }
                    }
                });
            });
        }
    }

    function toggleLayout() {
        isGridMode = !isGridMode;
        toggleLayoutBtn.textContent = isGridMode ? 'Switch to 3D Layout' : 'Switch to Grid Layout';
        stack.parentElement.classList.toggle('grid-mode', isGridMode);
        activeCount = filteredData.length;
        buildCards(filteredData);
        layout();
        updateSidebarVisibility();
        addForm.style.display = 'none';
        editForm.style.display = 'none';
        stack.style.display = '';
        if (isGridMode) {
            document.querySelector('.controls.grid-only').style.display = 'flex';
        }
    }

    function updateSidebarVisibility() {
        sidebar.style.display = isGridMode ? 'none' : 'flex';
    }

    function layout() {
        const cards = Array.from(document.querySelectorAll('.news-card'));

        if (isGridMode) {
            stack.classList.remove('rotate-mode');
            cards.forEach((card, index) => {
                card.classList.add('active');
                card.style.opacity = 1;
                card.style.transform = 'none';
                card.style.transitionDelay = `${index * 0.1}s`;
            });
        } else {
            stack.classList.remove('rotate-mode');
            cards.forEach((card, index) => {
                card.classList.remove('active');
                card.style.opacity = 0;
                card.style.transform = 'translate(-50%, -50%) scale(0.92)';
                card.style.transitionDelay = `${index * 0.1}s`;
            });

            const visible = Math.min(activeCount, cards.length);
            if (visible <= 0) {
                stack.innerHTML = '<p>No news content</p>';
                return;
            }

            setTimeout(() => {
                if (visible === 1) {
                    const c0 = cards[0];
                    c0.classList.add('active');
                    c0.style.opacity = 1;
                    c0.style.transform = 'translate(-50%, -50%) scale(1)';
                    c0.style.transitionDelay = '0s';
                } else if (visible === 2) {
                    const [c0, c1] = [cards[0], cards[1]];
                    c0.classList.add('active');
                    c1.classList.add('active');
                    c0.style.opacity = 1;
                    c1.style.opacity = 1;
                    const offset = Math.min(180, Math.max(120, Math.floor(window.innerWidth * 0.18)));
                    c0.style.transform = `translate(calc(-50% - ${offset}px), -50%) scale(1)`;
                    c1.style.transform = `translate(calc(-50% + ${offset}px), -50%) scale(1)`;
                    c0.style.transitionDelay = '0s';
                    c1.style.transitionDelay = '0.1s';
                } else {
                    const R = getRadius();
                    stack.classList.add('rotate-mode');
                    const step = 360 / visible;
                    for (let i = 0; i < visible; i++) {
                        const card = cards[i];
                        card.classList.add('active');
                        card.style.opacity = 1;
                        card.style.transform = `translate(-50%, -50%) rotateY(${i * step}deg) translateZ(${R}px)`;
                        card.style.transitionDelay = `${i * 0.1}s`;
                    }
                }
            }, 300);
        }
    }

    function searchNews() {
        const query = searchInput.value.toLowerCase();
        filteredData = newsData.filter(article => 
            article.title.toLowerCase().includes(query) || 
            article.summary.toLowerCase().includes(query)
        );
        activeCount = filteredData.length;
        buildCards(filteredData);
        layout();
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(addForm);
        formData.append('published_date', new Date().toISOString().split('T')[0]);

        try {
            const res = await fetch('/articles', {
                method: 'POST',
                body: formData
            });
            if (!res.ok) throw new Error('Add failed');
            addForm.style.display = 'none';
            stack.style.display = '';
            document.querySelector('.controls.grid-only').style.display = 'flex';
            addForm.reset();
            await fetchNews();
        } catch (e) {
            console.error('Add news failed:', e);
            alert('Add news failed, please try again');
        }
    });

    cancelAddBtn.addEventListener('click', () => {
        addForm.style.display = 'none';
        stack.style.display = '';
        document.querySelector('.controls.grid-only').style.display = 'flex';
        addForm.reset();
    });

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(editForm);
        formData.append('published_date', new Date().toISOString().split('T')[0]);

        try {
            const res = await fetch(`/articles/${editId.value}`, {
                method: 'PUT',
                body: formData
            });
            if (!res.ok) throw new Error('Update failed');
            editForm.style.display = 'none';
            stack.style.display = '';
            document.querySelector('.controls.grid-only').style.display = 'flex';
            editForm.reset();
            currentImagePreview.style.display = 'none';
            await fetchNews();
        } catch (e) {
            console.error('Update news failed:', e);
            alert('Update news failed, please try again');
        }
    });

    cancelEditBtn.addEventListener('click', () => {
        editForm.style.display = 'none';
        stack.style.display = '';
        document.querySelector('.controls.grid-only').style.display = 'flex';
        editForm.reset();
        currentImagePreview.style.display = 'none';
    });

    toggleLayoutBtn.addEventListener('click', toggleLayout);
    searchBtn.addEventListener('click', searchNews);
    searchInput.addEventListener('input', searchNews);
    addBtn.addEventListener('click', () => {
        addForm.style.display = 'block';
        stack.style.display = 'none';
        document.querySelector('.controls.grid-only').style.display = 'none';
    });

    document.getElementById('sidebarAddBtn').addEventListener('click', () => {
        toggleLayout();
        addBtn.click();
    });

    document.getElementById('sidebarSearchBtn').addEventListener('click', () => {
        toggleLayout();
        searchInput.focus();
    });

    document.getElementById('sidebarEditBtn').addEventListener('click', () => {
        toggleLayout();
        alert('Please select news to edit in grid mode');
    });

    document.getElementById('sidebarDeleteBtn').addEventListener('click', () => {
        toggleLayout();
        alert('Please select news to delete in grid mode');
    });

    window.addEventListener('resize', () => {
        if (!isGridMode && activeCount >= 3) layout();
    });

    fetchNews();
});