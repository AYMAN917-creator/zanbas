// ZANBAS – Manage Products page (full CRUD against the MongoDB API)
(() => {
    'use strict';

    const API_BASE = 'http://localhost:5000/api';

    document.addEventListener('DOMContentLoaded', () => {
        const form = document.getElementById('manage-form');
        const idField = document.getElementById('m-id');
        const productId = document.getElementById('m-productId');
        const name = document.getElementById('m-name');
        const price = document.getElementById('m-price');
        const category = document.getElementById('m-category');
        const brand = document.getElementById('m-brand');
        const stock = document.getElementById('m-stock');
        const tag = document.getElementById('m-tag');
        const image = document.getElementById('m-image');
        const description = document.getElementById('m-description');

        const formTitle = document.getElementById('manage-form-title');
        const submitBtn = document.getElementById('manage-submit-btn');
        const cancelBtn = document.getElementById('manage-cancel-btn');
        const out = form.querySelector('.form-message');

        const tableBody = document.getElementById('manage-table-body');
        const listStatus = document.getElementById('manage-list-status');

        const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);

        const setError = (input, text) => {
            const field = input.closest('.field');
            if (!field) return !text;
            field.classList.toggle('invalid', !!text);
            const err = field.querySelector('.error');
            if (err) err.textContent = text || '';
            return !text;
        };

        function showMessage(el, text, isError) {
            el.textContent = text;
            el.className = isError ? 'form-message error' : 'form-message success';
        }

        function resetForm() {
            form.reset();
            idField.value = '';
            formTitle.textContent = 'Add New Product';
            submitBtn.textContent = 'Add Product';
            cancelBtn.hidden = true;
        }

        function fillForm(product) {
            idField.value = product._id;
            productId.value = product.productId;
            name.value = product.name;
            price.value = product.price;
            category.value = product.category;
            brand.value = product.brand;
            stock.value = product.stock;
            tag.value = product.tag || '';
            image.value = product.image;
            description.value = product.description;

            formTitle.textContent = `Editing: ${product.name}`;
            submitBtn.textContent = 'Save Changes';
            cancelBtn.hidden = false;
            form.scrollIntoView({ behavior: 'smooth' });
        }

        async function loadProducts() {
            tableBody.innerHTML = '<tr><td colspan="6">Loading products...</td></tr>';
            listStatus.textContent = '';
            listStatus.className = '';

            try {
                const res = await fetch(`${API_BASE}/products`);
                if (!res.ok) throw new Error('Could not load products.');

                const products = await res.json();

                if (!Array.isArray(products) || products.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="6">No products yet. Add one above.</td></tr>';
                    return;
                }

                tableBody.innerHTML = products.map(p => `
                    <tr data-id="${p._id}">
                        <td><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=ZANBAS';"></td>
                        <td>${escapeHTML(p.name)}</td>
                        <td>${escapeHTML(p.category)}</td>
                        <td>$${Number(p.price).toFixed(2)}</td>
                        <td>${Number(p.stock)}</td>
                        <td class="row-actions">
                            <button type="button" class="edit-btn">Edit</button>
                            <button type="button" class="delete-btn">Delete</button>
                        </td>
                    </tr>
                `).join('');

                tableBody.querySelectorAll('tr').forEach(row => {
                    const id = row.dataset.id;
                    const product = products.find(p => p._id === id);

                    row.querySelector('.edit-btn').addEventListener('click', () => fillForm(product));
                    row.querySelector('.delete-btn').addEventListener('click', () => deleteProduct(id, product.name));
                });
            } catch (error) {
                console.error('Load Products Error:', error);
                tableBody.innerHTML = '<tr><td colspan="6">Could not load products. Make sure the backend server is running.</td></tr>';
                showMessage(listStatus, 'Could not load products from the server.', true);
            }
        }

        async function deleteProduct(id, label) {
            if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;

            try {
                const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
                const data = await res.json().catch(() => ({}));

                if (!res.ok) throw new Error(data.message || 'Could not delete product.');

                showMessage(listStatus, `✓ "${label}" deleted successfully.`, false);
                loadProducts();
            } catch (error) {
                console.error('Delete Error:', error);
                showMessage(listStatus, `✗ ${error.message}`, true);
            }
        }

        cancelBtn.addEventListener('click', resetForm);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const ok = [
                setError(productId, productId.value.trim().length < 2 ? 'Enter a product ID.' : ''),
                setError(name, name.value.trim().length < 2 ? 'Enter a product name.' : ''),
                setError(price, !(Number(price.value) >= 0) ? 'Enter a valid price.' : ''),
                setError(brand, brand.value.trim().length < 1 ? 'Enter a brand.' : ''),
                setError(stock, stock.value === '' || Number(stock.value) < 0 ? 'Enter a valid stock amount.' : ''),
                setError(image, image.value.trim().length < 3 ? 'Enter an image URL.' : ''),
                setError(description, description.value.trim().length < 5 ? 'Enter a short description.' : '')
            ];

            out.textContent = '';
            out.className = 'form-message';
            if (ok.includes(false)) return;

            const payload = {
                productId: productId.value.trim(),
                name: name.value.trim(),
                price: Number(price.value),
                category: category.value,
                brand: brand.value.trim(),
                stock: Number(stock.value),
                tag: tag.value.trim(),
                image: image.value.trim(),
                description: description.value.trim()
            };

            const isEdit = !!idField.value;
            const url = isEdit ? `${API_BASE}/products/${encodeURIComponent(idField.value)}` : `${API_BASE}/products`;
            const method = isEdit ? 'PUT' : 'POST';

            try {
                const res = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.message || 'Could not save product.');

                showMessage(out, isEdit ? '✓ Product updated successfully.' : '✓ Product added successfully.', false);
                resetForm();
                loadProducts();
            } catch (error) {
                console.error('Save Product Error:', error);
                showMessage(out, `✗ ${error.message}`, true);
            }
        });

        loadProducts();
    });
})();
