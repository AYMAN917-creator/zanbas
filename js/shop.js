
(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', async () => {
        const store = window.MarketStore;
        const grid = document.querySelector('.shop-product-grid');

        if (!store || !grid) return;

        const search = document.getElementById('product-search');
        const sort = document.getElementById('sort-by');
        const title = document.getElementById('collection-title');
        const count = document.getElementById('products-count');

        const categoryNames = {
            electronics: 'Electronics',
            watches: 'Watches',
            shoes: 'Shoes',
            'home-living': 'Home & Living'
        };

        let products = [];
        let cards = [];
        let selectedPriceRange = '';

        function escapeHTML(value) {
            return String(value ?? '').replace(/[&<>"']/g, char => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[char]);
        }

        function getBrandFilter(brand) {
            const value = String(brand || '').toLowerCase();

            return ['apple', 'samsung', 'nike', 'adidas'].includes(value)
                ? value
                : 'other';
        }

        function getCategoryName(category) {
            return categoryNames[category] || category;
        }

        function getStars(rating) {
            const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
            return '★'.repeat(value) + '☆'.repeat(5 - value);
        }

        function renderProducts() {
            grid.innerHTML = products.map((product, index) => {
                const id = escapeHTML(product._id);
                const name = escapeHTML(product.name);
                const category = escapeHTML(product.category);
                const brand = getBrandFilter(product.brand);
                const image = escapeHTML(product.image);
                const tag = escapeHTML(product.tag);
                const price = Number(product.price) || 0;
                const rating = Number(product.rating) || 0;
                const reviews = Number(product.reviews) || 0;

                return `
                    <article class="shop-product-card"
                        data-id="${id}"
                        data-category="${category}"
                        data-brand="${brand}"
                        data-rating="${rating}"
                        data-order="${index + 1}">

                        <a class="shop-product-image"
                            href="product.html?id=${encodeURIComponent(product._id)}"
                            aria-label="View ${name}">

                            ${tag ? `<span class="product-tag">${tag}</span>` : ''}

                            <img src="${image}" alt="${name}"
                                onerror="this.onerror=null;this.src='https://placehold.co/600x600?text=ZANBAS';">

                            <button class="product-wishlist" type="button"
                                aria-label="Add ${name} to wishlist">♡</button>
                        </a>

                        <div class="shop-product-info">
                            <span class="product-type">${getCategoryName(product.category).toUpperCase()}</span>

                            <h3>${name}</h3>

                            <div class="product-rating">
                                <span>${getStars(rating)}</span>
                                <small>(${reviews})</small>
                            </div>

                            <div class="product-card-bottom">
                                <strong>$${price.toFixed(2)}</strong>
                                <button type="button" class="add-to-cart">Add to cart</button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');

            cards = Array.from(grid.querySelectorAll('.shop-product-card'));
            syncWishlistButtons();
            applyFilters();
        }

        function selectedValues(name) {
            return Array.from(
                document.querySelectorAll(`input[name="${name}"]:checked`)
            ).map(input => input.value);
        }

        function updateCollectionTitle() {
            const categories = selectedValues('category');

            if (categories.length === 1) {
                title.textContent = getCategoryName(categories[0]);
            } else if (categories.length > 1) {
                title.textContent = 'Selected Collections';
            } else {
                title.textContent = 'Explore All Products';
            }
        }

        function updateFilterStyles() {
            document.querySelectorAll('.filter-group label').forEach(label => {
                const input = label.querySelector('input');
                label.classList.toggle('is-selected', input.checked);
            });
        }

        function sortCards() {
            const mode = sort.value;

            const sortedCards = [...cards].sort((a, b) => {
                const priceA = Number(
                    a.querySelector('.product-card-bottom strong').textContent.replace(/[^\d.]/g, '')
                );

                const priceB = Number(
                    b.querySelector('.product-card-bottom strong').textContent.replace(/[^\d.]/g, '')
                );

                if (mode === 'low-to-high') return priceA - priceB;
                if (mode === 'high-to-low') return priceB - priceA;

                if (mode === 'newest') {
                    return Number(b.dataset.order) - Number(a.dataset.order);
                }

                return Number(a.dataset.order) - Number(b.dataset.order);
            });

            sortedCards.forEach(card => grid.appendChild(card));
        }

        function applyFilters() {
            const categories = selectedValues('category');
            const brands = selectedValues('brand');

            const priceRange =
                document.querySelector('input[name="price"]:checked')?.value || '';

            const minimumRating = Number(
                document.querySelector('input[name="rating"]:checked')?.value || 0
            );

            const query = search.value.trim().toLowerCase();

            let visibleCount = 0;

            cards.forEach(card => {
                const price = Number(
                    card.querySelector('.product-card-bottom strong').textContent.replace(/[^\d.]/g, '')
                );

                const rating = Number(card.dataset.rating);

                const matchesPrice =
                    !priceRange ||
                    (priceRange === 'under-50' && price < 50) ||
                    (priceRange === '50-150' && price >= 50 && price < 150) ||
                    (priceRange === '150-500' && price >= 150 && price <= 500) ||
                    (priceRange === 'over-500' && price > 500);

                const matchesSearch =
                    !query || card.textContent.toLowerCase().includes(query);

                const matchesCategory =
                    categories.length === 0 ||
                    categories.includes(card.dataset.category);

                const matchesBrand =
                    brands.length === 0 ||
                    brands.includes(card.dataset.brand);

                const matchesRating = rating >= minimumRating;

                const visible =
                    matchesPrice &&
                    matchesSearch &&
                    matchesCategory &&
                    matchesBrand &&
                    matchesRating;

                card.hidden = !visible;

                if (visible) visibleCount++;
            });

            count.innerHTML = `Showing <strong>${visibleCount} products</strong>`;

            updateCollectionTitle();
            updateFilterStyles();
        }

        function ensureStatusElement() {
            let status = document.getElementById('shop-action-status');

            if (!status) {
                status = document.createElement('p');
                status.id = 'shop-action-status';
                status.setAttribute('role', 'status');
                grid.insertAdjacentElement('afterend', status);
            }

            return status;
        }

        function syncWishlistButtons() {
            const wishlist = store.readWishlist();

            cards.forEach(card => {
                const button = card.querySelector('.product-wishlist');
                const isSaved = wishlist.includes(card.dataset.id);

                button.textContent = isSaved ? '♥' : '♡';
                button.classList.toggle('is-wishlisted', isSaved);
                button.setAttribute('aria-pressed', String(isSaved));
            });
        }

        // Price filters
        document.querySelectorAll('input[name="price"]').forEach(input => {
            input.addEventListener('click', () => {
                if (selectedPriceRange !== input.value) return;

                setTimeout(() => {
                    if (selectedPriceRange !== input.value) return;

                    input.checked = false;
                    selectedPriceRange = '';
                    applyFilters();
                }, 0);
            });

            input.addEventListener('change', () => {
                selectedPriceRange = input.checked ? input.value : '';
                applyFilters();
            });
        });

        // Other filters
        document.querySelectorAll(
            'input[name="category"], input[name="brand"], input[name="rating"]'
        ).forEach(input => {
            input.addEventListener('change', applyFilters);
        });

        // Search
        search.addEventListener('input', applyFilters);

        // Sorting
        sort.addEventListener('change', () => {
            sortCards();
            applyFilters();
        });

        // Clear filters
        document.querySelector('.clear-filters').addEventListener('click', () => {
            document.querySelectorAll('.shop-sidebar input').forEach(input => {
                input.checked = false;
            });

            selectedPriceRange = '';
            search.value = '';
            sort.value = 'featured';

            sortCards();
            applyFilters();
            search.focus();
        });

        // Category shortcuts
        document.querySelectorAll('[data-filter-category]').forEach(link => {
            link.addEventListener('click', () => {
                const category = link.dataset.filterCategory;

                document.querySelectorAll('input[name="category"]').forEach(input => {
                    input.checked = input.value === category;
                });

                applyFilters();
            });
        });

        // Requested category from URL
        const requestedCategory =
            new URLSearchParams(window.location.search).get('category');

        if (categoryNames[requestedCategory]) {
            document.querySelectorAll('input[name="category"]').forEach(input => {
                input.checked = input.value === requestedCategory;
            });
        }

        // Wishlist and cart
        grid.addEventListener('click', event => {
            const wishlistButton = event.target.closest('.product-wishlist');

            if (wishlistButton) {
                event.preventDefault();
                event.stopPropagation();

                const card = wishlistButton.closest('.shop-product-card');

                store.toggleWishlist(card.dataset.id);
                syncWishlistButtons();

                ensureStatusElement().textContent =
                    `${card.querySelector('h3').textContent} wishlist updated.`;

                return;
            }

            const addButton = event.target.closest('.add-to-cart');

            if (addButton) {
                const card = addButton.closest('.shop-product-card');

                const price = Number(
                    card.querySelector('.product-card-bottom strong').textContent.replace(/[^\d.]/g, '')
                );

                const image = card.querySelector('.shop-product-image img');

                store.addToCart({
                    id: card.dataset.id,
                    name: card.querySelector('h3').textContent.trim(),
                    price,
                    image: image.getAttribute('src'),
                    category: getCategoryName(card.dataset.category)
                });
            }
        });

        // Newsletter
        const newsletter = document.querySelector('.shop-newsletter-form');

        newsletter.addEventListener('submit', event => {
            event.preventDefault();

            const emailInput = newsletter.querySelector('input[type="email"]');
            const email = emailInput.value.trim().toLowerCase();

            const subscriptions = JSON.parse(
                localStorage.getItem('marketNewsletter') || '[]'
            );

            let message;

            if (!email || !emailInput.validity.valid) {
                message = 'Please enter a valid email address.';
            } else if (subscriptions.includes(email)) {
                message = 'This email is already subscribed on this device.';
            } else {
                subscriptions.push(email);

                localStorage.setItem(
                    'marketNewsletter',
                    JSON.stringify(subscriptions)
                );

                message = 'Thank you for subscribing!';
                newsletter.reset();
            }

            let status = newsletter.nextElementSibling;

            if (!status || status.tagName !== 'P') {
                status = document.createElement('p');
                newsletter.insertAdjacentElement('afterend', status);
            }

            status.textContent = message;
        });

        // Load products from MongoDB
        try {
            grid.innerHTML = '<p>Loading products...</p>';

            const response = await fetch('http://localhost:5000/api/products');

            if (!response.ok) {
                throw new Error('Could not load products from the server.');
            }

            products = await response.json();

            if (!Array.isArray(products)) {
                throw new Error('Invalid products data.');
            }

            renderProducts();
            sortCards();

        } catch (error) {
            console.error('Products Error:', error);

            grid.innerHTML = `
                <p>
                    Could not load products.
                    Please make sure the backend server is running.
                </p>
            `;
        }
    });
})();
