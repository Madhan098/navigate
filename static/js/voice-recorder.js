// Voice Recording and Speech Recognition functionality
class VoiceRecorder {
    constructor(options = {}) {
        this.onResult = options.onResult || function() {};
        this.onError = options.onError || function() {};
        this.onStart = options.onStart || function() {};
        this.onStop = options.onStop || function() {};
        
        this.isRecording = false;
        this.recognition = null;
        this.currentLanguage = 'en-US';
        this.maxRecordingTime = 30000; // 30 seconds
        this.recordingTimer = null;
        
        this.languageMap = {
            'en': 'en-US',
            'hi': 'hi-IN',
            'te': 'te-IN',
            'ta': 'ta-IN'
        };
        
        this.init();
    }
    
    init() {
        // Check browser support
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.onError('Speech recognition not supported in this browser. Please use Chrome or Edge.');
            return;
        }
        
        // Initialize speech recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.setupRecognition();
        this.setupUI();
        
        console.log('Voice recorder initialized');
    }
    
    setupRecognition() {
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
        this.recognition.lang = this.currentLanguage;
        
        this.recognition.onstart = () => {
            console.log('Speech recognition started');
            this.isRecording = true;
            this.onStart();
            this.updateUI();
            
            // Set maximum recording time
            this.recordingTimer = setTimeout(() => {
                if (this.isRecording) {
                    this.stopRecording();
                }
            }, this.maxRecordingTime);
        };
        
        this.recognition.onresult = (event) => {
            let transcript = '';
            let isFinal = false;
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    transcript += event.results[i][0].transcript;
                    isFinal = true;
                } else {
                    transcript += event.results[i][0].transcript;
                }
            }
            
            // Update real-time transcript display
            this.updateTranscriptDisplay(transcript, isFinal);
            
            if (isFinal && transcript.trim()) {
                console.log('Final transcript:', transcript);
                this.onResult(transcript.trim(), this.getCurrentLanguageCode());
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            
            let errorMessage = 'Speech recognition error: ';
            switch (event.error) {
                case 'no-speech':
                    errorMessage += 'No speech detected. Please try again.';
                    break;
                case 'audio-capture':
                    errorMessage += 'Microphone not accessible. Please check permissions.';
                    break;
                case 'not-allowed':
                    errorMessage += 'Microphone access denied. Please enable microphone permissions.';
                    break;
                case 'network':
                    errorMessage += 'Network error. Please check your internet connection.';
                    break;
                default:
                    errorMessage += event.error;
            }
            
            this.onError(errorMessage);
            this.stopRecording();
        };
        
        this.recognition.onend = () => {
            console.log('Speech recognition ended');
            this.isRecording = false;
            this.onStop();
            this.updateUI();
            
            if (this.recordingTimer) {
                clearTimeout(this.recordingTimer);
                this.recordingTimer = null;
            }
        };
    }
    
    setupUI() {
        // Create voice button if it doesn't exist
        let voiceButton = document.querySelector('#voice-record-btn');
        if (!voiceButton) {
            const container = document.querySelector('#voice-recorder-container');
            if (container) {
                container.innerHTML = this.createVoiceRecorderHTML();
                voiceButton = document.querySelector('#voice-record-btn');
            }
        }
        
        if (voiceButton) {
            voiceButton.addEventListener('click', () => {
                if (this.isRecording) {
                    this.stopRecording();
                } else {
                    this.startRecording();
                }
            });
        }
        
        // Language selector
        const languageSelector = document.querySelector('#voice-language-select');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
    }
    
    createVoiceRecorderHTML() {
        return `
            <div class="voice-recorder-widget">
                <div class="voice-controls mb-3">
                    <select id="voice-language-select" class="form-input">
                        <option value="en">English</option>
                        <option value="hi">हिंदी (Hindi)</option>
                        <option value="te">తెలుగు (Telugu)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                    </select>
                </div>
                
                <div class="voice-button-container text-center mb-3">
                    <button id="voice-record-btn" class="btn-voice" title="Click to start recording">
                        🎤
                    </button>
                    <div class="voice-status mt-2">
                        <span id="voice-status-text">Click the microphone to start</span>
                    </div>
                </div>
                
                <div class="voice-transcript">
                    <div class="card">
                        <div class="card-header">
                            <h4>Live Transcript</h4>
                        </div>
                        <div id="live-transcript" class="card-body">
                            <p class="text-muted">Your spoken words will appear here...</p>
                        </div>
                    </div>
                </div>
                
                <div class="voice-tips mt-3">
                    <h5>💡 Tips for better recognition:</h5>
                    <ul class="text-muted">
                        <li>Speak clearly and at normal pace</li>
                        <li>Ensure quiet environment</li>
                        <li>Hold device 6-12 inches from mouth</li>
                        <li>Allow microphone permissions when prompted</li>
                    </ul>
                </div>
            </div>
        `;
    }
    
    setLanguage(languageCode) {
        this.currentLanguage = this.languageMap[languageCode] || 'en-US';
        if (this.recognition) {
            this.recognition.lang = this.currentLanguage;
        }
        
        console.log('Voice recognition language set to:', this.currentLanguage);
    }
    
    getCurrentLanguageCode() {
        // Return simplified language code for API
        const langCode = this.currentLanguage.split('-')[0];
        return langCode;
    }
    
    startRecording() {
        if (!this.recognition) {
            this.onError('Speech recognition not available');
            return;
        }
        
        if (this.isRecording) {
            return;
        }
        
        try {
            console.log('Starting voice recording...');
            this.clearTranscriptDisplay();
            this.recognition.start();
        } catch (error) {
            console.error('Error starting recognition:', error);
            this.onError('Failed to start recording: ' + error.message);
        }
    }
    
    stopRecording() {
        if (!this.isRecording) {
            return;
        }
        
        try {
            console.log('Stopping voice recording...');
            this.recognition.stop();
        } catch (error) {
            console.error('Error stopping recognition:', error);
        }
    }
    
    updateUI() {
        const voiceButton = document.querySelector('#voice-record-btn');
        const statusText = document.querySelector('#voice-status-text');
        
        if (voiceButton) {
            if (this.isRecording) {
                voiceButton.classList.add('recording');
                voiceButton.innerHTML = '🛑';
                voiceButton.title = 'Click to stop recording';
            } else {
                voiceButton.classList.remove('recording');
                voiceButton.innerHTML = '🎤';
                voiceButton.title = 'Click to start recording';
            }
        }
        
        if (statusText) {
            if (this.isRecording) {
                statusText.textContent = 'Listening... Speak now!';
                statusText.className = 'text-success pulse';
            } else {
                statusText.textContent = 'Click the microphone to start';
                statusText.className = 'text-muted';
            }
        }
        
        // Update language selector
        const languageSelect = document.querySelector('#voice-language-select');
        if (languageSelect) {
            languageSelect.disabled = this.isRecording;
        }
    }
    
    updateTranscriptDisplay(transcript, isFinal) {
        const transcriptDiv = document.querySelector('#live-transcript');
        if (!transcriptDiv) return;
        
        if (transcript.trim()) {
            transcriptDiv.innerHTML = `
                <div class="transcript-text ${isFinal ? 'final' : 'interim'}">
                    ${transcript}
                </div>
                ${isFinal ? '<div class="text-success mt-2">✓ Recording complete</div>' : ''}
            `;
        }
    }
    
    clearTranscriptDisplay() {
        const transcriptDiv = document.querySelector('#live-transcript');
        if (transcriptDiv) {
            transcriptDiv.innerHTML = '<p class="text-muted">Listening for speech...</p>';
        }
    }
    
    // Public methods for external control
    toggleRecording() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }
    
    isSupported() {
        return ('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window);
    }
    
    getAvailableLanguages() {
        return [
            { code: 'en', name: 'English', locale: 'en-US' },
            { code: 'hi', name: 'हिंदी (Hindi)', locale: 'hi-IN' },
            { code: 'te', name: 'తెలుగు (Telugu)', locale: 'te-IN' },
            { code: 'ta', name: 'தமிழ் (Tamil)', locale: 'ta-IN' }
        ];
    }
    
    destroy() {
        if (this.recognition) {
            this.recognition.stop();
            this.recognition = null;
        }
        
        if (this.recordingTimer) {
            clearTimeout(this.recordingTimer);
            this.recordingTimer = null;
        }
        
        this.isRecording = false;
    }
}

// Audio visualization for enhanced UX
class AudioVisualizer {
    constructor(containerId) {
        this.container = document.querySelector(containerId);
        this.canvas = null;
        this.ctx = null;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        if (!this.container) return;
        
        this.canvas = document.createElement('canvas');
        this.canvas.width = 200;
        this.canvas.height = 100;
        this.canvas.style.borderRadius = '8px';
        this.canvas.style.background = 'linear-gradient(135deg, #2D5016, #7CB342)';
        
        this.ctx = this.canvas.getContext('2d');
        this.container.appendChild(this.canvas);
    }
    
    async startVisualization() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.microphone = this.audioContext.createMediaStreamSource(stream);
            
            this.analyser.fftSize = 256;
            this.microphone.connect(this.analyser);
            
            this.animate();
        } catch (error) {
            console.error('Error accessing microphone for visualization:', error);
        }
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteFrequencyData(dataArray);
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const barWidth = (this.canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;
        
        for (let i = 0; i < bufferLength; i++) {
            barHeight = (dataArray[i] / 255) * this.canvas.height;
            
            const red = Math.floor((barHeight / this.canvas.height) * 255);
            const green = 255 - red;
            
            this.ctx.fillStyle = `rgb(${red}, ${green}, 100)`;
            this.ctx.fillRect(x, this.canvas.height - barHeight, barWidth, barHeight);
            
            x += barWidth + 1;
        }
    }
    
    stopVisualization() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

// Make classes available globally
window.VoiceRecorder = VoiceRecorder;
window.AudioVisualizer = AudioVisualizer;
