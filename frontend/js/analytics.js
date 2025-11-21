// Analytics and charts
let charts = {};

document.addEventListener('DOMContentLoaded', async function() {
    checkAuth();
    await loadAnalytics();
    setupPeriodButtons();
});

function setupPeriodButtons() {
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const days = parseInt(this.dataset.period);
            await loadAnalytics(days);
        });
    });
}

async function loadAnalytics(days = 30) {
    try {
        const response = await ApiClient.get(`/analytics/trends?days=${days}`);
        const trends = response.trends;
        
        updateCharts(trends);
        
    } catch (error) {
        console.error('Failed to load analytics:', error);
        showToast('Failed to load analytics', 'error');
    }
}

function updateCharts(trends) {
    // Steps Chart
    updateChart('stepsChart', {
        type: 'line',
        title: 'Daily Steps',
        labels: trends.dates,
        data: trends.steps,
        color: '#667eea'
    });
    
    // Heart Rate Chart
    updateChart('heartRateChart', {
        type: 'line',
        title: 'Heart Rate',
        labels: trends.dates,
        data: trends.heart_rate,
        color: '#ef4444'
    });
    
    // Calories Chart
    updateChart('caloriesChart', {
        type: 'bar',
        title: 'Calories Burned',
        labels: trends.dates,
        data: trends.calories,
        color: '#f59e0b'
    });
    
    // Distance Chart
    updateChart('distanceChart', {
        type: 'line',
        title: 'Distance',
        labels: trends.dates,
        data: trends.distance,
        color: '#10b981'
    });
}

function updateChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    // Destroy existing chart
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }
    
    const ctx = canvas.getContext('2d');
    
    charts[canvasId] = new Chart(ctx, {
        type: config.type,
        data: {
            labels: config.labels,
            datasets: [{
                label: config.title,
                data: config.data,
                borderColor: config.color,
                backgroundColor: config.type === 'bar' ? config.color : `${config.color}15`,
                borderWidth: 2,
                fill: config.type !== 'bar',
                tension: 0.4,
                pointRadius: 3,
                pointBackgroundColor: config.color,
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}
