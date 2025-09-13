// Main application JavaScript
class NavigateAIApp {
    constructor() {
        this.currentLanguage = localStorage.getItem('navigateai_language') || 'en';
        this.isLoggedIn = false;
        this.user = null;
        this.apiBaseUrl = '/api';

        this.init();
    }

    init() {
        console.log('NAVIGATE.AI App initializing...');

        // Check authentication status
        this.checkAuthStatus();

        // Initialize language handler
        if (window.LanguageHandler) {
            this.languageHandler = new LanguageHandler(this.currentLanguage);
        }

        // Initialize voice recorder if on skills page
        if (document.querySelector('#voice-recorder-container')) {
            this.initVoiceRecorder();
        }

        // Initialize skill translator if on skills page
        if (document.querySelector('#skill-translator-container')) {
            this.initSkillTranslator();
        }

        // Initialize chart utilities if on dashboard
        if (document.querySelector('#dashboard-charts')) {
            this.initCharts();
        }

        // Set up event listeners
        this.setupEventListeners();
        this.setupProfileEventListeners();

        // Load profile and user data if on dashboard
        if (document.querySelector('.profile-section')) {
            this.loadUserProfile();
        }

        // Load analytics data
        this.loadAnalytics();

        console.log('NAVIGATE.AI App initialized');

        // Add global error handler
        window.addEventListener('error', (e) => {
            console.error('Application error:', e.error);
            e.preventDefault();
        });

        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
            e.preventDefault();
        });
    }

    checkAuthStatus() {
        // Check if user is logged in (simple session check)
        const userId = sessionStorage.getItem('user_id');
        if (userId) {
            this.isLoggedIn = true;
            this.user = {
                id: userId,
                username: sessionStorage.getItem('username'),
                language: sessionStorage.getItem('language') || this.currentLanguage
            };
        }
    }

    initVoiceRecorder() {
        if (window.VoiceRecorder) {
            this.voiceRecorder = new VoiceRecorder({
                onResult: (transcript, language) => {
                    this.handleVoiceResult(transcript, language);
                },
                onError: (error) => {
                    this.showAlert('Voice recording error: ' + error, 'error');
                }
            });
        }
    }

    initSkillTranslator() {
        if (window.SkillTranslator) {
            this.skillTranslator = new SkillTranslator({
                apiUrl: '/skills/record',
                onTranslation: (result) => {
                    this.handleSkillTranslation(result);
                },
                onError: (error) => {
                    this.showAlert('Translation error: ' + error, 'error');
                }
            });
        }
    }

    initCharts() {
        if (window.ChartUtils) {
            this.chartUtils = new ChartUtils();
            this.loadDashboardCharts();
        }
    }

    setupEventListeners() {
        // Language selector
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('language-btn')) {
                this.changeLanguage(e.target.dataset.lang);
            }
        });

        // Auth forms
        const loginForm = document.querySelector('#login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin(new FormData(loginForm));
            });
        }

        const registerForm = document.querySelector('#register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister(new FormData(registerForm));
            });
        }

        // Skill management
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('delete-skill-btn')) {
                this.deleteSkill(e.target.dataset.skillId);
            }

            if (e.target.classList.contains('apply-internship-btn')) {
                this.applyToInternship(e.target.dataset.internshipId);
            }

            if (e.target.classList.contains('send-whatsapp-btn')) {
                this.sendWhatsAppRecommendations();
            }
        });

        // Modal handling
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-close') || e.target.classList.contains('modal-overlay')) {
                this.closeModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }

            // Quick language switching with Ctrl + 1-4
            if (e.ctrlKey) {
                const langMap = { '1': 'en', '2': 'hi', '3': 'te', '4': 'ta' };
                if (langMap[e.key]) {
                    this.changeLanguage(langMap[e.key]);
                    e.preventDefault();
                }
            }
        });

        // Auto-save language preference
        window.addEventListener('beforeunload', () => {
            localStorage.setItem('navigateai_language', this.currentLanguage);
        });
    }

    async changeLanguage(language) {
        try {
            this.currentLanguage = language;

            // Update UI language
            if (this.languageHandler) {
                this.languageHandler.setLanguage(language);
            }

            // Save to server if logged in
            if (this.isLoggedIn) {
                const response = await fetch('/auth/set-language', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ language })
                });

                if (!response.ok) {
                    console.warn('Failed to save language preference to server');
                }
            }

            // Update language buttons
            document.querySelectorAll('.language-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.lang === language);
            });

            console.log('Language changed to:', language);
        } catch (error) {
            console.error('Error changing language:', error);
        }
    }

    async handleVoiceResult(transcript, language) {
        if (!transcript.trim()) {
            this.showAlert('No speech detected. Please try again.', 'warning');
            return;
        }

        try {
            // Show loading state
            this.showLoading('Processing your voice input...');

            // Send to skill recording endpoint
            const response = await fetch('/skills/record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: transcript,
                    language: language || this.currentLanguage
                })
            });

            const result = await response.json();

            if (result.success) {
                this.handleSkillTranslation(result.translation);
                this.loadUserSkills(); // Refresh skills list
                this.showAlert('Skill recorded successfully!', 'success');
            } else {
                this.showAlert('Error recording skill: ' + result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Network error: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    handleSkillTranslation(translation) {
        // Display translation result
        const container = document.querySelector('#translation-result');
        if (container) {
            container.innerHTML = this.renderSkillTranslation(translation);
            container.classList.add('fade-in');
        }

        // Trigger compatibility matching
        this.updateCompatibilityScores();
    }

    renderSkillTranslation(translation) {
        return `
            <div class="skill-card">
                <div class="skill-translated">${translation.translated_skill}</div>
                <div class="skill-confidence">
                    <span>Confidence:</span>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${translation.confidence * 100}%"></div>
                    </div>
                    <span>${Math.round(translation.confidence * 100)}%</span>
                </div>
                <div class="text-muted mt-1">
                    <strong>Category:</strong> ${translation.category}
                </div>
                ${translation.explanation ? `
                    <div class="text-muted mt-1">
                        <strong>Explanation:</strong> ${translation.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    }

    async loadUserSkills(languageFilter = null, showAll = false) {
        if (!this.isLoggedIn) return;

        try {
            const language = languageFilter || this.currentLanguage;
            const params = new URLSearchParams({
                language: language,
                show_all: showAll.toString()
            });

            const response = await fetch(`/skills/list?${params.toString()}`);
            const result = await response.json();

            if (result.success) {
                this.renderSkillsList(result.skills, result.filtered_language);
                this.updateSkillsCount(result.total_skills);
            }
        } catch (error) {
            console.error('Error loading skills:', error);
        }
    }

    renderSkillsList(skills, filteredLanguage = null) {
        const container = document.querySelector('#skills-list');
        if (!container) return;

        // Update language filter display
        this.updateLanguageFilterDisplay(filteredLanguage);

        if (skills.length === 0) {
            const languageName = this.getLanguageName(filteredLanguage || this.currentLanguage);
            container.innerHTML = `
                <div class="text-center p-3">
                    <p class="text-muted">No skills recorded in ${languageName} yet. Use the voice recorder to add your skills!</p>
                    <div class="mt-2">
                        <button class="btn btn-sm btn-outline-secondary" onclick="app.loadUserSkills(null, true)">
                            Show All Languages
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        container.innerHTML = skills.map(skill => `
            <div class="skill-card" data-language="${skill.original_language}">
                <div class="skill-content">
                    <div class="skill-language-badge">${this.getLanguageName(skill.original_language)}</div>
                    <div class="skill-original">"${skill.original_text}"</div>
                    <div class="skill-translated">${skill.translated_skill}</div>
                    <div class="skill-confidence">
                        <span>Confidence:</span>
                        <div class="confidence-bar">
                            <div class="confidence-fill" style="width: ${skill.confidence_score * 100}%"></div>
                        </div>
                        <span>${Math.round(skill.confidence_score * 100)}%</span>
                    </div>
                    <div class="text-muted mt-1">
                        <strong>Category:</strong> ${skill.category}
                    </div>
                </div>
                <div class="skill-actions">
                    <button class="btn btn-sm btn-outline delete-skill-btn" data-skill-id="${skill.id}">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    getLanguageName(code) {
        const languages = {
            'en': 'English',
            'hi': 'हिंदी',
            'te': 'తెలుగు',
            'ta': 'தமிழ்'
        };
        return languages[code] || code;
    }

    updateLanguageFilterDisplay(filteredLanguage) {
        const filterIndicator = document.querySelector('#language-filter-indicator');
        if (filterIndicator) {
            filterIndicator.textContent = `Showing: ${this.getLanguageName(filteredLanguage)}`;
        }
    }

    updateSkillsCount(count) {
        const countElement = document.querySelector('#user-skills');
        if (countElement) {
            countElement.textContent = count;
        }
    }

    // Profile management methods
    setupProfileEventListeners() {
        // Edit profile button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'edit-profile-btn') {
                this.toggleProfileEditMode(true);
            } else if (e.target.id === 'cancel-profile-edit') {
                this.toggleProfileEditMode(false);
            } else if (e.target.id === 'save-profile-btn') {
                this.saveProfileChanges();
            } else if (e.target.id === 'quick-add-skill-btn') {
                this.addQuickSkill();
            } else if (e.target.classList.contains('skill-remove')) {
                this.removeSkillFromProfile(e.target.dataset.skillId);
            }
        });

        // Enter key on quick skill input
        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'quick-skill-input' && e.key === 'Enter') {
                this.addQuickSkill();
            }
        });
    }

    toggleProfileEditMode(editMode) {
        const profileSection = document.querySelector('.profile-section');
        const profileActions = document.querySelector('#profile-actions');
        const editBtn = document.querySelector('#edit-profile-btn');

        if (editMode) {
            profileSection.classList.add('profile-edit-mode');
            profileActions.classList.remove('d-none');
            editBtn.textContent = '⏹️ View Mode';
            editBtn.disabled = true;
        } else {
            profileSection.classList.remove('profile-edit-mode');
            profileActions.classList.add('d-none');
            editBtn.textContent = '✏️ Edit Profile';
            editBtn.disabled = false;
            this.loadUserProfile(); // Reload original data
        }
    }

    async loadUserProfile() {
        try {
            // Load user information from API
            const response = await fetch('/api/profile');
            const result = await response.json();

            if (result.success) {
                const userInfo = result.profile;

                document.getElementById('user-name-display').textContent = userInfo.full_name || 'Not provided';
                document.getElementById('user-email-display').textContent = userInfo.email || 'Loading...';
                document.getElementById('user-phone-display').textContent = userInfo.phone || 'Not provided';
                document.getElementById('user-state-display').textContent = this.getStateName(userInfo.state) || 'Not set';
                document.getElementById('internship-radius-display').textContent = this.getRadiusName(userInfo.preferred_internship_radius) || 'Within State';

                // Set edit field values
                document.getElementById('user-name-edit').value = userInfo.full_name || '';
                document.getElementById('user-phone-edit').value = userInfo.phone || '';
                document.getElementById('user-state-edit').value = userInfo.state || '';
                if (document.getElementById('user-district-edit')) {
                    document.getElementById('user-district-edit').value = userInfo.district || '';
                }
                if (document.getElementById('user-age-edit')) {
                    document.getElementById('user-age-edit').value = userInfo.age || '';
                }
                if (document.getElementById('user-education-edit')) {
                    document.getElementById('user-education-edit').value = userInfo.education_level || '';
                }
                if (document.getElementById('user-experience-edit')) {
                    document.getElementById('user-experience-edit').value = userInfo.experience_years || '';
                }
                document.getElementById('internship-radius-edit').value = userInfo.preferred_internship_radius || 'state';
            }

            // Load recent skills
            await this.loadRecentSkills();

        } catch (error) {
            console.error('Error loading user profile:', error);
            this.showAlert('Error loading profile data', 'error');
        }
    }

    async getCurrentUser() {
        // Mock user data - in real app, fetch from API
        return {
            name: 'Rural User',
            email: 'user@example.com',
            phone: '',
            state: '',
            radius: 'state'
        };
    }

    getStateName(stateCode) {
        const states = {
            'andhra-pradesh': 'Andhra Pradesh',
            'arunachal-pradesh': 'Arunachal Pradesh',
            'assam': 'Assam',
            'bihar': 'Bihar',
            'chhattisgarh': 'Chhattisgarh',
            'goa': 'Goa',
            'gujarat': 'Gujarat',
            'haryana': 'Haryana',
            'himachal-pradesh': 'Himachal Pradesh',
            'jharkhand': 'Jharkhand',
            'karnataka': 'Karnataka',
            'kerala': 'Kerala',
            'madhya-pradesh': 'Madhya Pradesh',
            'maharashtra': 'Maharashtra',
            'manipur': 'Manipur',
            'meghalaya': 'Meghalaya',
            'mizoram': 'Mizoram',
            'nagaland': 'Nagaland',
            'odisha': 'Odisha',
            'punjab': 'Punjab',
            'rajasthan': 'Rajasthan',
            'sikkim': 'Sikkim',
            'tamil-nadu': 'Tamil Nadu',
            'telangana': 'Telangana',
            'tripura': 'Tripura',
            'uttar-pradesh': 'Uttar Pradesh',
            'uttarakhand': 'Uttarakhand',
            'west-bengal': 'West Bengal',
            'andaman-and-nicobar-islands': 'Andaman and Nicobar Islands',
            'chandigarh': 'Chandigarh',
            'dadra-and-nagar-haveli-and-daman-and-diu': 'Dadra and Nagar Haveli and Daman and Diu',
            'delhi': 'Delhi',
            'lakshadweep': 'Lakshadweep',
            'puducherry': 'Puducherry'
        };
        return states[stateCode];
    }

    getRadiusName(radiusCode) {
        const radiusNames = {
            'city': 'Same City',
            'district': 'Same District',
            'state': 'Within State',
            'nearby': 'Nearby States',
            'anywhere': 'Anywhere in India'
        };
        return radiusNames[radiusCode];
    }

    async loadRecentSkills() {
        try {
            const response = await fetch('/skills/list?limit=5');
            const result = await response.json();

            if (result.success) {
                this.renderRecentSkills(result.skills);
            }
        } catch (error) {
            console.error('Error loading recent skills:', error);
        }
    }

    renderRecentSkills(skills) {
        const container = document.querySelector('#recent-skills-list');
        if (!container) return;

        if (skills.length === 0) {
            container.innerHTML = '<p class="text-muted">No skills added yet</p>';
            return;
        }

        container.innerHTML = skills.map(skill => `
            <div class="skill-item">
                <div class="skill-info">
                    <div class="skill-name">${skill.translated_skill}</div>
                    <small class="text-muted">${this.getLanguageName(skill.original_language)}</small>
                </div>
                <button class="skill-remove" data-skill-id="${skill.id}" type="button">✕</button>
            </div>
        `).join('');
    }

    async addQuickSkill() {
        const input = document.querySelector('#quick-skill-input');
        const skill = input.value.trim();

        if (!skill) {
            this.showMessage('Please enter a skill description', 'warning');
            return;
        }

        try {
            // Use the existing skill translator functionality
            if (window.skillTranslator) {
                await window.skillTranslator.translateSkills(skill, this.currentLanguage);
                input.value = '';
                await this.loadRecentSkills(); // Refresh the skills list
                this.showMessage('Skill added successfully!', 'success');
            } else {
                this.showMessage('Skill translator not available', 'error');
            }
        } catch (error) {
            console.error('Error adding skill:', error);
            this.showMessage('Error adding skill', 'error');
        }
    }

    async removeSkillFromProfile(skillId) {
        if (!confirm('Remove this skill from your profile?')) return;

        try {
            await this.deleteSkill(skillId);
            await this.loadRecentSkills(); // Refresh the skills list
        } catch (error) {
            console.error('Error removing skill:', error);
        }
    }

    async saveProfileChanges() {
        try {
            const profileData = {
                full_name: document.getElementById('user-name-edit').value,
                phone: document.getElementById('user-phone-edit').value,
                state: document.getElementById('user-state-edit').value,
                district: document.getElementById('user-district-edit')?.value,
                age: document.getElementById('user-age-edit')?.value,
                education_level: document.getElementById('user-education-edit')?.value,
                experience_years: document.getElementById('user-experience-edit')?.value,
                preferred_internship_radius: document.getElementById('internship-radius-edit').value
            };

            const response = await fetch('/api/profile', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(profileData)
            });

            const result = await response.json();

            if (result.success) {
                // Update display values
                document.getElementById('user-name-display').textContent = profileData.full_name || 'Not provided';
                document.getElementById('user-phone-display').textContent = profileData.phone || 'Not provided';
                document.getElementById('user-state-display').textContent = this.getStateName(profileData.state) || 'Not set';
                document.getElementById('internship-radius-display').textContent = this.getRadiusName(profileData.preferred_internship_radius) || 'Within State';

                this.toggleProfileEditMode(false);
                this.showAlert('Profile updated successfully! Refreshing matches...', 'success');

                // Refresh internship matches with new profile
                await this.updateCompatibilityScores();
            } else {
                this.showAlert('Error saving profile: ' + result.message, 'error');
            }

        } catch (error) {
            console.error('Error saving profile:', error);
            this.showAlert('Error saving profile', 'error');
        }
    }

    async deleteSkill(skillId) {
        if (!confirm('Are you sure you want to delete this skill?')) return;

        try {
            const response = await fetch(`/skills/delete/${skillId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.success) {
                this.loadUserSkills();
                this.updateCompatibilityScores();
                this.showAlert('Skill deleted successfully', 'success');
            } else {
                this.showAlert('Error deleting skill: ' + result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Network error: ' + error.message, 'error');
        }
    }

    async updateCompatibilityScores() {
        if (!this.isLoggedIn) return;

        try {
            const response = await fetch('/api/matches');
            const result = await response.json();

            if (result.success) {
                this.renderInternshipMatches(result.matches);
            }
        } catch (error) {
            console.error('Error updating compatibility scores:', error);
        }
    }

    renderInternshipMatches(matches) {
        const container = document.querySelector('#internship-matches');
        if (!container) return;

        if (matches.length === 0) {
            container.innerHTML = `
                <div class="text-center p-3">
                    <p class="text-muted">No internship matches found. Add more skills to get better matches!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = matches.map(match => `
            <div class="internship-card">
                <div class="internship-header">
                    <div>
                        <div class="internship-title">${match.title}</div>
                        <div class="internship-company">${match.company}</div>
                    </div>
                    <div class="compatibility-score" style="--score: ${match.compatibility_score}">
                        <span>${match.compatibility_score}%</span>
                    </div>
                </div>

                <div class="internship-details">
                    <div class="detail-item">
                        <span class="detail-icon">📍</span>
                        <span>${match.location}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">⏰</span>
                        <span>${match.duration_months} months</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-icon">💰</span>
                        <span>₹${match.stipend}/month</span>
                    </div>
                </div>

                <div class="mt-2">
                    <strong>Matched Skills:</strong>
                    <div class="mt-1">
                        ${match.matched_skills.map(skill => `
                            <span class="badge badge-secondary">${skill.translated_skill}</span>
                        `).join(' ')}
                    </div>
                </div>

                <div class="mt-3">
                    <button class="btn btn-primary apply-internship-btn" data-internship-id="${match.internship_id}">
                        📝 Apply Now
                    </button>
                    <button class="btn btn-secondary ml-2" onclick="this.closest('.internship-card').querySelector('.internship-description').classList.toggle('d-none')">
                        📄 View Details
                    </button>
                </div>

                <div class="internship-description d-none mt-2 p-2 bg-light rounded">
                    ${match.description || 'No description available.'}
                </div>
            </div>
        `).join('');
    }

    async applyToInternship(internshipId) {
        // Redirect to PM Internship Scheme portal
        this.showAlert('Redirecting to PM Internship Scheme portal...', 'info');
        
        // Open in new tab
        window.open('https://pminternship.mca.gov.in/login/', '_blank');
    }

    async sendWhatsAppRecommendations() {
        const phoneNumber = prompt('Enter your WhatsApp number (with country code):');
        if (!phoneNumber) return;

        try {
            // Get selected internships (for demo, use top 3 matches)
            const matches = document.querySelectorAll('.internship-card');
            const internshipIds = Array.from(matches).slice(0, 3).map(card => 
                card.querySelector('.apply-internship-btn').dataset.internshipId
            );

            const response = await fetch('/api/send-whatsapp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    phone_number: phoneNumber,
                    internship_ids: internshipIds
                })
            });

            const result = await response.json();

            if (result.success) {
                this.showAlert('Recommendations sent to your WhatsApp!', 'success');

                // Show preview in modal
                this.showModal('WhatsApp Message Preview', `
                    <pre style="white-space: pre-wrap; font-family: inherit;">${result.preview}</pre>
                `);
            } else {
                this.showAlert('Error sending WhatsApp message: ' + result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Network error: ' + error.message, 'error');
        }
    }

    async loadAnalytics() {
        try {
            const response = await fetch('/api/analytics');
            const result = await response.json();

            if (result.success) {
                this.updateAnalyticsDisplay(result);
            }
        } catch (error) {
            console.error('Error loading analytics:', error);
        }
    }

    updateAnalyticsDisplay(analytics) {
        // Update platform stats
        const stats = analytics.platform_stats;
        this.updateCounter('#total-users', stats.total_users);
        this.updateCounter('#total-skills', stats.total_skills);
        this.updateCounter('#total-matches', stats.total_matches);
        this.updateCounter('#avg-compatibility', stats.avg_compatibility + '%');

        // Update user stats if available
        if (analytics.user_stats && this.isLoggedIn) {
            this.updateCounter('#user-skills', analytics.user_stats.skills_count);
            this.updateCounter('#user-matches', analytics.user_stats.matches_count);
            this.updateCounter('#user-avg-score', analytics.user_stats.avg_compatibility + '%');
        }
    }

    updateCounter(selector, value) {
        const element = document.querySelector(selector);
        if (element) {
            this.animateCounter(element, value);
        }
    }

    animateCounter(element, targetValue) {
        const isPercentage = typeof targetValue === 'string' && targetValue.includes('%');
        const numericValue = isPercentage ? parseFloat(targetValue) : targetValue;

        let currentValue = 0;
        const increment = numericValue / 50; // 50 steps for smooth animation

        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= numericValue) {
                currentValue = numericValue;
                clearInterval(timer);
            }

            const displayValue = isPercentage 
                ? Math.round(currentValue) + '%' 
                : Math.round(currentValue);

            element.textContent = displayValue;
        }, 20);
    }

    async loadDashboardCharts() {
        if (!this.chartUtils) return;

        try {
            // Load skills distribution chart
            const skillsData = await this.fetchSkillsDistribution();
            this.chartUtils.createSkillsChart('#skills-chart', skillsData);

            // Load compatibility trends
            const compatibilityData = await this.fetchCompatibilityTrends();
            this.chartUtils.createCompatibilityChart('#compatibility-chart', compatibilityData);

            // Load geographic distribution
            const geoData = await this.fetchGeographicData();
            this.chartUtils.createGeographicChart('#geographic-chart', geoData);

        } catch (error) {
            console.error('Error loading dashboard charts:', error);
        }
    }

    async fetchSkillsDistribution() {
        // Mock data for demo - in real app, fetch from API
        return {
            labels: ['Agriculture', 'Handicrafts', 'Animal Husbandry', 'Sales', 'Construction'],
            data: [35, 25, 20, 15, 5]
        };
    }

    async fetchCompatibilityTrends() {
        // Mock data for demo
        return {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            data: [65, 68, 72, 75, 78, 82]
        };
    }

    async fetchGeographicData() {
        // Mock data for demo
        return {
            regions: [
                { name: 'Punjab', users: 145, matches: 89 },
                { name: 'Bihar', users: 123, matches: 67 },
                { name: 'UP', users: 198, matches: 134 },
                { name: 'Tamil Nadu', users: 87, matches: 56 },
                { name: 'Maharashtra', users: 165, matches: 112 }
            ]
        };
    }

    showAlert(message, type = 'info') {
        // Only show important alerts, not routine ones
        if (type === 'error' || message.includes('Error') || message.includes('Failed')) {
            const alertEl = document.createElement('div');
            alertEl.className = `alert alert-${type} fade-in`;
            alertEl.innerHTML = `
                <span>${message}</span>
                <button class="alert-close" onclick="this.parentElement.remove()">×</button>
            `;

            const container = document.querySelector('#alerts-container') || document.body;
            container.appendChild(alertEl);

            setTimeout(() => {
                if (alertEl.parentElement) {
                    alertEl.remove();
                }
            }, 5000);
        } else {
            // Just log routine messages
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }

    showLoading(message = 'Loading...') {
        const loadingEl = document.createElement('div');
        loadingEl.id = 'loading-overlay';
        loadingEl.className = 'modal-overlay';
        loadingEl.innerHTML = `
            <div class="modal text-center">
                <div class="spinner-lg"></div>
                <p class="mt-2">${message}</p>
            </div>
        `;

        document.body.appendChild(loadingEl);
    }

    hideLoading() {
        const loadingEl = document.querySelector('#loading-overlay');
        if (loadingEl) {
            loadingEl.remove();
        }
    }

    showModal(title, content) {
        const modalEl = document.createElement('div');
        modalEl.className = 'modal-overlay';
        modalEl.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3 class="modal-title">${title}</h3>
                    <button class="modal-close">×</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;

        document.body.appendChild(modalEl);
    }

    closeModal() {
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
            modal.remove();
        }
    }

    async handleLogin(formData) {
        try {
            this.showLoading('Logging in...');

            const response = await fetch('/auth/login', {
                method: 'POST',
                body: formData
            });

            if (response.redirected) {
                window.location.href = response.url;
            } else {
                const result = await response.text();
                // Handle login errors
                this.showAlert('Login failed. Please check your credentials.', 'error');
            }
        } catch (error) {
            this.showAlert('Network error: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async handleRegister(formData) {
        try {
            this.showLoading('Creating account...');

            const data = Object.fromEntries(formData);

            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                window.location.href = result.redirect;
            } else {
                this.showAlert('Registration failed: ' + result.message, 'error');
            }
        } catch (error) {
            this.showAlert('Network error: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.navigateAIApp = new NavigateAIApp();
});

// Service Worker registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/static/js/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}