// ZANBAS – Landing page: pulls a handful of products from the API
(() => {
    'use strict';

    const API_BASE = 'http://localhost:5000/api';

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[char]);
    }

    function getStars(rating) {
        const value = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
        return '★'.repeat(value) + '☆'.repeat(5 - value);
    }

    document.addEventListener('DOMContentLoaded', async () => {
        const grid = document.getElementById('home-product-grid');
        if (!grid) return;

        try {
            const response = await fetch(`${API_BASE}/products`);
            if (!response.ok) throw new Error('Could not load products from the server.');

            const products = await response.json();
            if (!Array.isArray(products) || products.length === 0) {
                grid.innerHTML = '<p>No products available yet.</p>';
                return;
            }

            grid.innerHTML = products.slice(0, 8).map(product => {
                const id = escapeHTML(product._id);
                const name = escapeHTML(product.name);
                const image = escapeHTML(product.image);
                const tag = escapeHTML(product.tag);
                const price = Number(product.price) || 0;

                return `
                    <article class="shop-product-card" data-id="${id}">
                        <a class="shop-product-image" href="product.html?id=${encodeURIComponent(product._id)}" aria-label="View ${name}">
                            ${tag ? `<span class="product-tag">${tag}</span>` : ''}
                            <img src="${image}" alt="${name}" onerror="this.onerror=null;this.src='https://placehold.co/600x600?text=ZANBAS';">
                        </a>
                        <div class="shop-product-info">
                            <h3><a href="product.html?id=${encodeURIComponent(product._id)}">${name}</a></h3>
                            <div class="product-rating"><span>${getStars(product.rating)}</span></div>
                            <div class="product-card-bottom"><strong>$${price.toFixed(2)}</strong></div>
                        </div>
                    </article>
                `;
            }).join('');
        } catch (error) {
            console.error('Home Products Error:', error);
            grid.innerHTML = '<p>Could not load products. Please make sure the backend server is running.</p>';
        }
    });
})();
