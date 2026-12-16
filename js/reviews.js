// ZANBAS – Product reviews widget (Second Collection: GET + POST /api/reviews)
window.ZanbasReviews = (() => {
    'use strict';

    const API_BASE = 'http://localhost:5000/api';
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function starString(n) {
        const v = Math.max(1, Math.min(5, Number(n) || 0));
        return '★'.repeat(v) + '☆'.repeat(5 - v);
    }

    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[char]);
    }

    async function loadReviews(productId, listEl) {
        listEl.innerHTML = '<p>Loading reviews...</p>';

        try {
            const res = await fetch(`${API_BASE}/reviews?product=${encodeURIComponent(productId)}`);
            if (!res.ok) throw new Error('Could not load reviews.');

            const reviews = await res.json();

            if (!Array.isArray(reviews) || reviews.length === 0) {
                listEl.innerHTML = '<p>No reviews yet. Be the first to review this product!</p>';
                return;
            }

            listEl.innerHTML = reviews.map(r => `
                <article class="review-item">
                    <div class="review-item-head">
                        <strong>${escapeHTML(r.customerName)}</strong>
                        <span class="review-stars">${starString(r.rating)}</span>
                    </div>
                    <p>${escapeHTML(r.comment)}</p>
                </article>
            `).join('');
        } catch (error) {
            console.error('Reviews Error:', error);
            listEl.innerHTML = '<p>Could not load reviews. Please make sure the backend server is running.</p>';
        }
    }

    function init(product) {
        const listEl = document.getElementById('pd-reviews-list');
        const form = document.getElementById('pd-review-form');

        if (!listEl || !form || !product || !product._id) return;

        loadReviews(product._id, listEl);

        const name = document.getElementById('rv-name');
        const email = document.getElementById('rv-email');
        const rating = document.getElementById('rv-rating');
        const comment = document.getElementById('rv-comment');
        const out = form.querySelector('.form-message');

        const setError = (input, text) => {
            const field = input.closest('.field');
            field.classList.toggle('invalid', !!text);
            field.querySelector('.error').textContent = text || '';
            return !text;
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const ok = [
                setError(name, name.value.trim().length < 2 ? 'Please enter your name.' : ''),
                setError(email, !emailRe.test(email.value.trim()) ? 'Enter a valid email address.' : ''),
                setError(comment, comment.value.trim().length < 5 ? 'Please write at least 5 characters.' : '')
            ];

            out.textContent = '';
            out.className = 'form-message';
            if (ok.includes(false)) return;

            try {
                const res = await fetch(`${API_BASE}/reviews`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customerName: name.value.trim(),
                        email: email.value.trim(),
                        product: product._id,
                        rating: Number(rating.value),
                        comment: comment.value.trim()
                    })
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.message || 'Could not submit review.');
                }

                form.reset();
                out.textContent = '✓ Thank you! Your review has been submitted.';
                out.className = 'form-message success';

                loadReviews(product._id, listEl);
            } catch (error) {
                console.error('Submit Review Error:', error);
                out.textContent = `✗ ${error.message}`;
                out.className = 'form-message error';
            }
        });
    }

    return { init };
})();
