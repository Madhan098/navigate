// Chart utilities for NAVIGATE.AI dashboard using Chart.js
class ChartUtils {
    constructor() {
        this.charts = new Map();
        this.defaultColors = {
            primary: '#2D5016',
            secondary: '#7CB342',
            accent: '#FFB300',
            success: '#4CAF50',
            warning: '#FF9800',
            error: '#F44336',
            info: '#2196F3'
        };
        
        this.chartDefaults = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        };
        
        this.init();
    }
    
    init() {
        // Set Chart.js global defaults
        if (typeof Chart !== 'undefined') {
            Chart.defaults.font.family = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
            Chart.defaults.font.size = 12;
            Chart.defaults.color = '#2E2E2E';
        }
        
        console.log('Chart utilities initialized');
    }
    
    // Skills distribution pie chart
    createSkillsChart(containerId, data) {
        const ctx = document.querySelector(containerId);
        if (!ctx) {
            console.error('Chart container not found:', containerId);
            return null;
        }
        
        const colors = this.generateColorPalette(data.labels.length);
        
        const config = {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.data,
                    backgroundColor: colors,
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    hoverBorderWidth: 3
                }]
            },
            options: {
                ...this.chartDefaults,
                plugins: {
                    ...this.chartDefaults.plugins,
                    title: {
                        display: true,
                        text: 'Skills Distribution by Category',
                        font: { size: 16, weight: 'bold' },
                        padding: 20
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%',
                animation: {
                    animateRotate: true,
                    duration: 1500
                }
            }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set(containerId, chart);
        return chart;
    }
    
    // Compatibility trends line chart
    createCompatibilityChart(containerId, data) {
        const ctx = document.querySelector(containerId);
        if (!ctx) return null;
        
        const config = {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Average Compatibility Score',
                    data: data.data,
                    borderColor: this.defaultColors.secondary,
                    backgroundColor: this.hexToRgba(this.defaultColors.secondary, 0.1),
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.defaultColors.primary,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                ...this.chartDefaults,
                plugins: {
                    ...this.chartDefaults.plugins,
                    title: {
                        display: true,
                        text: 'Compatibility Score Trends',
                        font: { size: 16, weight: 'bold' },
                        padding: 20
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: (value) => value + '%'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                }
            }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set(containerId, chart);
        return chart;
    }
    
    // Geographic distribution bar chart
    createGeographicChart(containerId, data) {
        const ctx = document.querySelector(containerId);
        if (!ctx) return null;
        
        const regions = data.regions;
        const labels = regions.map(r => r.name);
        const userData = regions.map(r => r.users);
        const matchData = regions.map(r => r.matches);
        
        const config = {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Total Users',
                        data: userData,
                        backgroundColor: this.hexToRgba(this.defaultColors.primary, 0.8),
                        borderColor: this.defaultColors.primary,
                        borderWidth: 1
                    },
                    {
                        label: 'Successful Matches',
                        data: matchData,
                        backgroundColor: this.hexToRgba(this.defaultColors.secondary, 0.8),
                        borderColor: this.defaultColors.secondary,
                        borderWidth: 1
                    }
                ]
            },
            options: {
                ...this.chartDefaults,
                plugins: {
                    ...this.chartDefaults.plugins,
                    title: {
                        display: true,
                        text: 'Geographic Distribution',
                        font: { size: 16, weight: 'bold' },
                        padding: 20
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                animation: {
                    duration: 1500,
                    delay: (context) => context.dataIndex * 200
                }
            }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set(containerId, chart);
        return chart;
    }
    
    // Live metrics gauge chart
    createGaugeChart(containerId, value, max = 100, label = 'Score') {
        const ctx = document.querySelector(containerId);
        if (!ctx) return null;
        
        const percentage = (value / max) * 100;
        
        const config = {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [value, max - value],
                    backgroundColor: [
                        this.getGaugeColor(percentage),
                        'rgba(0, 0, 0, 0.1)'
                    ],
                    borderWidth: 0,
                    cutout: '75%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                animation: {
                    animateRotate: true,
                    duration: 2000
                }
            },
            plugins: [{
                id: 'gaugeText',
                beforeDraw: (chart) => {
                    const { ctx, chartArea } = chart;
                    const centerX = (chartArea.left + chartArea.right) / 2;
                    const centerY = (chartArea.top + chartArea.bottom) / 2;
                    
                    ctx.save();
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    
                    // Value
                    ctx.font = 'bold 24px Segoe UI';
                    ctx.fillStyle = this.defaultColors.primary;
                    ctx.fillText(value, centerX, centerY - 10);
                    
                    // Label
                    ctx.font = '12px Segoe UI';
                    ctx.fillStyle = '#666';
                    ctx.fillText(label, centerX, centerY + 15);
                    
                    ctx.restore();
                }
            }]
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set(containerId, chart);
        return chart;
    }
    
    // Real-time updates for live dashboard
    updateChartData(containerId, newData) {
        const chart = this.charts.get(containerId);
        if (!chart) return;
        
        if (chart.config.type === 'line') {
            // Add new data point and remove old one if too many points
            chart.data.datasets[0].data.push(newData.value);
            chart.data.labels.push(newData.label);
            
            if (chart.data.labels.length > 10) {
                chart.data.datasets[0].data.shift();
                chart.data.labels.shift();
            }
        } else {
            // Update existing data
            chart.data.datasets[0].data = newData.data;
            if (newData.labels) {
                chart.data.labels = newData.labels;
            }
        }
        
        chart.update('animate');
    }
    
    // Animated counter widget
    createAnimatedCounter(containerId, targetValue, duration = 2000, suffix = '') {
        const element = document.querySelector(containerId);
        if (!element) return;
        
        const startValue = 0;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOut);
            
            element.textContent = currentValue.toLocaleString() + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    // Skill radar chart for user profile
    createSkillRadarChart(containerId, skillData) {
        const ctx = document.querySelector(containerId);
        if (!ctx) return null;
        
        const config = {
            type: 'radar',
            data: {
                labels: skillData.labels,
                datasets: [{
                    label: 'Skill Levels',
                    data: skillData.values,
                    borderColor: this.defaultColors.secondary,
                    backgroundColor: this.hexToRgba(this.defaultColors.secondary, 0.2),
                    borderWidth: 2,
                    pointBackgroundColor: this.defaultColors.primary,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Skill Profile',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: { display: false }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            stepSize: 20,
                            callback: (value) => value + '%'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        angleLines: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    }
                },
                animation: {
                    duration: 1500
                }
            }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set(containerId, chart);
        return chart;
    }
    
    // Utility functions
    generateColorPalette(count) {
        const colors = [
            this.defaultColors.primary,
            this.defaultColors.secondary,
            this.defaultColors.accent,
            this.defaultColors.success,
            this.defaultColors.warning,
            this.defaultColors.info
        ];
        
        while (colors.length < count) {
            colors.push(this.generateRandomColor());
        }
        
        return colors.slice(0, count);
    }
    
    generateRandomColor() {
        const hue = Math.floor(Math.random() * 360);
        return `hsl(${hue}, 70%, 50%)`;
    }
    
    hexToRgba(hex, alpha = 1) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    
    getGaugeColor(percentage) {
        if (percentage >= 80) return this.defaultColors.success;
        if (percentage >= 60) return this.defaultColors.warning;
        return this.defaultColors.error;
    }
    
    destroyChart(containerId) {
        const chart = this.charts.get(containerId);
        if (chart) {
            chart.destroy();
            this.charts.delete(containerId);
        }
    }
    
    destroyAllCharts() {
        this.charts.forEach((chart, id) => {
            chart.destroy();
        });
        this.charts.clear();
    }
    
    exportChart(containerId, filename = 'chart.png') {
        const chart = this.charts.get(containerId);
        if (!chart) return;
        
        const link = document.createElement('a');
        link.download = filename;
        link.href = chart.toBase64Image();
        link.click();
    }
    
    // Real-time data simulation for demo
    startLiveUpdates(containerId, interval = 5000) {
        const updateInterval = setInterval(() => {
            const chart = this.charts.get(containerId);
            if (!chart) {
                clearInterval(updateInterval);
                return;
            }
            
            if (chart.config.type === 'line') {
                const newValue = Math.floor(Math.random() * 20) + 70; // 70-90 range
                const newLabel = new Date().toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                });
                
                this.updateChartData(containerId, {
                    value: newValue,
                    label: newLabel
                });
            }
        }, interval);
        
        return updateInterval;
    }
}

// Dashboard widget creation helper
class DashboardWidgets {
    constructor(chartUtils) {
        this.chartUtils = chartUtils;
    }
    
    createMetricsCard(title, value, trend, icon) {
        return `
            <div class="metrics-card card">
                <div class="metrics-header">
                    <span class="metrics-icon">${icon}</span>
                    <span class="metrics-title">${title}</span>
                </div>
                <div class="metrics-value">${value}</div>
                <div class="metrics-trend ${trend >= 0 ? 'positive' : 'negative'}">
                    ${trend >= 0 ? '↗' : '↘'} ${Math.abs(trend)}%
                </div>
            </div>
        `;
    }
    
    createProgressCard(title, current, total, color = 'primary') {
        const percentage = (current / total) * 100;
        
        return `
            <div class="progress-card card">
                <h4>${title}</h4>
                <div class="progress-stats">
                    <span>${current} / ${total}</span>
                    <span>${percentage.toFixed(1)}%</span>
                </div>
                <div class="progress">
                    <div class="progress-bar bg-${color}" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }
    
    createActivityFeed(activities) {
        const feedHTML = activities.map(activity => `
            <div class="activity-item">
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            </div>
        `).join('');
        
        return `
            <div class="activity-feed card">
                <h4>Recent Activity</h4>
                <div class="activity-list">
                    ${feedHTML}
                </div>
            </div>
        `;
    }
}

// Make classes available globally
window.ChartUtils = ChartUtils;
window.DashboardWidgets = DashboardWidgets;
