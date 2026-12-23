// Charts and data visualization for Operations Management Website

document.addEventListener("DOMContentLoaded", function() {
    // Initialize charts based on the current page
    initCharts();
});

function initCharts() {
    // Operations Strategy - Performance Objectives Radar Chart
    const performanceObjectivesChart = document.getElementById('performance-objectives-chart');
    if (performanceObjectivesChart) {
        new Chart(performanceObjectivesChart, {
            type: 'radar',
            data: {
                labels: ['Cost', 'Quality', 'Speed', 'Dependability', 'Flexibility'],
                datasets: [
                    {
                        label: 'Company A',
                        data: [4, 5, 3, 4, 2],
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        borderColor: 'rgb(54, 162, 235)',
                        pointBackgroundColor: 'rgb(54, 162, 235)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgb(54, 162, 235)'
                    },
                    {
                        label: 'Company B',
                        data: [3, 2, 5, 3, 4],
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        borderColor: 'rgb(255, 99, 132)',
                        pointBackgroundColor: 'rgb(255, 99, 132)',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: 'rgb(255, 99, 132)'
                    }
                ]
            },
            options: {
                elements: {
                    line: {
                        borderWidth: 3
                    }
                },
                scales: {
                    r: {
                        angleLines: {
                            display: true
                        },
                        suggestedMin: 0,
                        suggestedMax: 5
                    }
                }
            }
        });
    }
    
    // Game Theory - Prisoner's Dilemma Payoff Matrix
    const prisonersDilemmaChart = document.getElementById('prisoners-dilemma-chart');
    if (prisonersDilemmaChart) {
        const ctx = prisonersDilemmaChart.getContext('2d');
        
        // Clear the canvas
        ctx.clearRect(0, 0, prisonersDilemmaChart.width, prisonersDilemmaChart.height);
        
        // Set canvas dimensions and styling
        const cellSize = 100;
        const padding = 10;
        const fontSize = 12;
        const headerHeight = 40;
        
        // Draw the grid
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 2;
        
        // Draw the headers
        ctx.fillStyle = '#6c757d';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Header for Prisoner B
        ctx.fillText('Prisoner B', 2 * cellSize + padding, padding + 15);
        
        // Headers for Prisoner B's choices
        ctx.fillText('Cooperate', cellSize + padding + cellSize / 2, padding + headerHeight / 2);
        ctx.fillText('Defect', 2 * cellSize + padding + cellSize / 2, padding + headerHeight / 2);
        
        // Header for Prisoner A
        ctx.save();
        ctx.translate(padding + 15, 2 * cellSize + padding);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Prisoner A', 0, 0);
        ctx.restore();
        
        // Headers for Prisoner A's choices
        ctx.fillText('Cooperate', padding + headerHeight / 2, cellSize + padding + cellSize / 2);
        ctx.fillText('Defect', padding + headerHeight / 2, 2 * cellSize + padding + cellSize / 2);
        
        // Draw the grid lines
        ctx.beginPath();
        for (let i = 0; i <= 2; i++) {
            // Horizontal lines
            ctx.moveTo(padding + headerHeight, padding + headerHeight + i * cellSize);
            ctx.lineTo(padding + headerHeight + 2 * cellSize, padding + headerHeight + i * cellSize);
            
            // Vertical lines
            ctx.moveTo(padding + headerHeight + i * cellSize, padding + headerHeight);
            ctx.lineTo(padding + headerHeight + i * cellSize, padding + headerHeight + 2 * cellSize);
        }
        ctx.stroke();
        
        // Fill cells with payoff values
        ctx.font = 'normal 12px Arial';
        
        // Payoff for (Cooperate, Cooperate)
        ctx.fillStyle = '#28a745';
        ctx.fillText('A: -1 year', padding + headerHeight + cellSize / 2, padding + headerHeight + cellSize / 2 - 10);
        ctx.fillText('B: -1 year', padding + headerHeight + cellSize / 2, padding + headerHeight + cellSize / 2 + 10);
        
        // Payoff for (Cooperate, Defect)
        ctx.fillStyle = '#dc3545';
        ctx.fillText('A: -3 years', padding + headerHeight + cellSize + cellSize / 2, padding + headerHeight + cellSize / 2 - 10);
        ctx.fillStyle = '#28a745';
        ctx.fillText('B: 0 years', padding + headerHeight + cellSize + cellSize / 2, padding + headerHeight + cellSize / 2 + 10);
        
        // Payoff for (Defect, Cooperate)
        ctx.fillStyle = '#28a745';
        ctx.fillText('A: 0 years', padding + headerHeight + cellSize / 2, padding + headerHeight + cellSize + cellSize / 2 - 10);
        ctx.fillStyle = '#dc3545';
        ctx.fillText('B: -3 years', padding + headerHeight + cellSize / 2, padding + headerHeight + cellSize + cellSize / 2 + 10);
        
        // Payoff for (Defect, Defect)
        ctx.fillStyle = '#ffc107';
        ctx.fillText('A: -2 years', padding + headerHeight + cellSize + cellSize / 2, padding + headerHeight + cellSize + cellSize / 2 - 10);
        ctx.fillText('B: -2 years', padding + headerHeight + cellSize + cellSize / 2, padding + headerHeight + cellSize + cellSize / 2 + 10);
        
        // Highlight Nash Equilibrium
        ctx.fillStyle = 'rgba(255, 193, 7, 0.2)';
        ctx.fillRect(padding + headerHeight + cellSize, padding + headerHeight + cellSize, cellSize, cellSize);
    }
    
    // Demand Forecasting - Time Series Decomposition
    const timeSeriesChart = document.getElementById('time-series-chart');
    if (timeSeriesChart) {
        // Generate sample time series data
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const originalData = [142, 156, 165, 178, 184, 196, 210, 221, 185, 162, 148, 137];
        const trendData = [150, 155, 160, 165, 170, 175, 180, 185, 190, 195, 200, 205];
        const seasonalData = [0, 5, 10, 15, 20, 25, 30, 25, 0, -25, -50, -55];
        
        new Chart(timeSeriesChart, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Original Data',
                        data: originalData,
                        borderColor: 'rgb(75, 192, 192)',
                        backgroundColor: 'rgba(75, 192, 192, 0.1)',
                        tension: 0.1,
                        fill: true
                    },
                    {
                        label: 'Trend Component',
                        data: trendData,
                        borderColor: 'rgb(255, 99, 132)',
                        borderWidth: 2,
                        pointRadius: 0,
                        fill: false
                    },
                    {
                        label: 'Seasonal Component',
                        data: seasonalData,
                        borderColor: 'rgb(54, 162, 235)',
                        borderWidth: 2,
                        pointRadius: 0,
                        fill: false,
                        borderDash: [5, 5]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Time Series Decomposition Example'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Month'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Value'
                        }
                    }
                }
            }
        });
    }
    
    // Service Operations - Queue Length vs Utilization
    const queueChart = document.getElementById('queue-chart');
    if (queueChart) {
        // Generate data for queue length vs utilization factor
        const utilization = [];
        const queueLength = [];
        
        for (let rho = 0.1; rho < 1; rho += 0.05) {
            utilization.push(rho);
            queueLength.push(rho * rho / (1 - rho)); // Lq formula for M/M/1
        }
        
        new Chart(queueChart, {
            type: 'line',
            data: {
                labels: utilization.map(u => (u * 100).toFixed(0) + '%'),
                datasets: [{
                    label: 'Average Queue Length (Lq)',
                    data: queueLength,
                    borderColor: 'rgb(75, 192, 192)',
                    backgroundColor: 'rgba(75, 192, 192, 0.1)',
                    tension: 0.1,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Queue Length vs Utilization Factor (M/M/1 Queue)'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Utilization: ${context.label}, Queue Length: ${context.raw.toFixed(2)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Utilization Factor (ρ)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Average Queue Length (Lq)'
                        },
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Process Design - Volume-Variety Chart
    const volumeVarietyChart = document.getElementById('volume-variety-chart');
    if (volumeVarietyChart) {
        new Chart(volumeVarietyChart, {
            type: 'scatter',
            data: {
                datasets: [
                    {
                        label: 'Project',
                        data: [{ x: 10, y: 90 }],
                        backgroundColor: 'rgb(255, 99, 132)',
                        pointRadius: 15,
                        pointHoverRadius: 20
                    },
                    {
                        label: 'Jobbing',
                        data: [{ x: 25, y: 70 }],
                        backgroundColor: 'rgb(54, 162, 235)',
                        pointRadius: 15,
                        pointHoverRadius: 20
                    },
                    {
                        label: 'Batch',
                        data: [{ x: 50, y: 50 }],
                        backgroundColor: 'rgb(255, 206, 86)',
                        pointRadius: 15,
                        pointHoverRadius: 20
                    },
                    {
                        label: 'Mass',
                        data: [{ x: 75, y: 25 }],
                        backgroundColor: 'rgb(75, 192, 192)',
                        pointRadius: 15,
                        pointHoverRadius: 20
                    },
                    {
                        label: 'Continuous',
                        data: [{ x: 90, y: 10 }],
                        backgroundColor: 'rgb(153, 102, 255)',
                        pointRadius: 15,
                        pointHoverRadius: 20
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Process Types in the Volume-Variety Spectrum'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Volume'
                        },
                        min: 0,
                        max: 100
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Variety'
                        },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }
}
