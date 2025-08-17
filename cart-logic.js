// --- GLOBAL CART LOGIC FOR AQUAFLOW+ ---

// This object holds all product data, including variants for different colors.
const allProducts = {
    'p1': {
        id: 'p1', name: 'Jet 360', price: 29.99, page: 'product-page-1.html',
        defaultVariant: 'Bleu',
        variants: {
            'Bleu': { image: 'https://aquaflow.plus/images/pommeau-de-douche-anti-calcaire-jet360-1.webp' },
            'Rouge': { image: 'https://aquaflow.plus/images/pommeau-de-douche-anti-calcaire-jet360-2.webp' },
            'Argent': { image: 'https://aquaflow.plus/images/pommeau-de-douche-anti-calcaire-jet360-3.webp' },
            'Violet': { image: 'https://aquaflow.plus/images/pommeau-de-douche-anti-calcaire-jet360-4.webp' }
        }
    },
    'p2': {
        id: 'p2', name: 'JetStream Pro', price: 39.99, page: 'product-page-2.html',
        defaultVariant: 'Noir',
        variants: {
            'Noir': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-anti-calcaire-1.webp' },
            'Argent': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-anti-calcaire-2.webp' }
        }
    },
    'p3': {
        id: 'p3', name: 'PureMist', price: 99.99, page: 'product-page-3.html',
        defaultVariant: 'Blanc',
        variants: {
            'Blanc': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-eau-purifiee-1.webp' },
            'Rose': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-eau-purifiee-2.webp' },
            'Jaune': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-eau-purifiee-3.webp' },
            'Gris': { image: 'https://aquaflow.plus/images/pommeau-de-douche-filtrant-eau-purifiee-4.webp' }
        }
    }
};

/**
 * Generates a unique ID for a cart item based on product ID and color.
 * @param {string} productId - The base product ID (e.g., 'p1').
 * @param {string} color - The selected color (e.g., 'Rouge').
 * @returns {string} A unique ID for the cart item (e.g., 'p1-rouge').
 */
function generateCartItemId(productId, color) {
    const sanitizedColor = color.replace(/\s+/g, '-').toLowerCase();
    return `${productId}-${sanitizedColor}`;
}

/**
 * Retrieves the cart from localStorage.
 * @returns {Array} The cart array.
 */
function getCart() {
    return JSON.parse(localStorage.getItem('aquaflowCart')) || [];
}

/**
 * Saves the cart to localStorage and dispatches an update event.
 * @param {Array} cart - The cart array to save.
 */
function saveCart(cart) {
    localStorage.setItem('aquaflowCart', JSON.stringify(cart));
    // Dispatch a global event to notify other parts of the site about the change.
    window.dispatchEvent(new CustomEvent('cartUpdated'));
}

/**
 * Adds a product to the cart or increments its quantity.
 * @param {string} productId - The ID of the product to add.
 * @param {number} quantity - The quantity to add.
 * @param {string} color - The selected color of the product.
 */
function addToCart(productId, quantity = 1, color) {
    const cart = getCart();
    const productData = allProducts[productId];

    if (!productData) {
        console.error(`Product with ID ${productId} not found.`);
        return;
    }

    const selectedColor = color || productData.defaultVariant;
    const variantData = productData.variants[selectedColor];

    if (!variantData) {
        console.error(`Variant for color ${selectedColor} not found for product ${productId}.`);
        return;
    }

    const cartItemId = generateCartItemId(productId, selectedColor);
    const existingItem = cart.find(item => item.cartId === cartItemId);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        const newItem = {
            id: productData.id,
            name: productData.name,
            price: productData.price,
            page: productData.page,
            cartId: cartItemId,
            color: selectedColor,
            image: variantData.image, // Use the image from the selected variant
            quantity: quantity
        };
        cart.push(newItem);
    }

    saveCart(cart); // This will now also dispatch the 'cartUpdated' event
    triggerCartIconAnimation();
}

/**
 * Removes all items from the cart and updates the UI.
 */
function clearCart() {
    saveCart([]); // This will save an empty cart and dispatch the 'cartUpdated' event
}

/**
 * Updates the cart icon counter in the header.
 */
function updateCartIcon() {
    const cart = getCart();
    const cartIcon = document.getElementById('header-cart-icon');
    const cartCount = document.getElementById('header-cart-count');
    
    if (cartIcon && cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (totalItems > 0) {
            cartCount.textContent = totalItems;
            cartCount.classList.remove('hidden');
        } else {
            cartCount.classList.add('hidden');
        }
    }
}

/**
 * Adds a short animation to the cart icon.
 */
function triggerCartIconAnimation() {
    const cartIcon = document.getElementById('header-cart-icon');
    if (cartIcon) {
        cartIcon.classList.add('cart-icon-pop');
        setTimeout(() => {
            cartIcon.classList.remove('cart-icon-pop');
        }, 300);
    }
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Initial update of the icon on page load
    updateCartIcon();
    
    // Listen for the global event to update the icon anytime the cart changes
    window.addEventListener('cartUpdated', updateCartIcon);

    const productSection = document.getElementById('products');
    if (productSection) {
        productSection.addEventListener('click', (e) => {
            const buyNowButton = e.target.closest('.btn-buy-now');
            const iconButton = e.target.closest('.btn-add-to-cart-icon');
            const productCard = e.target.closest('.product-card');

            if (!productCard) return;
            
            const productId = productCard.dataset.productId;

            if (buyNowButton || iconButton) {
                e.preventDefault();
                
                const activeSwatch = productCard.querySelector('.color-swatch.active');
                const selectedColor = activeSwatch ? activeSwatch.dataset.color : allProducts[productId].defaultVariant;

                addToCart(productId, 1, selectedColor);

                if (buyNowButton) {
                    window.location.href = 'panier.html';
                }
            }
        });
    }
});