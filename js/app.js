// js/app.js

document.addEventListener('DOMContentLoaded', () => {
    const feed = document.getElementById('meme-feed');
    const loader = document.getElementById('loader');
    const toast = document.getElementById('toast');

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    document.querySelectorAll('.trending-tags a, .nav-links a').forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const sub = link.dataset.sub;
            
            if(sub) {
                activeSubreddits = [sub];
                showToast(`Загружаем тему: #${link.textContent.replace('#','')}`);
            } else {
                activeSubreddits = ['Pikabu', 'ru_Anime', 'rusAskReddit', 'Popular_Science_Ru', 'KafkaFPS', 'PikabuPolitics'];
                showToast('Возвращаемся в общую ленту...');
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
            feed.innerHTML = '';
            memeQueue = [];
            seenMemes = new Set();
            
            loader.style.opacity = '1';
            await fetchMemeBatch();
            popMemes(5);
        });
    });

    const heartIcon = `<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    const eyeIcon = `<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>`;

    // 5000+ Unique User Generator
    const namePrefixes = ["Alex", "Ivan", "Sergey", "Dmitry", "Max", "Igor", "Vlad", "Anton", "Pavel", "Oleg", "Sanya", "Vanya", "Petya", "Kolya", "Masha", "Dasha", "Lena", "Ksu", "Cyber", "Dark", "Super", "Iron", "Red", "Black"];
    const nameSuffixes = ["99", "2000", "Pro", "Gamer", "Boss", "_rus", "_ru", "Ivanov", "Smirnov", "Popov", "Sokolov", "Volkov", "Lebedev", "Kozlov", "Orlov", "Makarov", "Zaitsev"];
    function getRandomUsername() {
        return namePrefixes[Math.floor(Math.random() * namePrefixes.length)] + 
               nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)] + 
               (Math.random() > 0.5 ? Math.floor(Math.random()*100) : '');
    }

    const genericComments = [
        "Ору 😂", "Ахаха, жиза", "Где-то я это уже видел", "Лучшее за сегодня!", 
        "Автор гений", "Сохранил на случай важных переговоров", "Одобрено 👍", 
        "Это слишком жизненно", "Неплохо, но можно лучше", "Взоржал аки конь",
        "Мой дед это еще видел", "Подписываюсь под каждым словом", "Тонко-тонко"
    ];

    function getRandomTimestamp() {
        const rand = Math.random();
        if (rand < 0.15) {
            return `${Math.floor(Math.random() * 59) + 1} мин. назад`;
        } else if (rand < 0.4) {
            return `${Math.floor(Math.random() * 23) + 1} ч. назад`;
        } else if (rand < 0.5) {
            return `вчера`;
        } else if (rand < 0.8) {
            return `${Math.floor(Math.random() * 29) + 2} дн. назад`;
        } else if (rand < 0.95) {
            return `${Math.floor(Math.random() * 11) + 1} мес. назад`;
        } else {
            return `${Math.floor(Math.random() * 4) + 1} г. назад`;
        }
    }

    let memeQueue = [];
    let seenMemes = new Set();
    
    // Configured by Sidebar Click
    let activeSubreddits = ['Pikabu', 'ru_Anime', 'rusAskReddit', 'Popular_Science_Ru', 'KafkaFPS', 'PikabuPolitics'];

    // Tag and Nav Routing
    document.querySelectorAll('.trending-tags a, .nav-links a').forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            const sub = link.dataset.sub;
            
            if(sub) {
                activeSubreddits = [sub]; // Focus on specific sub
                showToast(`Загружаем тему: #${link.textContent.replace('#','')}`);
            } else {
                activeSubreddits = ['Pikabu', 'ru_Anime', 'rusAskReddit', 'Popular_Science_Ru', 'KafkaFPS', 'PikabuPolitics'];
                showToast('Возвращаемся в общую ленту...');
            }

            // Reset Feed
            window.scrollTo({ top: 0, behavior: 'smooth' });
            feed.innerHTML = '';
            memeQueue = [];
            seenMemes = new Set(); // Reset seen memory to allow browsing new topics fresh
            
            // Re-fetch
            loader.style.opacity = '1';
            await fetchMemeBatch();
            popMemes(5);
        });
    });

    async function fetchMemeBatch() {
        const sub = activeSubreddits[Math.floor(Math.random() * activeSubreddits.length)];
        try {
            const res = await fetch(`https://meme-api.com/gimme/${sub}/50`);
            const data = await res.json();
            
            if (data && data.memes) {
                data.memes.forEach(meme => {
                    if(meme.url && (meme.url.endsWith('.jpg') || meme.url.endsWith('.png') || meme.url.endsWith('.gif'))) {
                        if(!seenMemes.has(meme.url)) {
                            seenMemes.add(meme.url);
                            meme.generatedAuthor = getRandomUsername();
                            memeQueue.push(meme);
                        }
                    }
                });
            }
        } catch (e) {
            console.error("Failed to load memes batch", e);
        }
    }

    function renderCard(memeData) {
        const card = document.createElement('article');
        card.className = 'meme-card';
        
        let imageUrl = memeData.url;
        let title = memeData.title || "Тут должен быть смешной прикол";
        let author = memeData.generatedAuthor;
        const avatarUrl = `https://i.pravatar.cc/150?u=${encodeURIComponent(author)}`;
        
        let currentLikes = Math.floor(Math.random() * 25) + 1; // Small numbers, less popular
        let currentViews = currentLikes * Math.floor(Math.random() * 5 + 2) + Math.floor(Math.random() * 10);
        let timestamp = getRandomTimestamp();
        
        card.innerHTML = `
            <div class="meme-header">
                <img src="${avatarUrl}" class="meme-avatar" style="object-fit: cover;" alt="avatar">
                <div class="meme-meta">
                    <h4>${author}</h4>
                    <span>${timestamp}</span>
                </div>
            </div>
            <h2 class="meme-title">${title}</h2>
            <div class="meme-media">
                <img src="${imageUrl}" alt="Мем" loading="lazy">
            </div>
            <div class="meme-actions" style="justify-content: flex-start; gap: 2rem;">
                <div class="action-btn btn-like">
                    ${heartIcon} <span class="like-count">${currentLikes}</span>
                </div>
                <div class="action-btn" style="cursor: default;">
                    ${eyeIcon} <span>${currentViews}</span>
                </div>
            </div>
        `;

        const likeBtn = card.querySelector('.btn-like');
        let isLiked = false;
        likeBtn.addEventListener('click', () => {
            isLiked = !isLiked;
            const countSpan = likeBtn.querySelector('.like-count');
            if (isLiked) {
                likeBtn.classList.add('liked');
                countSpan.textContent = currentLikes + 1;
            } else {
                likeBtn.classList.remove('liked');
                countSpan.textContent = currentLikes;
            }
        });

        return card;
    }

    let isPopping = false;
    async function popMemes(count = 5) {
        if(isPopping) return;
        isPopping = true;
        loader.style.opacity = '1';

        if (memeQueue.length < count + 5) {
            await fetchMemeBatch();
        }

        const fragment = document.createDocumentFragment();
        for(let i = 0; i < count; i++) {
            if (memeQueue.length > 0) {
                const meme = memeQueue.shift();
                fragment.appendChild(renderCard(meme));
            }
        }
        
        if (fragment.childElementCount > 0) {
            feed.appendChild(fragment);
        } else {
            showToast("Ищем новые мемы...");
            await fetchMemeBatch();
        }

        loader.style.opacity = '0';
        isPopping = false;
    }

    // Initial load
    popMemes(5);

    // Infinite Scroll
    const observer = new IntersectionObserver((entries) => {
        if(entries[0].isIntersecting) {
            popMemes(5);
        }
    }, { rootMargin: "0px 0px 800px 0px" });

    observer.observe(loader);
});
