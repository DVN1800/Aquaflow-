document.addEventListener('DOMContentLoaded', function () {
    const COOKIE_CONSENT_NAME = 'aquaflow_cookie_consent';
    const COOKIE_EXPIRATION_DAYS = 365;

    // --- Function to load and inject the cookie banner HTML ---
    function loadAndInitializeCookieBanner() {
        // If the banner already exists, just run the setup logic.
        if (document.getElementById('cookie-banner')) {
            initializeCookieBannerLogic();
            return;
        }

        // The banner HTML is now embedded directly into the script as a string.
        // This avoids browser security issues with fetch() on local files.
        const bannerHTML = `
            <div id="cookie-banner" class="cookie-banner">
                <div class="cookie-content">
                    <p class="cookie-text">
                        Nous utilisons des cookies pour améliorer votre expérience. En continuant, vous acceptez notre <a href="politique-de-cookies.html" class="cookie-link">Politique de Cookies</a>.
                    </p>
                    <div class="cookie-buttons">
                        <button id="cookie-accept" class="cookie-btn cookie-btn-accept">Accepter</button>
                        <button id="cookie-decline" class="cookie-btn cookie-btn-decline">Refuser</button>
                        <button id="cookie-prefs" class="cookie-btn cookie-btn-prefs">Préférences</button>
                    </div>
                </div>
            </div>

            <div id="cookie-prefs-modal" class="cookie-modal-overlay">
                <div class="cookie-modal-content">
                    <div class="cookie-modal-header">
                        <h3>Préférences de Cookies</h3>
                        <button id="cookie-modal-close" class="cookie-modal-close">&times;</button>
                    </div>
                    <div class="cookie-modal-body">
                        <p>Gérez vos préférences de cookies. Vous pouvez activer ou désactiver les catégories de cookies ci-dessous.</p>
                        <div class="cookie-pref-item">
                            <div class="cookie-pref-text">
                                <h4>Cookies Strictement Nécessaires</h4>
                                <p>Ces cookies sont essentiels pour le fonctionnement du site et ne peuvent pas être désactivés.</p>
                            </div>
                            <label class="cookie-switch">
                                <input type="checkbox" checked disabled>
                                <span class="cookie-slider round"></span>
                            </label>
                        </div>
                        <div class="cookie-pref-item">
                            <div class="cookie-pref-text">
                                <h4>Cookies de Performance et d'Analyse</h4>
                                <p>Ces cookies nous aident à comprendre comment les visiteurs interagissent avec le site.</p>
                            </div>
                            <label class="cookie-switch">
                                <input type="checkbox" id="cookie-analytics" checked>
                                <span class="cookie-slider round"></span>
                            </label>
                        </div>
                        <div class="cookie-pref-item">
                            <div class="cookie-pref-text">
                                <h4>Cookies de Marketing et de Publicité</h4>
                                <p>Ces cookies sont utilisés pour vous proposer des publicités plus pertinentes.</p>
                            </div>
                            <label class="cookie-switch">
                                <input type="checkbox" id="cookie-marketing" checked>
                                <span class="cookie-slider round"></span>
                            </label>
                        </div>
                    </div>
                    <div class="cookie-modal-footer">
                        <button id="cookie-save-prefs" class="cookie-btn cookie-btn-accept">Sauvegarder</button>
                    </div>
                </div>
            </div>
        `;

        // Inject the HTML at the end of the body
        document.body.insertAdjacentHTML('beforeend', bannerHTML);
        
        // Now that the HTML is on the page, set up its functionality
        initializeCookieBannerLogic();
    }

    // --- Function to set up all event listeners and logic ---
    function initializeCookieBannerLogic() {
        const banner = document.getElementById('cookie-banner');
        const acceptBtn = document.getElementById('cookie-accept');
        const declineBtn = document.getElementById('cookie-decline');
        const prefsBtn = document.getElementById('cookie-prefs');
        
        const modal = document.getElementById('cookie-prefs-modal');
        const closeModalBtn = document.getElementById('cookie-modal-close');
        const savePrefsBtn = document.getElementById('cookie-save-prefs');

        const analyticsCheckbox = document.getElementById('cookie-analytics');
        const marketingCheckbox = document.getElementById('cookie-marketing');

        // If any element is missing, stop the script.
        if (!banner || !acceptBtn || !declineBtn || !prefsBtn || !modal || !analyticsCheckbox || !marketingCheckbox) {
            console.error('Cookie banner element(s) not found. Initialization aborted.');
            return;
        }

        // Function to set a cookie
        function setCookie(name, value, days) {
            let expires = "";
            if (days) {
                const date = new Date();
                date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
                expires = "; expires=" + date.toUTCString();
            }
            document.cookie = name + "=" + (value || "") + expires + "; path=/; SameSite=Lax";
        }

        // Function to get a cookie
        function getCookie(name) {
            const nameEQ = name + "=";
            const ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) == ' ') c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
            }
            return null;
        }

        // Hide banner and set consent
        function handleConsent(consent) {
            setCookie(COOKIE_CONSENT_NAME, JSON.stringify(consent), COOKIE_EXPIRATION_DAYS);
            banner.classList.remove('show');
            console.log('Consent given:', consent);
        }

        // Show the banner if no consent cookie is found
        if (!getCookie(COOKIE_CONSENT_NAME)) {
            setTimeout(() => banner.classList.add('show'), 1000);
        }

        // Event listeners for the main banner buttons
        acceptBtn.addEventListener('click', () => {
            handleConsent({
                necessary: true,
                analytics: true,
                marketing: true,
                timestamp: new Date().toISOString()
            });
        });

        declineBtn.addEventListener('click', () => {
            handleConsent({
                necessary: true,
                analytics: false,
                marketing: false,
                timestamp: new Date().toISOString()
            });
        });

        prefsBtn.addEventListener('click', () => {
            modal.classList.add('show');
            const consent = JSON.parse(getCookie(COOKIE_CONSENT_NAME) || '{}');
            analyticsCheckbox.checked = consent.analytics !== false;
            marketingCheckbox.checked = consent.marketing !== false;
        });

        // Event listeners for the preferences modal
        closeModalBtn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });

        savePrefsBtn.addEventListener('click', () => {
            handleConsent({
                necessary: true,
                analytics: analyticsCheckbox.checked,
                marketing: marketingCheckbox.checked,
                timestamp: new Date().toISOString()
            });
            modal.classList.remove('show');
        });
    }

    // --- Start the process ---
    loadAndInitializeCookieBanner();
});
