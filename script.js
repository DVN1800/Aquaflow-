document.addEventListener('DOMContentLoaded', function () {
    
    // --- Header Scroll Effect ---
    const header = document.getElementById('main-header');
    if (header) {
        const handleScroll = () => {
            // On static pages or product pages, the header is always scrolled. On home page, it's based on scroll position.
            if (window.scrollY > 50 || !document.body.classList.contains('home-page')) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Run on load to set initial state
    }

    // --- Language Switcher ---
    const langSwitcher = document.getElementById('lang-switcher');
    const langButton = document.getElementById('lang-button');
    const langMenu = document.getElementById('lang-menu');
    const langFlag = document.getElementById('lang-flag');
    const langText = document.getElementById('lang-text');
    const langOptions = document.querySelectorAll('.lang-option');

    if(langButton && langMenu) {
        langButton.addEventListener('click', (event) => {
            event.stopPropagation();
            langMenu.classList.toggle('hidden');
        });
    }

    document.addEventListener('click', (event) => {
        if (langMenu && !langMenu.classList.contains('hidden') && !langSwitcher.contains(event.target)) {
            langMenu.classList.add('hidden');
        }
    });

    if (langOptions) {
        langOptions.forEach(option => {
            option.addEventListener('click', function (e) {
                e.preventDefault();
                const lang = this.dataset.lang;
                const flagSpan = this.querySelector('.flag-icon');
                if (flagSpan) {
                    const flagClass = flagSpan.className.split(' ')[1]; // e.g., "flag-icon-us"
                    if (langFlag) {
                       langFlag.className = `flag-icon ${flagClass}`;
                    }
                }
                if (langText) {
                    langText.textContent = lang;
                }
                if (langMenu) {
                    langMenu.classList.add('hidden');
                }
                console.log(`Language changed to ${lang}`);
                // Add your language-switching logic here
            });
        });
    }

    // --- Mobile Menu Toggle ---
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenuCloseButton = document.getElementById('mobile-menu-close-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => mobileMenu.classList.add('active'));
    }
    if (mobileMenuCloseButton && mobileMenu) {
        mobileMenuCloseButton.addEventListener('click', () => mobileMenu.classList.remove('active'));
    }
    // Close mobile menu when a link is clicked
    if(mobileNavLinks && mobileMenu) {
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
            });
        });
    }

    // --- Premium Reveal on Scroll Animation (Staggered) ---
    const animatedSections = document.querySelectorAll('.animate-section');
    const observerOptions = {
        root: null, // Use the viewport as the root
        rootMargin: '0px',
        threshold: 0.05 // Trigger when 5% of the element is visible
    };

    function handleIntersection(entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const children = entry.target.querySelectorAll('.anim-child');
                if (children.length > 0) {
                    children.forEach((child, index) => {
                        child.style.transitionDelay = `${index * 100}ms`;
                        child.classList.add('is-visible');
                    });
                } else {
                    // If no children, animate the section itself
                    entry.target.classList.add('is-visible');
                }
                observer.unobserve(entry.target);
            }
        });
    }

    if (animatedSections.length > 0) {
        const revealObserver = new IntersectionObserver(handleIntersection, observerOptions);
        animatedSections.forEach(section => {
            revealObserver.observe(section);
        });
    }


    // --- Product Card Color Swatch Logic (Home Page) ---
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const swatches = card.querySelectorAll('.color-swatch');
        const image = card.querySelector('.img-default');

        if (swatches.length > 0 && image) {
            swatches.forEach(swatch => {
                swatch.addEventListener('click', function(e) {
                    e.preventDefault();
                    swatches.forEach(s => s.classList.remove('active'));
                    this.classList.add('active');
                    const newImageSrc = this.dataset.imageSrc;
                    if (newImageSrc) {
                        image.src = newImageSrc;
                    }
                });
            });
        }
    });

    // --- Cart Hover Menu Logic ---
    const cartWrapper = document.getElementById('header-cart-wrapper');
    const cartHoverMenu = document.getElementById('cart-hover-menu');
    let leaveTimeout;

    if (cartWrapper && cartHoverMenu) {
        const showMenu = () => {
            clearTimeout(leaveTimeout);
            // First, update the content
            updateCartHoverMenu();
            // Then, make it visible
            cartHoverMenu.classList.add('is-visible');
        };

        const hideMenu = () => {
            leaveTimeout = setTimeout(() => {
                cartHoverMenu.classList.remove('is-visible');
            }, 200); // 200ms delay before hiding
        };

        cartWrapper.addEventListener('mouseenter', showMenu);
        cartWrapper.addEventListener('mouseleave', hideMenu);

        // Add click listener for the clear cart button inside the hover menu
        cartHoverMenu.addEventListener('click', function(e) {
            if (e.target.id === 'clear-cart-hover-btn') {
                if (typeof clearCart === 'function') {
                    clearCart(); // This will handle data and the icon update.
                    updateCartHoverMenu(); // This will update the hover menu UI.
                }
            }
        });
    }
    
    function updateCartHoverMenu() {
        // Ensure cart-logic.js is loaded and getCart is available
        if (typeof getCart !== 'function') {
            console.error("cart-logic.js not loaded or getCart function not found.");
            return;
        }
    
        const cart = getCart();
        const itemsContainer = document.getElementById('cart-hover-items-container');
        const footer = document.getElementById('cart-hover-footer');
        const subtotalEl = document.getElementById('cart-hover-subtotal');
        
        itemsContainer.innerHTML = ''; // Clear previous items
    
        if (cart.length === 0) {
            itemsContainer.innerHTML = '<p class="empty-cart-message">Votre panier est vide.</p>';
            if(footer) footer.classList.add('hidden');
        } else {
            let subtotal = 0;
            cart.forEach(item => {
                const itemHtml = `
                    <div class="cart-hover-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-hover-item-details">
                            <div class="cart-hover-item-name">${item.name}</div>
                            <div class="cart-hover-item-meta">${item.quantity} x ${item.color}</div>
                        </div>
                        <div class="cart-hover-item-price">${(item.price * item.quantity).toFixed(2)}€</div>
                    </div>
                `;
                itemsContainer.innerHTML += itemHtml;
                subtotal += item.price * item.quantity;
            });
    
            if(subtotalEl) subtotalEl.textContent = `${subtotal.toFixed(2)}€`;
            if(footer) footer.classList.remove('hidden');
        }
    }


    // --- PRODUCT PAGE SPECIFIC LOGIC ---

    // --- Foldable Specifications Menu ---
    const specContainer = document.querySelector('.spec-foldable-container');
    const specHeader = document.querySelector('.spec-main-header');
    if (specHeader && specContainer) {
        specHeader.addEventListener('click', () => specContainer.classList.toggle('active'));
    }

    // --- Image Gallery, Color Swatches & Lightbox for Product Page ---
    const mainImage = document.getElementById('main-product-image');
    const thumbnails = document.querySelectorAll('.thumbnail-image');
    const productColorSwatches = document.querySelectorAll('.product-info .color-swatch');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');
    const productInfoContainer = document.querySelector('.product-info');

    function getSelectedColor() {
        const activeSwatch = document.querySelector('.product-info .color-swatch.active');
        return activeSwatch ? activeSwatch.dataset.color : null;
    }
    
    // ** CORRECTED FUNCTION **
    // Updates ALL elements with the class '.product-sku'
    function updateSku(productId, color) {
        const skuElements = document.querySelectorAll('.product-sku'); // Use querySelectorAll
        if (skuElements.length > 0) {
            skuElements.forEach(element => { // Iterate over all found elements
                element.textContent = `SKU: ${productId.toUpperCase()}-${color.toUpperCase()}`;
            });
        }
    }

    function syncActiveStates(activeSrc) {
        // Sync thumbnails
        thumbnails.forEach(thumb => {
            thumb.classList.toggle('active', thumb.src === activeSrc);
        });
        // Sync swatches
        productColorSwatches.forEach(swatch => {
            swatch.classList.toggle('active', swatch.dataset.image === activeSrc);
        });
    }

    if (mainImage) {
        // Handle color swatch clicks
        productColorSwatches.forEach(swatch => {
            swatch.addEventListener('click', function() {
                const newImageSrc = this.dataset.image;
                const newColor = this.dataset.color;
                const productId = productInfoContainer ? productInfoContainer.dataset.productId : '';
                
                mainImage.src = newImageSrc;
                syncActiveStates(newImageSrc);
                
                if (productId) {
                    updateSku(productId, newColor);
                }
            });
        });

        // Handle thumbnail clicks
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', function() {
                const newImageSrc = this.src;
                mainImage.src = newImageSrc;
                syncActiveStates(newImageSrc);

                // Find the corresponding swatch to update SKU
                 const correspondingSwatch = Array.from(productColorSwatches).find(swatch => swatch.dataset.image === newImageSrc);
                 if (correspondingSwatch) {
                     const newColor = correspondingSwatch.dataset.color;
                     const productId = productInfoContainer ? productInfoContainer.dataset.productId : '';
                     if (productId) {
                         updateSku(productId, newColor);
                     }
                 }
            });
        });

        // Handle lightbox opening
        mainImage.addEventListener('click', function() {
            if (lightbox && lightboxImg) {
                lightboxImg.src = this.src;
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }
    
    // Handle lightbox closing
    function closeLightbox() {
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if(lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if(lightbox) lightbox.addEventListener('click', e => {
        if (e.target === lightbox) closeLightbox();
    });

    // --- Add to Cart Icon on Product Page ---
    const addIconBtn = document.getElementById('product-page-add-icon');
    if (addIconBtn) {
        addIconBtn.addEventListener('click', () => {
            if (productInfoContainer) {
                const productId = productInfoContainer.dataset.productId;
                const selectedColor = getSelectedColor();
                addToCart(productId, 1, selectedColor);
            }
        });
    }
    
    // Also handle the footer add to cart button
    const addIconBtnFooter = document.getElementById('product-page-add-icon-footer');
    if (addIconBtnFooter) {
        addIconBtnFooter.addEventListener('click', () => {
             if (productInfoContainer) {
                const productId = productInfoContainer.dataset.productId;
                const selectedColor = getSelectedColor();
                addToCart(productId, 1, selectedColor);
            }
        });
    }


    // --- Product Page Express Checkout ---
    const productPayPalContainer = document.getElementById('paypal-button-container-product');
    const productPayPalContainerFooter = document.getElementById('paypal-button-container-product-footer');
    
    function renderPayPalButtons(containerId, price) {
        if (price > 0) {
            paypal.Buttons({
                createOrder: (data, actions) => {
                    return actions.order.create({
                        purchase_units: [{
                            amount: {
                                value: price,
                                currency_code: 'EUR'
                            }
                        }]
                    });
                },
                onApprove: (data, actions) => {
                    return actions.order.capture().then(details => {
                        const productId = document.querySelector('.product-info').dataset.productId;
                        const selectedColor = getSelectedColor();
                        addToCart(productId, 1, selectedColor);
                        alert('Transaction complétée par ' + details.payer.name.given_name + ' pour ' + price + '€. Votre commande est confirmée.');
                        // Optional: Redirect to a thank you page
                        // window.location.href = 'thank-you.html';
                    });
                },
                onError: (err) => {
                    console.error('PayPal Product Page Error:', err);
                    alert('Une erreur est survenue durant le paiement. Veuillez réessayer.');
                }
            }).render(`#${containerId}`);
        }
    }

    if ((productPayPalContainer || productPayPalContainerFooter) && typeof paypal !== 'undefined') {
        const priceElement = document.querySelector('.product-info .current-price');
        if (priceElement) {
            const priceText = priceElement.textContent.replace(',', '.').replace(/[^\d.]/g, '');
            const productPrice = parseFloat(priceText).toFixed(2);
            
            if (productPayPalContainer) {
                renderPayPalButtons('paypal-button-container-product', productPrice);
            }
            if (productPayPalContainerFooter) {
                renderPayPalButtons('paypal-button-container-product-footer', productPrice);
            }
        }
    }


    // --- Track My Order Page Logic ---
    const trackingForm = document.getElementById('tracking-form');
    const trackingInput = document.getElementById('tracking-input');
    const orderDateInput = document.getElementById('order-date');
    const trackingResultsContainer = document.getElementById('tracking-results');
    const buttonText = document.getElementById('button-text');
    const buttonLoader = document.getElementById('button-loader');

    if (trackingForm) {
        trackingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const trackingValue = trackingInput.value.trim();
            const orderDateValue = orderDateInput.value;

            if (!trackingValue || !orderDateValue) return;

            // Show loader in button
            buttonText.classList.add('hidden');
            buttonLoader.classList.remove('hidden');
            trackingForm.querySelector('button').disabled = true;

            // Simulate API call
            setTimeout(() => {
                // Hide loader
                buttonText.classList.remove('hidden');
                buttonLoader.classList.add('hidden');
                trackingForm.querySelector('button').disabled = false;
                
                // Display mock results based on input
                displayTrackingResults(trackingValue, orderDateValue);

            }, 2000);
        });
    }

    function displayTrackingResults(orderId, orderDateStr) {
        const orderDate = new Date(orderDateStr);
        // Set time to 00:00:00 to compare dates only
        orderDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const diffTime = Math.abs(today - orderDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        let progressPercentage = '0%';
        let stepsCompleted = 1;
        let currentStatus = "Commande confirmée";
        let history = '';

        // Helper function to format dates
        const formatDate = (date) => {
            return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
        };
        
        // Helper function to add days to a date
        const addDays = (date, days) => {
            const result = new Date(date);
            result.setDate(result.getDate() + days);
            return result;
        };

        // Build history based on date difference
        const confirmedDate = orderDate;
        history = `
            <div class="tracking-history-item">
                <div class="history-date">${formatDate(confirmedDate)}</div>
                <div class="history-status">Commande confirmée</div>
                <div class="history-location"></div>
            </div>
        ` + history;

        if (diffDays >= 3) {
            stepsCompleted = 2;
            progressPercentage = '33%';
            currentStatus = "Votre commande est en cours de préparation.";
            const preparedDate = addDays(confirmedDate, 3);
            history = `
                <div class="tracking-history-item">
                    <div class="history-date">${formatDate(preparedDate)}</div>
                    <div class="history-status">En préparation pour l'expédition</div>
                    <div class="history-location">Entrepôt AquaFlow+, MT</div>
                </div>
            ` + history;
        }

        if (diffDays >= 7) {
            stepsCompleted = 3;
            progressPercentage = '66%';
            currentStatus = "Votre commande a été expédiée.";
            const shippedDate = addDays(confirmedDate, 7);
            history = `
                <div class="tracking-history-item">
                    <div class="history-date">${formatDate(shippedDate)}</div>
                    <div class="history-status">Colis expédié</div>
                    <div class="history-location">Centre de tri, MaltaPost, Marsa</div>
                </div>
            ` + history;
        }
        
        if (diffDays >= 30) {
            stepsCompleted = 4;
            progressPercentage = '100%';
            currentStatus = "Votre commande a été livrée.";
            const deliveredDate = addDays(confirmedDate, 30);
             history = `
                <div class="tracking-history-item">
                    <div class="history-date">${formatDate(deliveredDate)}</div>
                    <div class="history-status">Livré</div>
                    <div class="history-location">Votre adresse de livraison</div>
                </div>
            ` + history;
        }

        const resultsHTML = `
            <div class="tracking-results-card">
                <div class="text-center">
                    <p class="text-gray-600">Numéro de commande: <span class="font-bold text-gray-800">${orderId.toUpperCase()}</span></p>
                    <h2 class="text-2xl font-bold text-cyan-600 mt-2">${currentStatus}</h2>
                </div>
                
                <div class="tracking-progress-bar">
                    <div class="progress-line" style="width: 0%;"></div>
                    <div class="progress-step" data-step="1"><div class="progress-step-dot"></div><div class="progress-step-label">Confirmée</div></div>
                    <div class="progress-step" data-step="2"><div class="progress-step-dot"></div><div class="progress-step-label">Préparée</div></div>
                    <div class="progress-step" data-step="3"><div class="progress-step-dot"></div><div class="progress-step-label">Expédiée</div></div>
                    <div class="progress-step" data-step="4"><div class="progress-step-dot"></div><div class="progress-step-label">Livrée</div></div>
                </div>

                <div class="tracking-details">
                    <h3 class="text-xl font-bold text-gray-800">Historique du suivi</h3>
                    <div class="mt-4">${history}</div>
                </div>
            </div>
        `;

        trackingResultsContainer.innerHTML = resultsHTML;
        trackingResultsContainer.classList.remove('hidden');

        // Animate progress bar and steps after rendering
        setTimeout(() => {
            const progressLine = trackingResultsContainer.querySelector('.progress-line');
            if (progressLine) {
                progressLine.style.width = progressPercentage;
            }
            const steps = trackingResultsContainer.querySelectorAll('.progress-step');
            steps.forEach((step, index) => {
                if (index < stepsCompleted) {
                    setTimeout(() => {
                        step.classList.add('completed');
                    }, index * 250);
                }
            });
        }, 100);
    }
// --- Hero Video Facade Loader (Delayed) ---
// This version adds a delay to ensure the image is always the LCP.
const homeSection = document.getElementById('home');

if (document.body.classList.contains('home-page') && homeSection) {
    // We run this function only after the page is fully loaded and settled.
    const loadVideo = () => {
        const video = document.createElement('video');
        
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.className = "absolute top-1/2 left-1/2 w-auto min-w-full min-h-full max-w-none -translate-x-1/2 -translate-y-1/2 z-0";
        
        // IMPORTANT: Provide an optimized .webm and .mp4 version.
        video.innerHTML = `
            <source src="https://aquaflow.plus/videos/pommeau-de-douche-anti-calcaire-eco-video.webm" type="video/webm">
            <source src="https://aquaflow.plus/videos/pommeau-de-douche-anti-calcaire-eco-video.mp4" type="video/mp4">
        `;
        
        video.addEventListener('canplay', function() {
            homeSection.prepend(video);
        });
    };

    // Wait 500 milliseconds AFTER the initial page content is loaded before starting to load the video.
    // This gives the browser plenty of time to register the image as the LCP.
    document.addEventListener("DOMContentLoaded", function() {
        setTimeout(loadVideo, 500); 
    });
}
});