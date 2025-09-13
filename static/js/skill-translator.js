// Skill Translation and Mapping functionality
class SkillTranslator {
    constructor(options = {}) {
        this.apiUrl = options.apiUrl || '/skills/record';
        this.onTranslation = options.onTranslation || function() {};
        this.onError = options.onError || function() {};
        this.onProgress = options.onProgress || function() {};
        
        this.isTranslating = false;
        this.translationHistory = [];
        this.confidenceThreshold = 0.6;
        
        this.skillCategories = {
            'agriculture': ['farming', 'crops', 'irrigation', 'harvest', 'खेती', 'कृषि', 'వ్యవసాయం', 'விவசாயம்'],
            'handicrafts': ['craft', 'art', 'pottery', 'weaving', 'हस्तशिल्प', 'కళలు', 'கைவினைப்பொருள்'],
            'animal_husbandry': ['cattle', 'dairy', 'livestock', 'पशुपालन', 'పశుపాలన', 'கால்நடை'],
            'sales': ['selling', 'market', 'business', 'बिक्री', 'అమ్మకాలు', 'விற்பனை'],
            'construction': ['building', 'labor', 'निर्माण', 'నిర్మాణం', 'கட்டுமானம்'],
            'food_processing': ['cooking', 'food', 'खाना', 'ఆహారం', 'உணவு'],
            'textile': ['cloth', 'fabric', 'कपड़ा', 'వస్త్రం', 'துணி']
        };
        
        this.init();
    }
    
    init() {
        this.setupUI();
        console.log('Skill Translator initialized');
    }
    
    setupUI() {
        // Create translation interface if container exists and widget not already present
        const container = document.querySelector('#skill-translator-container');
        if (container && !container.querySelector('.skill-translator-widget')) {
            container.innerHTML = this.createTranslatorHTML();
            this.setupEventListeners();
        }
    }
    
    createTranslatorHTML() {
        return `
            <div class="skill-translator-widget">
                <div class="translator-header mb-3">
                    <h3>🔄 Skill Translation Engine</h3>
                    <p class="text-muted">Convert your traditional skills into professional language</p>
                </div>
                
                <div class="manual-input-section mb-4">
                    <div class="form-group">
                        <label class="form-label">
                            💬 Describe your skills in your own words:
                        </label>
                        <textarea 
                            id="manual-skill-input" 
                            class="form-textarea" 
                            placeholder="Example: मैं खेती करता हूं और गायों का दूध निकालता हूं"
                            rows="3"
                        ></textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Language:</label>
                            <select id="translation-language" class="form-input">
                                <option value="en">English</option>
                                <option value="hi">हिंदी (Hindi)</option>
                                <option value="te">తెలుగు (Telugu)</option>
                                <option value="ta">தமிழ் (Tamil)</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <button id="translate-btn" class="btn btn-primary">
                                ✨ Translate Skills
                            </button>
                        </div>
                    </div>
                </div>
                
                <div id="translation-progress" class="d-none mb-3">
                    <div class="progress">
                        <div class="progress-bar" style="width: 0%"></div>
                    </div>
                    <p class="text-center mt-2">
                        <span id="progress-text">Processing your skills...</span>
                    </p>
                </div>
                
                <div id="translation-results" class="translation-results">
                    <!-- Translation results will appear here -->
                </div>
                
                <div class="quick-skills-section mt-4">
                    <h4>🚀 Quick Skills</h4>
                    <p class="text-muted mb-3">Click on common skills to add them quickly:</p>
                    <div class="quick-skills-grid">
                        ${this.createQuickSkillsHTML()}
                    </div>
                </div>
            </div>
        `;
    }
    
    createQuickSkillsHTML() {
        const quickSkills = {
            'en': [
                { skill: 'Farming', icon: '🌾' },
                { skill: 'Dairy farming', icon: '🐄' },
                { skill: 'Vegetable selling', icon: '🥕' },
                { skill: 'Handicrafts', icon: '🎨' },
                { skill: 'Construction work', icon: '🔨' },
                { skill: 'Animal care', icon: '🐕' },
                { skill: 'Food preparation', icon: '🍳' },
                { skill: 'Textile work', icon: '🧵' }
            ],
            'hi': [
                { skill: 'खेती करना', icon: '🌾' },
                { skill: 'गाय-भैंस पालना', icon: '🐄' },
                { skill: 'सब्जी बेचना', icon: '🥕' },
                { skill: 'हस्तशिल्प', icon: '🎨' },
                { skill: 'मजदूरी करना', icon: '🔨' },
                { skill: 'पशु देखभाल', icon: '🐕' },
                { skill: 'खाना बनाना', icon: '🍳' },
                { skill: 'कपड़े का काम', icon: '🧵' }
            ],
            'te': [
                { skill: 'వ్యవసాయం', icon: '🌾' },
                { skill: 'పాల వ్యాపారం', icon: '🐄' },
                { skill: 'కూరగాయలు అమ్మకం', icon: '🥕' },
                { skill: 'చేతిపని', icon: '🎨' },
                { skill: 'నిర్మాణ పని', icon: '🔨' },
                { skill: 'పశు సంరక్షణ', icon: '🐕' },
                { skill: 'వంట పని', icon: '🍳' },
                { skill: 'వస్త్రం పని', icon: '🧵' }
            ],
            'ta': [
                { skill: 'விவசாயம்', icon: '🌾' },
                { skill: 'பால் வணிகம்', icon: '🐄' },
                { skill: 'காய்கறி விற்பனை', icon: '🥕' },
                { skill: 'கைவினைப் பொருள்', icon: '🎨' },
                { skill: 'கட்டுமான வேலை', icon: '🔨' },
                { skill: 'கால்நடை பராமரிப்பு', icon: '🐕' },
                { skill: 'சமையல் வேலை', icon: '🍳' },
                { skill: 'துணி வேலை', icon: '🧵' }
            ]
        };
        
        // Create language tabs
        const languageTabs = `
            <div class="language-tabs mb-3">
                <button type="button" class="language-tab active" data-lang="en">English</button>
                <button type="button" class="language-tab" data-lang="hi">हिंदी</button>
                <button type="button" class="language-tab" data-lang="te">తెలుగు</button>
                <button type="button" class="language-tab" data-lang="ta">தமிழ்</button>
            </div>
        `;
        
        // Create skill buttons for each language
        const skillPanels = Object.entries(quickSkills).map(([lang, skillsArray], index) => 
            `<div class="quick-skills-lang" data-lang="${lang}" style="${index === 0 ? '' : 'display: none;'}">
                ${skillsArray.map(({skill, icon}) => 
                    `<button class="quick-skill-btn" data-skill="${skill}" data-lang="${lang}">
                        ${icon} ${skill}
                    </button>`
                ).join('')}
            </div>`
        ).join('');
        
        return languageTabs + skillPanels;
    }
    
    setupEventListeners() {
        // Manual translation button
        const translateBtn = document.querySelector('#translate-btn');
        if (translateBtn) {
            translateBtn.addEventListener('click', () => {
                this.translateManualInput();
            });
        }
        
        // Quick skill buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quick-skill-btn')) {
                this.translateQuickSkill(e.target.dataset.skill, e.target.dataset.lang);
            }
            
            // Language tab switching
            if (e.target.classList.contains('language-tab')) {
                this.switchLanguageTab(e.target.dataset.lang);
            }
        });
        
        // Language selector
        const langSelect = document.querySelector('#translation-language');
        if (langSelect) {
            langSelect.addEventListener('change', (e) => {
                this.updateQuickSkillsDisplay(e.target.value);
            });
        }
        
        // Enter key on textarea
        const textarea = document.querySelector('#manual-skill-input');
        if (textarea) {
            textarea.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    this.translateManualInput();
                }
            });
        }
    }
    
    switchLanguageTab(selectedLang) {
        // Update tab buttons
        document.querySelectorAll('.language-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.lang === selectedLang) {
                tab.classList.add('active');
            }
        });
        
        // Update skill panels
        document.querySelectorAll('.quick-skills-lang').forEach(panel => {
            if (panel.dataset.lang === selectedLang) {
                panel.style.display = '';
            } else {
                panel.style.display = 'none';
            }
        });
        
        // Update the main language selector
        const langSelect = document.querySelector('#translation-language');
        if (langSelect && langSelect.value !== selectedLang) {
            langSelect.value = selectedLang;
        }
    }
    
    async translateManualInput() {
        const textarea = document.querySelector('#manual-skill-input');
        const langSelect = document.querySelector('#translation-language');
        
        if (!textarea || !langSelect) return;
        
        const text = textarea.value.trim();
        const language = langSelect.value;
        
        if (!text) {
            this.onError('Please enter some text to translate');
            return;
        }
        
        await this.translateSkills(text, language);
    }
    
    async translateQuickSkill(skill, language) {
        await this.translateSkills(skill, language);
    }
    
    async translateSkills(text, language) {
        if (this.isTranslating) {
            this.onError('Translation already in progress');
            return;
        }
        
        this.isTranslating = true;
        this.showProgress(true);
        
        try {
            // Update progress
            this.updateProgress(25, 'Analyzing your skills...');
            
            // Call API
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    language: language
                })
            });
            
            this.updateProgress(75, 'Generating professional translations...');
            
            const result = await response.json();
            
            if (result.success) {
                this.updateProgress(100, 'Translation complete!');
                
                // Store in history
                this.translationHistory.push({
                    original: text,
                    language: language,
                    translation: result.translation,
                    timestamp: new Date()
                });
                
                // Display result
                this.displayTranslationResult(result.translation, text, language);
                this.onTranslation(result.translation);
                
                // Clear input
                const textarea = document.querySelector('#manual-skill-input');
                if (textarea) textarea.value = '';
                
            } else {
                throw new Error(result.message || 'Translation failed');
            }
            
        } catch (error) {
            console.error('Translation error:', error);
            this.onError('Translation failed: ' + error.message);
        } finally {
            this.isTranslating = false;
            setTimeout(() => this.showProgress(false), 1000);
        }
    }
    
    displayTranslationResult(translation, originalText, language) {
        const resultsContainer = document.querySelector('#translation-results');
        if (!resultsContainer) return;
        
        const resultHTML = this.createTranslationResultHTML(translation, originalText, language);
        
        // Create new result element
        const resultElement = document.createElement('div');
        resultElement.className = 'translation-result fade-in';
        resultElement.innerHTML = resultHTML;
        
        // Add to top of results
        resultsContainer.insertBefore(resultElement, resultsContainer.firstChild);
        
        // Limit to 5 recent results
        const results = resultsContainer.querySelectorAll('.translation-result');
        if (results.length > 5) {
            results[results.length - 1].remove();
        }
        
        // Animate confidence score
        setTimeout(() => {
            this.animateConfidenceScore(resultElement.querySelector('.confidence-circle'));
        }, 500);
    }
    
    createTranslationResultHTML(translation, originalText, language) {
        const categoryIcon = this.getCategoryIcon(translation.category);
        const confidenceColor = this.getConfidenceColor(translation.confidence);
        
        return `
            <div class="skill-translation-card">
                <div class="translation-header">
                    <div class="original-skill">
                        <span class="language-badge">${this.getLanguageName(language)}</span>
                        <span class="original-text">"${originalText}"</span>
                    </div>
                    <div class="confidence-circle" data-confidence="${translation.confidence * 100}" style="--confidence-color: ${confidenceColor}">
                        <span class="confidence-value">0%</span>
                    </div>
                </div>
                
                <div class="translated-skill">
                    <div class="category-badge">
                        ${categoryIcon} ${translation.category}
                    </div>
                    <h4 class="translated-text">${translation.translated_skill}</h4>
                </div>
                
                <div class="translation-details">
                    ${translation.explanation ? `
                        <div class="explanation">
                            <strong>💡 Explanation:</strong> ${translation.explanation}
                        </div>
                    ` : ''}
                    
                    ${translation.keywords && translation.keywords.length > 0 ? `
                        <div class="keywords mt-2">
                            <strong>🏷️ Keywords:</strong>
                            ${translation.keywords.map(keyword => 
                                `<span class="badge badge-secondary">${keyword}</span>`
                            ).join(' ')}
                        </div>
                    ` : ''}
                </div>
                
                <div class="translation-actions mt-3">
                    <button class="btn btn-sm btn-primary save-skill-btn" data-translation='${JSON.stringify(translation)}'>
                        💾 Save Skill
                    </button>
                    <button class="btn btn-sm btn-outline copy-skill-btn" data-text="${translation.translated_skill}">
                        📋 Copy
                    </button>
                    <button class="btn btn-sm btn-ghost improve-btn" data-original="${originalText}" data-language="${language}">
                        🔄 Improve
                    </button>
                </div>
            </div>
        `;
    }
    
    getCategoryIcon(category) {
        const icons = {
            'Agriculture': '🌾',
            'Handicrafts': '🎨',
            'Animal Husbandry': '🐄',
            'Sales': '🛒',
            'Construction': '🏗️',
            'Food Processing': '🍽️',
            'Textile': '🧵',
            'General': '⚡'
        };
        
        return icons[category] || icons['General'];
    }
    
    getConfidenceColor(confidence) {
        if (confidence >= 0.8) return 'var(--success-green)';
        if (confidence >= 0.6) return 'var(--warning-orange)';
        return 'var(--error-red)';
    }
    
    getLanguageName(code) {
        const names = {
            'en': 'EN',
            'hi': 'हि',
            'te': 'తె',
            'ta': 'த'
        };
        return names[code] || code.toUpperCase();
    }
    
    animateConfidenceScore(element) {
        if (!element) return;
        
        const confidence = parseFloat(element.dataset.confidence);
        const valueElement = element.querySelector('.confidence-value');
        
        let currentValue = 0;
        const increment = confidence / 50; // 50 steps
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= confidence) {
                currentValue = confidence;
                clearInterval(timer);
            }
            
            if (valueElement) {
                valueElement.textContent = Math.round(currentValue) + '%';
            }
            
            // Update CSS custom property for circle animation
            element.style.setProperty('--current-confidence', currentValue);
        }, 20);
    }
    
    updateQuickSkillsDisplay(language) {
        const skillsGroups = document.querySelectorAll('.quick-skills-lang');
        skillsGroups.forEach(group => {
            group.style.display = group.dataset.lang === language ? 'block' : 'none';
        });
    }
    
    showProgress(show) {
        const progressContainer = document.querySelector('#translation-progress');
        if (progressContainer) {
            if (show) {
                progressContainer.classList.remove('d-none');
                this.updateProgress(0, 'Starting translation...');
            } else {
                progressContainer.classList.add('d-none');
            }
        }
    }
    
    updateProgress(percentage, text) {
        const progressBar = document.querySelector('#translation-progress .progress-bar');
        const progressText = document.querySelector('#progress-text');
        
        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }
        
        if (progressText) {
            progressText.textContent = text;
        }
        
        this.onProgress(percentage, text);
    }
    
    // Public methods
    getTranslationHistory() {
        return this.translationHistory;
    }
    
    clearHistory() {
        this.translationHistory = [];
        const resultsContainer = document.querySelector('#translation-results');
        if (resultsContainer) {
            resultsContainer.innerHTML = '';
        }
    }
    
    setConfidenceThreshold(threshold) {
        this.confidenceThreshold = Math.max(0, Math.min(1, threshold));
    }
    
    exportTranslations() {
        const data = {
            translations: this.translationHistory,
            exported_at: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `skillbridge-translations-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
    }
    
    destroy() {
        this.isTranslating = false;
        this.translationHistory = [];
    }
}

// Skill mapping and visualization utilities
class SkillMapper {
    constructor() {
        this.skillNetwork = new Map();
        this.categories = new Set();
        this.relationships = [];
    }
    
    addSkill(skill, category, relatedSkills = []) {
        const skillNode = {
            name: skill,
            category: category,
            related: relatedSkills,
            strength: 1.0
        };
        
        this.skillNetwork.set(skill, skillNode);
        this.categories.add(category);
        
        // Add relationships
        relatedSkills.forEach(related => {
            this.relationships.push({
                source: skill,
                target: related,
                weight: 0.8
            });
        });
    }
    
    getSkillSuggestions(inputSkill) {
        const suggestions = [];
        const inputLower = inputSkill.toLowerCase();
        
        for (const [skill, node] of this.skillNetwork) {
            const similarity = this.calculateSimilarity(inputLower, skill.toLowerCase());
            if (similarity > 0.3) {
                suggestions.push({
                    skill: skill,
                    category: node.category,
                    similarity: similarity,
                    related: node.related
                });
            }
        }
        
        return suggestions.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
    }
    
    calculateSimilarity(str1, str2) {
        const len1 = str1.length;
        const len2 = str2.length;
        const matrix = Array(len2 + 1).fill(null).map(() => Array(len1 + 1).fill(null));
        
        for (let i = 0; i <= len1; i++) matrix[0][i] = i;
        for (let j = 0; j <= len2; j++) matrix[j][0] = j;
        
        for (let j = 1; j <= len2; j++) {
            for (let i = 1; i <= len1; i++) {
                const substitutionCost = str1[i - 1] === str2[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(
                    matrix[j][i - 1] + 1,
                    matrix[j - 1][i] + 1,
                    matrix[j - 1][i - 1] + substitutionCost
                );
            }
        }
        
        const distance = matrix[len2][len1];
        return 1 - (distance / Math.max(len1, len2));
    }
    
    getNetworkData() {
        const nodes = Array.from(this.skillNetwork.entries()).map(([skill, node]) => ({
            id: skill,
            name: skill,
            category: node.category,
            group: Array.from(this.categories).indexOf(node.category)
        }));
        
        const links = this.relationships.map(rel => ({
            source: rel.source,
            target: rel.target,
            value: rel.weight
        }));
        
        return { nodes, links };
    }
}

// Make classes available globally
window.SkillTranslator = SkillTranslator;
window.SkillMapper = SkillMapper;
