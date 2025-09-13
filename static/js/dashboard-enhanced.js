// 🎯 ENHANCED DASHBOARD WITH ALL NEW FEATURES

class EnhancedDashboard {
    constructor() {
        this.metricsUpdateInterval = null;
        this.activityFeedInterval = null;
        this.currentUser = null;
        this.celebrationActive = false;
        this.init();
    }

    init() {
        console.log('🚀 Initializing Enhanced Dashboard...');
        this.loadLiveMetrics();
        this.setupSuccessProbabilityPredictor();
        this.setupVoiceAnalysis();
        this.setupInteractiveSkillVisualization();
        this.setupRealTimeUpdates();
        this.setupAnimations();
    }

    // 📊 REAL-TIME ANALYTICS DASHBOARD
    async loadLiveMetrics() {
        try {
            const response = await fetch('/api/dashboard/live-metrics');
            const data = await response.json();

            if (data.success) {
                this.updateMetricsDisplay(data.metrics);
                this.updateActivityFeed(data.metrics.live_activity);
                this.createSkillTranslationChart(data.metrics.top_skill_translations);
                this.createSuccessRateChart(data.metrics.success_rate_by_sector);

                if (data.metrics.user_metrics) {
                    this.updateUserProgress(data.metrics.user_metrics);
                }
            }
        } catch (error) {
            console.error('Error loading metrics:', error);
        }
    }

    updateMetricsDisplay(metrics) {
        // Update key metrics with animated counters
        this.animateCounter('translations-today', metrics.total_translations_today);
        this.animateCounter('success-stories', metrics.success_stories_this_week);
        this.animateCounter('students-helped', metrics.rural_students_helped);
        this.animateCounter('active-users', metrics.active_users_now);

        // Update confidence boost with sparkle effect
        const confidenceElement = document.getElementById('confidence-boost');
        if (confidenceElement) {
            confidenceElement.textContent = metrics.average_confidence_boost;
            this.addSparkleEffect(confidenceElement);
        }
    }

    updateActivityFeed(activities) {
        const feedContainer = document.getElementById('live-activity-feed');
        if (!feedContainer) return;

        feedContainer.innerHTML = '';

        activities.forEach((activity, index) => {
            const activityElement = this.createActivityItem(activity);
            activityElement.style.animationDelay = `${index * 0.1}s`;
            feedContainer.appendChild(activityElement);
        });
    }

    createActivityItem(activity) {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-content">
                <div class="activity-text">
                    <strong>${activity.user}</strong> - ${activity.action}
                </div>
                <div class="activity-location">${activity.location} • ${activity.time}</div>
            </div>
        `;
        return item;
    }

    // 🎯 SUCCESS PROBABILITY PREDICTOR
    setupSuccessProbabilityPredictor() {
        const predictorButton = document.getElementById('predict-success');
        if (predictorButton) {
            predictorButton.addEventListener('click', () => this.showSuccessProbabilityModal());
        }
    }

    async calculateSuccessProbability(internshipData, userSkills, userLocation = '') {
        try {
            const response = await fetch('/api/success-probability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    skills: userSkills,
                    internship: internshipData,
                    location: userLocation,
                    education: 'intermediate' // Can be made dynamic
                })
            });

            const data = await response.json();
            if (data.success) {
                this.displaySuccessProbability(data);
            }
            return data;
        } catch (error) {
            console.error('Error calculating success probability:', error);
        }
    }

    displaySuccessProbability(data) {
        const modal = this.createSuccessProbabilityModal(data);
        document.body.appendChild(modal);

        // Animate the probability meter
        setTimeout(() => {
            this.animateProbabilityMeter(data.success_probability);
        }, 500);

        // Add celebration if probability is high
        if (data.success_probability > 75) {
            setTimeout(() => this.triggerCelebration(), 1000);
        }
    }

    createSuccessProbabilityModal(data) {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class=\"modal-dialog modal-lg\">
                <div class=\"modal-content glass-card\">
                    <div class=\"modal-header\">
                        <h5 class=\"modal-title\">🎯 Success Probability Analysis</h5>
                        <button type=\"button\" class=\"btn-close\" data-bs-dismiss=\"modal\"></button>
                    </div>
                    <div class=\"modal-body text-center\">
                        <div class=\"probability-meter mx-auto mb-4\">
                            <div class=\"probability-value\">${data.success_probability}%</div>
                        </div>

                        <div class=\"confidence-message mb-4\">
                            <p class=\"lead\">${data.confidence_message}</p>
                        </div>

                        <div class=\"breakdown-charts\">
                            <h6>Score Breakdown:</h6>
                            <div class=\"row\">
                                <div class=\"col-md-6 mb-3\">
                                    <div class=\"breakdown-item\">
                                        <div class=\"breakdown-label\">Skill Match</div>
                                        <div class=\"progress\">
                                            <div class=\"progress-bar bg-success\" style=\"width: ${data.breakdown.skill_match}%\">
                                                ${data.breakdown.skill_match}%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class=\"col-md-6 mb-3\">
                                    <div class=\"breakdown-item\">
                                        <div class=\"breakdown-label\">Location Advantage</div>
                                        <div class=\"progress\">
                                            <div class=\"progress-bar bg-info\" style=\"width: ${data.breakdown.location_advantage}%\">
                                                ${data.breakdown.location_advantage}%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class=\"col-md-6 mb-3\">
                                    <div class=\"breakdown-item\">
                                        <div class=\"breakdown-label\">Education Fit</div>
                                        <div class=\"progress\">
                                            <div class=\"progress-bar bg-warning\" style=\"width: ${data.breakdown.education_fit}%\">
                                                ${data.breakdown.education_fit}%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class=\"col-md-6 mb-3\">
                                    <div class=\"breakdown-item\">
                                        <div class=\"breakdown-label\">Experience Bonus</div>
                                        <div class=\"progress\">
                                            <div class=\"progress-bar bg-purple\" style=\"width: ${data.breakdown.experience_bonus}%\">
                                                ${data.breakdown.experience_bonus}%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class=\"recommendations mt-4\">
                            <h6>💡 Improvement Recommendations:</h6>
                            <ul class=\"list-group list-group-flush\">
                                ${data.recommendations.map(rec => `<li class=\"list-group-item\">${rec}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                    <div class=\"modal-footer\">
                        <button type=\"button\" class=\"btn btn-secondary\" data-bs-dismiss=\"modal\">Close</button>
                        <button type=\"button\" class=\"btn btn-primary\" onclick=\"this.shareResults()\">
                            📤 Share Results
                        </button>
                    </div>
                </div>
            </div>
        `;
        return modal;
    }

    // 🎤 VOICE CONFIDENCE ANALYSIS
    setupVoiceAnalysis() {
        const voiceButton = document.getElementById('analyze-voice');
        if (voiceButton) {
            voiceButton.addEventListener('click', () => this.startVoiceAnalysis());
        }
    }

    async startVoiceAnalysis() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('Speech recognition not supported in this browser');
            return;
        }

        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'hi-IN'; // Default to Hindi

        const modal = this.createVoiceAnalysisModal();
        document.body.appendChild(modal);

        recognition.onstart = () => {
            this.showVoiceWaveAnimation();
            document.getElementById('voice-status').textContent = '🎤 Recording... बोलना शुरू करें!';
        };

        recognition.onresult = async (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('voice-transcript').textContent = transcript;

            await this.analyzeVoiceConfidence(transcript);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            document.getElementById('voice-status').textContent = '❌ Error occurred. Please try again.';
        };

        recognition.start();
    }

    async analyzeVoiceConfidence(transcript) {
        try {
            const response = await fetch('/api/voice-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transcript: transcript,
                    language: 'hi'
                })
            });

            const data = await response.json();
            if (data.success) {
                this.displayVoiceAnalysisResults(data.analysis);
            }
        } catch (error) {
            console.error('Error analyzing voice:', error);
        }
    }

    displayVoiceAnalysisResults(analysis) {
        const resultsContainer = document.getElementById('voice-results');
        resultsContainer.innerHTML = `
            <div class=\"voice-analysis-results\">
                <div class=\"confidence-scores\">
                    <div class=\"score-item\">
                        <div class=\"score-label\">Overall Confidence</div>
                        <div class=\"score-value\">${analysis.overall_confidence}%</div>
                    </div>
                    <div class=\"score-item\">
                        <div class=\"score-label\">Enthusiasm</div>
                        <div class=\"score-value\">${analysis.speech_patterns.enthusiasm_score}%</div>
                    </div>
                    <div class=\"score-item\">
                        <div class=\"score-label\">Clarity</div>
                        <div class=\"score-value\">${analysis.speech_patterns.clarity_index}%</div>
                    </div>
                </div>

                <div class=\"personality-insights mt-4\">
                    <h6>🔍 Personality Insights:</h6>
                    <ul>
                        ${analysis.personality_insights.map(insight => `<li>${insight}</li>`).join('')}
                    </ul>
                </div>

                <div class=\"improvement-tips mt-4\">
                    <h6>💪 Improvement Tips:</h6>
                    <ul>
                        ${analysis.improvement_tips.map(tip => `<li>${tip}</li>`).join('')}
                    </ul>
                </div>

                <div class=\"voice-signature mt-4\">
                    <h6>🎭 Your Voice Signature:</h6>
                    <div class=\"signature-card\">
                        <strong>${analysis.voice_signature.type}</strong>
                        <div class=\"signature-details\">
                            <small>Growth: ${analysis.confidence_growth}</small>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.hideVoiceWaveAnimation();
    }

    // 🎨 INTERACTIVE SKILL VISUALIZATION
    setupInteractiveSkillVisualization() {
        this.loadUserSkills();
        // Skill transformation demo removed for professional design
    }

    async loadUserSkills() {
        // This would load from your existing skills API
        const skillsContainer = document.getElementById('skill-bubbles-container');
        if (!skillsContainer) return;

        // Sample skills for demonstration
        const skills = [
            { original: 'खेती', translated: 'Agricultural Operations Management', confidence: 92 },
            { original: 'दूध निकालना', translated: 'Quality Control Specialist', confidence: 88 },
            { original: 'हस्तशिल्प', translated: 'Creative Design & Craftsmanship', confidence: 85 }
        ];

        skills.forEach(skill => {
            const bubble = this.createSkillBubble(skill);
            skillsContainer.appendChild(bubble);
        });
    }

    createSkillBubble(skill) {
        const bubble = document.createElement('div');
        bubble.className = 'skill-bubble interactive-element';
        bubble.innerHTML = `
            <div class=\"skill-original\">${skill.original}</div>
            <div class=\"skill-arrow\">→</div>
            <div class=\"skill-translated\">${skill.translated}</div>
            <div class=\"confidence-badge\">${skill.confidence}%</div>
        `;

        bubble.addEventListener('click', () => {
            this.showSkillTransformationAnimation(skill);
        });

        return bubble;
    }

    showSkillTransformationAnimation(skill) {
        // Create transformation animation
        const modal = document.createElement('div');
        modal.className = 'transformation-modal';
        modal.innerHTML = `
            <div class=\"transformation-content\">
                <div class=\"original-skill\">${skill.original}</div>
                <div class=\"transformation-arrow\">✨ → ✨</div>
                <div class=\"translated-skill\">${skill.translated}</div>
                <div class=\"confidence-meter\">
                    <div class=\"confidence-label\">Confidence Score</div>
                    <div class=\"confidence-bar\">
                        <div class=\"confidence-fill\" style=\"width: ${skill.confidence}%\"></div>
                    </div>
                    <div class=\"confidence-value\">${skill.confidence}%</div>
                </div>
                <button class=\"close-btn\" onclick=\"this.parentElement.parentElement.remove()\">×</button>
            </div>
        `;

        document.body.appendChild(modal);
        setTimeout(() => modal.remove(), 5000);
    }

    // 🎉 UTILITY FUNCTIONS
    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;

        let currentValue = 0;
        const increment = Math.ceil(targetValue / 50);
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= targetValue) {
                currentValue = targetValue;
                clearInterval(timer);
                this.addSparkleEffect(element);
            }
            element.textContent = currentValue.toLocaleString();
        }, 50);
    }

    addSparkleEffect(element) {
        element.classList.add('sparkle-effect');
        setTimeout(() => element.classList.remove('sparkle-effect'), 2000);
    }

    showVoiceWaveAnimation() {
        const container = document.getElementById('voice-wave-container');
        if (container) {
            container.innerHTML = `
                <div class=\"voice-wave\">
                    <div class=\"wave-bar\"></div>
                    <div class=\"wave-bar\"></div>
                    <div class=\"wave-bar\"></div>
                    <div class=\"wave-bar\"></div>
                    <div class=\"wave-bar\"></div>
                </div>
            `;
        }
    }

    hideVoiceWaveAnimation() {
        const container = document.getElementById('voice-wave-container');
        if (container) {
            container.innerHTML = '';
        }
    }

    triggerCelebration() {
        if (this.celebrationActive) return;

        this.celebrationActive = true;
        const celebration = document.createElement('div');
        celebration.className = 'celebration';

        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.animationDelay = Math.random() * 3 + 's';
            celebration.appendChild(confetti);
        }

        document.body.appendChild(celebration);

        setTimeout(() => {
            celebration.remove();
            this.celebrationActive = false;
        }, 3000);
    }

    setupRealTimeUpdates() {
        // Update metrics every 30 seconds
        this.metricsUpdateInterval = setInterval(() => {
            this.loadLiveMetrics();
        }, 30000);

        // Update activity feed every 10 seconds
        this.activityFeedInterval = setInterval(() => {
            this.simulateNewActivity();
        }, 10000);
    }

    simulateNewActivity() {
        const activities = [
            { action: 'Skill translated', user: 'Raj P.', location: 'Maharashtra', time: 'Just now', icon: '🌾' },
            { action: 'Match found', user: 'Sita M.', location: 'Tamil Nadu', time: '1 min ago', icon: '🎯' },
            { action: 'Success story', user: 'Arjun K.', location: 'Kerala', time: '2 min ago', icon: '🎉' }
        ];

        const randomActivity = activities[Math.floor(Math.random() * activities.length)];
        const feedContainer = document.getElementById('live-activity-feed');

        if (feedContainer && feedContainer.children.length > 0) {
            const newActivity = this.createActivityItem(randomActivity);
            feedContainer.insertBefore(newActivity, feedContainer.firstChild);

            // Remove old activities to keep feed fresh
            if (feedContainer.children.length > 8) {
                feedContainer.removeChild(feedContainer.lastChild);
            }
        }
    }

    setupAnimations() {
        // Add entrance animations to dashboard elements
        const elements = document.querySelectorAll('.metrics-card, .card, .skill-bubble');
        elements.forEach((element, index) => {
            element.style.animationDelay = `${index * 0.1}s`;
            element.classList.add('slide-in-up');
        });
    }

    // Cleanup when page unloads
    cleanup() {
        if (this.metricsUpdateInterval) clearInterval(this.metricsUpdateInterval);
        if (this.activityFeedInterval) clearInterval(this.activityFeedInterval);
    }
}

// Initialize Enhanced Dashboard
document.addEventListener('DOMContentLoaded', () => {
    window.enhancedDashboard = new EnhancedDashboard();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.enhancedDashboard) {
        window.enhancedDashboard.cleanup();
    }
});