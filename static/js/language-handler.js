// Multi-language support for NAVIGATE.AI
class LanguageHandler {
    constructor(defaultLanguage = 'en') {
        this.currentLanguage = defaultLanguage;
        this.translations = new Map();
        this.rtlLanguages = new Set(['ar', 'he', 'fa', 'ur']);
        this.loadingPromises = new Map();
        
        this.init();
    }
    
    async init() {
        try {
            // Load translations for current language
            await this.loadTranslations(this.currentLanguage);
            
            // Apply initial translations
            this.applyTranslations();
            
            // Set up language direction
            this.updateDirection();
            
            console.log('Language handler initialized with:', this.currentLanguage);
        } catch (error) {
            console.error('Failed to initialize language handler:', error);
        }
    }
    
    async loadTranslations(language) {
        if (this.translations.has(language)) {
            return this.translations.get(language);
        }
        
        // Check if already loading
        if (this.loadingPromises.has(language)) {
            return this.loadingPromises.get(language);
        }
        
        // Start loading
        const loadingPromise = this.fetchTranslations(language);
        this.loadingPromises.set(language, loadingPromise);
        
        try {
            const translations = await loadingPromise;
            this.translations.set(language, translations);
            this.loadingPromises.delete(language);
            return translations;
        } catch (error) {
            this.loadingPromises.delete(language);
            throw error;
        }
    }
    
    async fetchTranslations(language) {
        try {
            // Try to load from JSON file first
            const response = await fetch(`/static/data/translations/${language}.json`);
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.warn(`Failed to load translations file for ${language}`);
        }
        
        // Fall back to embedded translations
        return this.getEmbeddedTranslations(language);
    }
    
    getEmbeddedTranslations(language) {
        const translations = {
            en: {
                // Navigation
                'nav.home': 'Home',
                'nav.skills': 'Skills',
                'nav.dashboard': 'Dashboard',
                'nav.recommendations': 'Recommendations',
                'nav.logout': 'Logout',
                
                // Common
                'common.loading': 'Loading...',
                'common.error': 'Error',
                'common.success': 'Success',
                'common.save': 'Save',
                'common.cancel': 'Cancel',
                'common.delete': 'Delete',
                'common.edit': 'Edit',
                'common.next': 'Next',
                'common.previous': 'Previous',
                'common.close': 'Close',
                
                // Authentication
                'auth.login': 'Login',
                'auth.register': 'Register',
                'auth.username': 'Username',
                'auth.email': 'Email',
                'auth.password': 'Password',
                'auth.confirmPassword': 'Confirm Password',
                'auth.forgotPassword': 'Forgot Password?',
                'auth.loginSuccess': 'Login successful!',
                'auth.registerSuccess': 'Registration successful!',
                'auth.invalidCredentials': 'Invalid credentials',
                
                // Onboarding
                'onboarding.welcome': 'Welcome to NAVIGATE.AI',
                'onboarding.subtitle': 'Transform your traditional skills into professional recommendations',
                'onboarding.getStarted': 'Get Started',
                'onboarding.selectLanguage': 'Select your preferred language',
                'onboarding.voiceTest': 'Test your voice recording',
                'onboarding.location': 'Your location (optional)',
                
                // Skills
                'skills.title': 'Your Skills',
                'skills.record': 'Record Skills',
                'skills.translate': 'Translate Skills',
                'skills.recordVoice': 'Record with Voice',
                'skills.typeHere': 'Or type your skills here',
                'skills.startRecording': 'Click to start recording',
                'skills.stopRecording': 'Click to stop recording',
                'skills.listening': 'Listening...',
                'skills.processing': 'Processing your skills...',
                'skills.translated': 'Translated Skill',
                'skills.original': 'Original',
                'skills.confidence': 'Confidence',
                'skills.category': 'Category',
                'skills.explanation': 'Explanation',
                'skills.keywords': 'Keywords',
                'skills.noSkills': 'No skills recorded yet',
                'skills.addMore': 'Add more skills to improve your matches',
                
                // Dashboard
                'dashboard.title': 'Dashboard',
                'dashboard.overview': 'Overview',
                'dashboard.stats': 'Statistics',
                'dashboard.totalSkills': 'Total Skills',
                'dashboard.matchedInternships': 'Matched Internships',
                'dashboard.avgCompatibility': 'Avg. Compatibility',
                'dashboard.applications': 'Applications',
                'dashboard.skillsDistribution': 'Skills Distribution',
                'dashboard.compatibilityTrends': 'Compatibility Trends',
                'dashboard.recentActivity': 'Recent Activity',
                
                // Recommendations
                'recommendations.title': 'Internship Recommendations',
                'recommendations.compatibility': 'Compatibility',
                'recommendations.apply': 'Apply Now',
                'recommendations.viewDetails': 'View Details',
                'recommendations.sendWhatsApp': 'Send via WhatsApp',
                'recommendations.duration': 'Duration',
                'recommendations.location': 'Location',
                'recommendations.stipend': 'Stipend',
                'recommendations.company': 'Company',
                'recommendations.matchedSkills': 'Matched Skills',
                'recommendations.requirements': 'Requirements',
                'recommendations.noMatches': 'No matches found',
                'recommendations.improveMatches': 'Add more skills to get better matches',
                
                // Voice recorder
                'voice.clickToStart': 'Click the microphone to start',
                'voice.listening': 'Listening... Speak now!',
                'voice.processing': 'Processing your voice...',
                'voice.error': 'Voice recording error',
                'voice.noSpeech': 'No speech detected. Please try again.',
                'voice.micPermission': 'Microphone access denied. Please enable permissions.',
                'voice.networkError': 'Network error. Please check your connection.',
                'voice.tips': 'Tips for better recognition:',
                'voice.tipsClear': 'Speak clearly and at normal pace',
                'voice.tipsQuiet': 'Ensure quiet environment',
                'voice.tipsDistance': 'Hold device 6-12 inches from mouth',
                'voice.tipsPermission': 'Allow microphone permissions when prompted',
                
                // Alerts
                'alert.skillRecorded': 'Skill recorded successfully!',
                'alert.skillDeleted': 'Skill deleted successfully',
                'alert.translationFailed': 'Translation failed',
                'alert.networkError': 'Network error occurred',
                'alert.whatsappSent': 'Recommendations sent to your WhatsApp!',
                'alert.applicationSubmitted': 'Application submitted successfully!',
                
                // Footer
                'footer.poweredBy': 'Powered by NAVIGATE.AI',
                'footer.helpingRural': 'Helping rural youth connect with recommendations',
                'footer.version': 'Version 1.0'
            },
            
            hi: {
                // Navigation
                'nav.home': 'होम',
                'nav.skills': 'कौशल',
                'nav.dashboard': 'डैशबोर्ड',
                'nav.recommendations': 'सिफारिशें',
                'nav.logout': 'लॉगआउट',
                
                // Common
                'common.loading': 'लोड हो रहा है...',
                'common.error': 'त्रुटि',
                'common.success': 'सफलता',
                'common.save': 'सेव करें',
                'common.cancel': 'रद्द करें',
                'common.delete': 'हटाएं',
                'common.edit': 'संपादित करें',
                'common.next': 'अगला',
                'common.previous': 'पिछला',
                'common.close': 'बंद करें',
                
                // Authentication
                'auth.login': 'लॉगिन',
                'auth.register': 'रजिस्टर करें',
                'auth.username': 'उपयोगकर्ता नाम',
                'auth.email': 'ईमेल',
                'auth.password': 'पासवर्ड',
                'auth.confirmPassword': 'पासवर्ड की पुष्टि करें',
                'auth.forgotPassword': 'पासवर्ड भूल गए?',
                'auth.loginSuccess': 'लॉगिन सफल!',
                'auth.registerSuccess': 'रजिस्ट्रेशन सफल!',
                'auth.invalidCredentials': 'गलत लॉगिन जानकारी',
                
                // Onboarding
                'onboarding.welcome': 'NAVIGATE.AI में आपका स्वागत है',
                'onboarding.subtitle': 'अपने पारंपरिक कौशल को व्यावसायिक अवसरों में बदलें',
                'onboarding.getStarted': 'शुरू करें',
                'onboarding.selectLanguage': 'अपनी पसंदीदा भाषा चुनें',
                'onboarding.voiceTest': 'अपनी आवाज़ रिकॉर्डिंग का परीक्षण करें',
                'onboarding.location': 'आपका स्थान (वैकल्पिक)',
                
                // Skills
                'skills.title': 'आपके कौशल',
                'skills.record': 'कौशल रिकॉर्ड करें',
                'skills.translate': 'कौशल का अनुवाद करें',
                'skills.recordVoice': 'आवाज़ से रिकॉर्ड करें',
                'skills.typeHere': 'या यहाँ अपने कौशल टाइप करें',
                'skills.startRecording': 'रिकॉर्डिंग शुरू करने के लिए क्लिक करें',
                'skills.stopRecording': 'रिकॉर्डिंग रोकने के लिए क्लिक करें',
                'skills.listening': 'सुन रहा हूं...',
                'skills.processing': 'आपके कौशल प्रोसेस कर रहे हैं...',
                'skills.translated': 'अनुवादित कौशल',
                'skills.original': 'मूल',
                'skills.confidence': 'विश्वास',
                'skills.category': 'श्रेणी',
                'skills.explanation': 'व्याख्या',
                'skills.keywords': 'मुख्य शब्द',
                'skills.noSkills': 'अभी तक कोई कौशल रिकॉर्ड नहीं किया गया',
                'skills.addMore': 'बेहतर मैच के लिए अधिक कौशल जोड़ें',
                
                // Voice recorder
                'voice.clickToStart': 'शुरू करने के लिए माइक्रोफोन पर क्लिक करें',
                'voice.listening': 'सुन रहा हूं... अब बोलें!',
                'voice.processing': 'आपकी आवाज़ प्रोसेस कर रहे हैं...',
                'voice.error': 'आवाज़ रिकॉर्डिंग में त्रुटि',
                'voice.noSpeech': 'कोई आवाज़ नहीं मिली। कृपया फिर से कोशिश करें।',
                'voice.micPermission': 'माइक्रोफोन की अनुमति नहीं मिली। कृपया अनुमति दें।',
                'voice.networkError': 'नेटवर्क त्रुटि। कृपया अपना कनेक्शन जाँचें।',
                'voice.tips': 'बेहतर पहचान के लिए सुझाव:',
                'voice.tipsClear': 'स्पष्ट और सामान्य गति से बोलें',
                'voice.tipsQuiet': 'शांत वातावरण सुनिश्चित करें',
                'voice.tipsDistance': 'डिवाइस को मुंह से 6-12 इंच दूर रखें',
                'voice.tipsPermission': 'पूछे जाने पर माइक्रोफोन की अनुमति दें',
                
                // Alerts
                'alert.skillRecorded': 'कौशल सफलतापूर्वक रिकॉर्ड किया गया!',
                'alert.skillDeleted': 'कौशल सफलतापूर्वक हटाया गया',
                'alert.translationFailed': 'अनुवाद असफल',
                'alert.networkError': 'नेटवर्क त्रुटि हुई',
                'alert.whatsappSent': 'सिफारिशें आपके व्हाट्सऐप पर भेजी गईं!',
                'alert.applicationSubmitted': 'आवेदन सफलतापूर्वक जमा किया गया!'
            },
            
            te: {
                // Navigation
                'nav.home': 'హోమ్',
                'nav.skills': 'నైపుణ్యాలు',
                'nav.dashboard': 'డ్యాష్‌బోర్డ్',
                'nav.recommendations': 'సిఫార్సులు',
                'nav.logout': 'లాగౌట్',
                
                // Common
                'common.loading': 'లోడ్ అవుతోంది...',
                'common.error': 'లోపం',
                'common.success': 'విజయం',
                'common.save': 'సేవ్ చేయండి',
                'common.cancel': 'రద్దు చేయండి',
                'common.delete': 'తొలగించు',
                'common.edit': 'సవరించు',
                'common.next': 'తదుపరి',
                'common.previous': 'మునుపటి',
                'common.close': 'మూసివేయి',
                
                // Skills
                'skills.title': 'మీ నైపుణ్యాలు',
                'skills.record': 'నైపుణ్యాలను రికార్డ్ చేయండి',
                'skills.translate': 'నైపుణ్యాల అనువాదం',
                'skills.recordVoice': 'వాయిస్‌తో రికార్డ్ చేయండి',
                'skills.typeHere': 'లేదా ఇక్కడ మీ నైపుణ్యాలను టైప్ చేయండి',
                'skills.listening': 'వింటున్నాను...',
                'skills.processing': 'మీ నైపుణ్యాలను ప్రాసెస్ చేస్తున్నాం...',
                'skills.original': 'అసలు',
                'skills.confidence': 'నమ్మకం',
                'skills.category': 'వర్గం'
            },
            
            ta: {
                // Navigation
                'nav.home': 'முகப்பு',
                'nav.skills': 'திறன்கள்',
                'nav.dashboard': 'டாஷ்போர்டு',
                'nav.recommendations': 'பரிந்துரைகள்',
                'nav.logout': 'வெளியேறு',
                
                // Common
                'common.loading': 'ஏற்றுகிறது...',
                'common.error': 'பிழை',
                'common.success': 'வெற்றி',
                'common.save': 'சேமி',
                'common.cancel': 'ரத்து செய்',
                'common.delete': 'நீக்கு',
                'common.edit': 'திருத்து',
                'common.next': 'அடுத்து',
                'common.previous': 'முந்தைய',
                'common.close': 'மூடு',
                
                // Skills
                'skills.title': 'உங்கள் திறன்கள்',
                'skills.record': 'திறன்களை பதிவு செய்யுங்கள்',
                'skills.translate': 'திறன்கள் மொழிபெயர்ப்பு',
                'skills.recordVoice': 'குரலுடன் பதிவு செய்யுங்கள்',
                'skills.typeHere': 'அல்லது இங்கே உங்கள் திறன்களை தட்டச்சு செய்யுங்கள்',
                'skills.listening': 'கேட்டுக்கொண்டிருக்கிறேன்...',
                'skills.processing': 'உங்கள் திறன்களை செயலாக்குகிறோம்...',
                'skills.original': 'அசல்',
                'skills.confidence': 'நம்பிக்கை',
                'skills.category': 'வகை'
            }
        };
        
        return translations[language] || translations['en'];
    }
    
    async setLanguage(language) {
        if (language === this.currentLanguage) return;
        
        try {
            // Load translations for new language
            await this.loadTranslations(language);
            
            // Update current language
            this.currentLanguage = language;
            
            // Apply translations
            this.applyTranslations();
            
            // Update direction
            this.updateDirection();
            
            // Save preference
            localStorage.setItem('skillbridge_language', language);
            
            // Trigger language change event
            this.dispatchLanguageChangeEvent(language);
            
            console.log('Language changed to:', language);
        } catch (error) {
            console.error('Failed to change language:', error);
            throw error;
        }
    }
    
    translate(key, params = {}) {
        const translations = this.translations.get(this.currentLanguage);
        if (!translations) {
            console.warn(`No translations loaded for language: ${this.currentLanguage}`);
            return key;
        }
        
        let translation = translations[key];
        if (!translation) {
            // Try English fallback
            const englishTranslations = this.translations.get('en');
            translation = englishTranslations ? englishTranslations[key] : key;
        }
        
        // Replace parameters
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{{${param}}}`, params[param]);
        });
        
        return translation;
    }
    
    applyTranslations() {
        // Find all elements with data-translate attribute
        const elements = document.querySelectorAll('[data-translate]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translated = this.translate(key);
            
            // Check if it's a placeholder, title, or text content
            if (element.hasAttribute('placeholder')) {
                element.placeholder = translated;
            } else if (element.hasAttribute('title')) {
                element.title = translated;
            } else {
                element.textContent = translated;
            }
        });
        
        // Update page title if exists
        const titleElement = document.querySelector('[data-translate-title]');
        if (titleElement) {
            const key = titleElement.getAttribute('data-translate-title');
            document.title = this.translate(key);
        }
    }
    
    updateDirection() {
        const isRTL = this.rtlLanguages.has(this.currentLanguage);
        document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
        document.documentElement.lang = this.currentLanguage;
        
        // Add/remove RTL class for custom styling
        if (isRTL) {
            document.body.classList.add('rtl');
        } else {
            document.body.classList.remove('rtl');
        }
    }
    
    dispatchLanguageChangeEvent(language) {
        const event = new CustomEvent('languageChange', {
            detail: { language, previousLanguage: this.currentLanguage }
        });
        document.dispatchEvent(event);
    }
    
    getCurrentLanguage() {
        return this.currentLanguage;
    }
    
    getAvailableLanguages() {
        return [
            { code: 'en', name: 'English', nativeName: 'English' },
            { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
            { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
            { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' }
        ];
    }
    
    formatNumber(number, options = {}) {
        try {
            return new Intl.NumberFormat(this.currentLanguage, options).format(number);
        } catch (error) {
            return number.toString();
        }
    }
    
    formatDate(date, options = {}) {
        try {
            return new Intl.DateTimeFormat(this.currentLanguage, options).format(date);
        } catch (error) {
            return date.toString();
        }
    }
    
    formatCurrency(amount, currency = 'INR') {
        try {
            return new Intl.NumberFormat(this.currentLanguage, {
                style: 'currency',
                currency: currency
            }).format(amount);
        } catch (error) {
            return `₹${amount}`;
        }
    }
    
    getLanguageDirection(language = this.currentLanguage) {
        return this.rtlLanguages.has(language) ? 'rtl' : 'ltr';
    }
    
    // Helper method to create language selector
    createLanguageSelector(containerId, options = {}) {
        const container = document.querySelector(containerId);
        if (!container) return;
        
        const languages = this.getAvailableLanguages();
        const showNativeName = options.showNativeName !== false;
        
        const selectorHTML = `
            <div class="language-selector">
                ${languages.map(lang => `
                    <button class="language-btn ${lang.code === this.currentLanguage ? 'active' : ''}" 
                            data-lang="${lang.code}">
                        ${showNativeName ? lang.nativeName : lang.name}
                    </button>
                `).join('')}
            </div>
        `;
        
        container.innerHTML = selectorHTML;
        
        // Add click listeners
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('language-btn')) {
                const language = e.target.getAttribute('data-lang');
                this.setLanguage(language);
            }
        });
    }
    
    // Method to translate dynamic content
    translateElement(element, key, params = {}) {
        if (!element) return;
        
        const translated = this.translate(key, params);
        element.textContent = translated;
        element.setAttribute('data-translate', key);
    }
    
    // Method to get plural forms (basic implementation)
    getPlural(key, count, params = {}) {
        const pluralKey = count === 1 ? `${key}.singular` : `${key}.plural`;
        return this.translate(pluralKey, { ...params, count });
    }
    
    destroy() {
        this.translations.clear();
        this.loadingPromises.clear();
    }
}

// Make class available globally
window.LanguageHandler = LanguageHandler;
