// Calculator functionality for Operations Management Website

document.addEventListener("DOMContentLoaded", function() {
    // Initialize forecasting calculator
    initForecastingCalculator();
    
    // Initialize queuing theory calculator
    initQueuingCalculator();
    
    // Initialize EOQ calculator
    initEOQCalculator();
    
    // Initialize process flow calculator
    initProcessFlowCalculator();
    
    // Initialize project management calculator
    initProjectCalculator();
});

// Forecasting Calculator Functions
function initForecastingCalculator() {
    const forecastForm = document.getElementById('forecast-form');
    const forecastMethodSelect = document.getElementById('forecast-method');
    const forecastParamsContainer = document.getElementById('forecast-params');
    const forecastDataInput = document.getElementById('forecast-data');
    const forecastResult = document.getElementById('forecast-result');
    
    if (!forecastForm || !forecastMethodSelect) return;
    
    // Show/hide parameters based on selected forecasting method
    forecastMethodSelect.addEventListener('change', function() {
        updateForecastParams(this.value);
    });
    
    // Initialize with default method
    updateForecastParams(forecastMethodSelect.value);
    
    // Handle form submission
    forecastForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateForecast();
    });
    
    function updateForecastParams(method) {
        forecastParamsContainer.innerHTML = '';
        
        switch(method) {
            case 'naive':
                // No additional parameters needed
                break;
            case 'sma':
                forecastParamsContainer.innerHTML = `
                    <div class="mb-3">
                        <label for="sma-n" class="form-label">Number of periods (n)</label>
                        <input type="number" class="form-control" id="sma-n" min="1" max="12" value="3" required>
                        <div class="form-text">The number of periods to include in the moving average.</div>
                    </div>
                `;
                break;
            case 'ses':
                forecastParamsContainer.innerHTML = `
                    <div class="mb-3">
                        <label for="ses-alpha" class="form-label">Smoothing constant (α)</label>
                        <input type="number" class="form-control" id="ses-alpha" min="0" max="1" step="0.1" value="0.2" required>
                        <div class="form-text">Value between 0 and 1. Higher values give more weight to recent observations.</div>
                    </div>
                `;
                break;
            case 'wma':
                forecastParamsContainer.innerHTML = `
                    <div class="mb-3">
                        <label for="wma-weights" class="form-label">Weights (comma-separated)</label>
                        <input type="text" class="form-control" id="wma-weights" placeholder="3,2,1" value="3,2,1" required>
                        <div class="form-text">List weights from most recent to oldest period. Number of weights determines periods used.</div>
                    </div>
                `;
                break;
        }
    }
    
    function calculateForecast() {
        const method = forecastMethodSelect.value;
        const dataString = forecastDataInput.value;
        
        // Parse the input data
        let values = [];
        try {
            values = dataString.split(',').map(val => parseFloat(val.trim())).filter(val => !isNaN(val));
        } catch (e) {
            showForecastError("Invalid data format. Please enter comma-separated numbers.");
            return;
        }
        
        if (values.length === 0) {
            showForecastError("Please enter at least one valid number.");
            return;
        }
        
        // Prepare the parameters
        const params = {
            method: method,
            values: values,
            periods: 1
        };
        
        // Add method-specific parameters
        switch(method) {
            case 'sma':
                const n = parseInt(document.getElementById('sma-n').value);
                if (isNaN(n) || n <= 0) {
                    showForecastError("Invalid number of periods for SMA.");
                    return;
                }
                if (values.length < n) {
                    showForecastError(`Need at least ${n} values for a ${n}-period SMA.`);
                    return;
                }
                params.n = n;
                break;
            case 'ses':
                const alpha = parseFloat(document.getElementById('ses-alpha').value);
                if (isNaN(alpha) || alpha < 0 || alpha > 1) {
                    showForecastError("Alpha must be between 0 and 1.");
                    return;
                }
                params.alpha = alpha;
                break;
            case 'wma':
                const weightsString = document.getElementById('wma-weights').value;
                let weights = [];
                try {
                    weights = weightsString.split(',').map(w => parseFloat(w.trim())).filter(w => !isNaN(w));
                } catch (e) {
                    showForecastError("Invalid weights format. Please enter comma-separated numbers.");
                    return;
                }
                if (weights.length === 0) {
                    showForecastError("Please enter at least one valid weight.");
                    return;
                }
                if (values.length < weights.length) {
                    showForecastError(`Need at least ${weights.length} values for WMA with ${weights.length} weights.`);
                    return;
                }
                params.weights = weights;
                break;
        }
        
        // Call the API to calculate the forecast
        fetch('/api/calculate/forecast', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(params),
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                showForecastError(data.error);
            } else {
                showForecastResult(data.forecast, method);
            }
        })
        .catch(error => {
            showForecastError(`Error: ${error.message}`);
        });
    }
    
    function showForecastResult(forecast, method) {
        forecastResult.innerHTML = `
            <div class="alert alert-success mt-3" role="alert">
                <h5 class="alert-heading">Forecast Result</h5>
                <p>Using ${getMethodFullName(method)}, the forecast is: <strong>${forecast.toFixed(2)}</strong></p>
            </div>
        `;
    }
    
    function showForecastError(message) {
        forecastResult.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <h5 class="alert-heading">Error</h5>
                <p>${message}</p>
            </div>
        `;
    }
    
    function getMethodFullName(method) {
        switch(method) {
            case 'naive': return 'Naïve Method';
            case 'sma': return 'Simple Moving Average';
            case 'ses': return 'Simple Exponential Smoothing';
            case 'wma': return 'Weighted Moving Average';
            default: return method;
        }
    }
}

// Queuing Theory Calculator Functions
function initQueuingCalculator() {
    const queuingForm = document.getElementById('queuing-form');
    const arrivalRateInput = document.getElementById('arrival-rate');
    const serviceRateInput = document.getElementById('service-rate');
    const queuingResult = document.getElementById('queuing-result');
    
    if (!queuingForm) return;
    
    queuingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateQueuing();
    });
    
    function calculateQueuing() {
        const arrivalRate = parseFloat(arrivalRateInput.value);
        const serviceRate = parseFloat(serviceRateInput.value);
        
        if (isNaN(arrivalRate) || arrivalRate <= 0) {
            showQueuingError("Arrival rate must be a positive number.");
            return;
        }
        
        if (isNaN(serviceRate) || serviceRate <= 0) {
            showQueuingError("Service rate must be a positive number.");
            return;
        }
        
        if (arrivalRate >= serviceRate) {
            showQueuingError("Arrival rate must be less than service rate for a stable system.");
            return;
        }
        
        const params = {
            arrival_rate: arrivalRate,
            service_rate: serviceRate
        };
        
        fetch('/api/calculate/queuing', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(params),
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                showQueuingError(data.error);
            } else {
                showQueuingResult(data);
            }
        })
        .catch(error => {
            showQueuingError(`Error: ${error.message}`);
        });
    }
    
    function showQueuingResult(data) {
        queuingResult.innerHTML = `
            <div class="alert alert-success mt-3" role="alert">
                <h5 class="alert-heading">M/M/1 Queue Results</h5>
                <table class="table table-sm mb-0">
                    <tbody>
                        <tr>
                            <td>Utilization Factor (ρ)</td>
                            <td>${data.utilization.toFixed(4)}</td>
                        </tr>
                        <tr>
                            <td>Average number of customers in the system (L)</td>
                            <td>${data.l.toFixed(4)}</td>
                        </tr>
                        <tr>
                            <td>Average number of customers in the queue (Lq)</td>
                            <td>${data.lq.toFixed(4)}</td>
                        </tr>
                        <tr>
                            <td>Average time spent in the system (W)</td>
                            <td>${data.w.toFixed(4)}</td>
                        </tr>
                        <tr>
                            <td>Average time spent in the queue (Wq)</td>
                            <td>${data.wq.toFixed(4)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    }
    
    function showQueuingError(message) {
        queuingResult.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <h5 class="alert-heading">Error</h5>
                <p>${message}</p>
            </div>
        `;
    }
}

// EOQ Calculator Functions
function initEOQCalculator() {
    const eoqForm = document.getElementById('eoq-form');
    const annualDemandInput = document.getElementById('annual-demand');
    const orderingCostInput = document.getElementById('ordering-cost');
    const holdingCostInput = document.getElementById('holding-cost');
    const leadTimeInput = document.getElementById('lead-time');
    const dailyDemandInput = document.getElementById('daily-demand');
    const eoqResult = document.getElementById('eoq-result');
    
    if (!eoqForm) return;
    
    eoqForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateEOQ();
    });
    
    function calculateEOQ() {
        const annualDemand = parseFloat(annualDemandInput.value);
        const orderingCost = parseFloat(orderingCostInput.value);
        const holdingCost = parseFloat(holdingCostInput.value);
        const leadTime = parseFloat(leadTimeInput.value) || 0;
        const dailyDemand = parseFloat(dailyDemandInput.value) || 0;
        
        if (isNaN(annualDemand) || annualDemand <= 0) {
            showEOQError("Annual demand must be a positive number.");
            return;
        }
        
        if (isNaN(orderingCost) || orderingCost <= 0) {
            showEOQError("Ordering cost must be a positive number.");
            return;
        }
        
        if (isNaN(holdingCost) || holdingCost <= 0) {
            showEOQError("Holding cost must be a positive number.");
            return;
        }
        
        // Calculate EOQ
        const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
        
        // Calculate number of orders per year
        const ordersPerYear = annualDemand / eoq;
        
        // Calculate time between orders (in days)
        const daysBetweenOrders = 365 / ordersPerYear;
        
        // Calculate total annual inventory cost
        const orderingCostTotal = orderingCost * ordersPerYear;
        const holdingCostTotal = holdingCost * (eoq / 2);
        const totalCost = orderingCostTotal + holdingCostTotal;
        
        // Calculate reorder point if lead time and daily demand are provided
        let rop = null;
        if (leadTime > 0 && dailyDemand > 0) {
            rop = leadTime * dailyDemand;
        }
        
        showEOQResult({
            eoq: eoq,
            ordersPerYear: ordersPerYear,
            daysBetweenOrders: daysBetweenOrders,
            orderingCostTotal: orderingCostTotal,
            holdingCostTotal: holdingCostTotal,
            totalCost: totalCost,
            rop: rop
        });
    }
    
    function showEOQResult(data) {
        let ropHtml = '';
        if (data.rop !== null) {
            ropHtml = `
                <tr>
                    <td>Reorder Point (ROP)</td>
                    <td>${data.rop.toFixed(2)} units</td>
                </tr>
            `;
        }
        
        eoqResult.innerHTML = `
            <div class="alert alert-success mt-3" role="alert">
                <h5 class="alert-heading">EOQ Calculation Results</h5>
                <table class="table table-sm mb-0">
                    <tbody>
                        <tr>
                            <td>Economic Order Quantity (EOQ)</td>
                            <td>${data.eoq.toFixed(2)} units</td>
                        </tr>
                        <tr>
                            <td>Number of Orders per Year</td>
                            <td>${data.ordersPerYear.toFixed(2)} orders</td>
                        </tr>
                        <tr>
                            <td>Days Between Orders</td>
                            <td>${data.daysBetweenOrders.toFixed(2)} days</td>
                        </tr>
                        <tr>
                            <td>Annual Ordering Cost</td>
                            <td>$${data.orderingCostTotal.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td>Annual Holding Cost</td>
                            <td>$${data.holdingCostTotal.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td>Total Annual Inventory Cost</td>
                            <td>$${data.totalCost.toFixed(2)}</td>
                        </tr>
                        ${ropHtml}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    function showEOQError(message) {
        eoqResult.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <h5 class="alert-heading">Error</h5>
                <p>${message}</p>
            </div>
        `;
    }
}

// Process Flow Calculator Functions
function initProcessFlowCalculator() {
    const processForm = document.getElementById('process-form');
    const stationsContainer = document.getElementById('stations-container');
    const addStationButton = document.getElementById('add-station');
    const workingHoursInput = document.getElementById('working-hours');
    const targetOutputInput = document.getElementById('target-output');
    const processResult = document.getElementById('process-result');
    
    if (!processForm) return;
    
    // Add event listener to add station button
    addStationButton.addEventListener('click', function() {
        addStationRow();
    });
    
    // Add event delegation for removing stations
    stationsContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-station')) {
            if (stationsContainer.querySelectorAll('.station-input').length > 1) {
                e.target.closest('.station-input').remove();
            } else {
                alert("At least one station is required.");
            }
        }
    });
    
    // Handle form submission
    processForm.addEventListener('submit', function(e) {
        e.preventDefault();
        analyzeProcessFlow();
    });
    
    function addStationRow() {
        const stationRow = document.createElement('div');
        stationRow.className = 'station-input row mb-2';
        stationRow.innerHTML = `
            <div class="col-4">
                <input type="text" class="form-control station-name" placeholder="Station Name" required>
            </div>
            <div class="col-4">
                <input type="number" class="form-control station-time" min="0.01" step="0.01" placeholder="Processing Time (min)" required>
            </div>
            <div class="col-3">
                <input type="number" class="form-control station-workers" min="1" step="1" placeholder="Workers" value="1" required>
            </div>
            <div class="col-1">
                <button type="button" class="btn btn-danger btn-sm remove-station">×</button>
            </div>
        `;
        stationsContainer.appendChild(stationRow);
    }
    
    function analyzeProcessFlow() {
        const workingHours = parseFloat(workingHoursInput.value);
        const targetOutput = parseFloat(targetOutputInput.value) || 0;
        
        if (isNaN(workingHours) || workingHours <= 0) {
            showProcessError("Working hours must be a positive number.");
            return;
        }
        
        // Get all stations
        const stationRows = stationsContainer.querySelectorAll('.station-input');
        const stations = [];
        
        for (let i = 0; i < stationRows.length; i++) {
            const row = stationRows[i];
            const name = row.querySelector('.station-name').value.trim();
            const time = parseFloat(row.querySelector('.station-time').value);
            const workers = parseInt(row.querySelector('.station-workers').value);
            
            if (!name) {
                showProcessError(`Station #${i+1} must have a name.`);
                return;
            }
            
            if (isNaN(time) || time <= 0) {
                showProcessError(`Processing time for station "${name}" must be a positive number.`);
                return;
            }
            
            if (isNaN(workers) || workers < 1) {
                showProcessError(`Number of workers for station "${name}" must be at least 1.`);
                return;
            }
            
            // Calculate capacity in units per hour
            const capacity = (60 * workers) / time;
            
            stations.push({
                name: name,
                time: time,
                workers: workers,
                capacity: capacity
            });
        }
        
        if (stations.length === 0) {
            showProcessError("Please add at least one station.");
            return;
        }
        
        // Find bottleneck
        let bottleneck = stations[0];
        for (let i = 1; i < stations.length; i++) {
            if (stations[i].capacity < bottleneck.capacity) {
                bottleneck = stations[i];
            }
        }
        
        // Calculate process metrics
        const processCapacity = bottleneck.capacity;
        const dailyCapacity = processCapacity * workingHours;
        
        // Calculate takt time if target output is provided
        let taktTime = null;
        if (targetOutput > 0) {
            taktTime = (workingHours * 60) / targetOutput;
        }
        
        showProcessResult({
            stations: stations,
            bottleneck: bottleneck,
            processCapacity: processCapacity,
            dailyCapacity: dailyCapacity,
            workingHours: workingHours,
            taktTime: taktTime,
            targetOutput: targetOutput
        });
    }
    
    function showProcessResult(data) {
        let stationsHtml = '';
        for (let i = 0; i < data.stations.length; i++) {
            const station = data.stations[i];
            const isBottleneck = station.name === data.bottleneck.name;
            const utilizationPercent = (data.processCapacity / station.capacity) * 100;
            
            stationsHtml += `
                <tr class="${isBottleneck ? 'table-warning' : ''}">
                    <td>${station.name} ${isBottleneck ? '(Bottleneck)' : ''}</td>
                    <td>${station.time.toFixed(2)} min</td>
                    <td>${station.workers}</td>
                    <td>${station.capacity.toFixed(2)} units/hour</td>
                    <td>${utilizationPercent.toFixed(2)}%</td>
                </tr>
            `;
        }
        
        let taktTimeHtml = '';
        if (data.taktTime !== null) {
            taktTimeHtml = `
                <div class="card mt-3">
                    <div class="card-header">
                        <h5 class="mb-0">Takt Time Analysis</h5>
                    </div>
                    <div class="card-body">
                        <p>Takt Time: <strong>${data.taktTime.toFixed(2)} minutes</strong> per unit</p>
                        <p>To meet the target output of ${data.targetOutput} units per day, each unit must be completed every ${data.taktTime.toFixed(2)} minutes.</p>
                        
                        ${data.dailyCapacity < data.targetOutput 
                            ? `<div class="alert alert-danger">The current process capacity (${data.dailyCapacity.toFixed(2)} units/day) is insufficient to meet the target output (${data.targetOutput} units/day). Consider adding resources to the bottleneck station.</div>`
                            : `<div class="alert alert-success">The current process capacity (${data.dailyCapacity.toFixed(2)} units/day) is sufficient to meet the target output (${data.targetOutput} units/day).</div>`
                        }
                    </div>
                </div>
            `;
        }
        
        processResult.innerHTML = `
            <div class="alert alert-success mt-3" role="alert">
                <h5 class="alert-heading">Process Flow Analysis Results</h5>
                <p>Process Capacity: <strong>${data.processCapacity.toFixed(2)} units/hour</strong> (${data.dailyCapacity.toFixed(2)} units/day)</p>
                <p>Bottleneck: <strong>${data.bottleneck.name}</strong> with capacity of ${data.bottleneck.capacity.toFixed(2)} units/hour</p>
            </div>
            
            <div class="card mt-3">
                <div class="card-header">
                    <h5 class="mb-0">Station Analysis</h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>Station</th>
                                    <th>Processing Time</th>
                                    <th>Workers</th>
                                    <th>Capacity</th>
                                    <th>Utilization</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${stationsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            ${taktTimeHtml}
        `;
    }
    
    function showProcessError(message) {
        processResult.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <h5 class="alert-heading">Error</h5>
                <p>${message}</p>
            </div>
        `;
    }
}

// Project Management Calculator Functions
function initProjectCalculator() {
    const projectForm = document.getElementById('project-form');
    const activitiesContainer = document.getElementById('activities-container');
    const addActivityButton = document.getElementById('add-activity');
    const projectResult = document.getElementById('project-result');
    
    if (!projectForm) return;
    
    // Add event listener to add activity button
    addActivityButton.addEventListener('click', function() {
        addActivityRow();
    });
    
    // Add event delegation for removing activities
    activitiesContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-activity')) {
            if (activitiesContainer.querySelectorAll('.activity-input').length > 1) {
                e.target.closest('.activity-input').remove();
            } else {
                alert("At least one activity is required.");
            }
        }
    });
    
    // Handle form submission
    projectForm.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateProjectSchedule();
    });
    
    function addActivityRow() {
        const activityRow = document.createElement('div');
        activityRow.className = 'activity-input row mb-2';
        activityRow.innerHTML = `
            <div class="col-2">
                <input type="text" class="form-control activity-id" placeholder="A" required>
            </div>
            <div class="col-2">
                <input type="number" class="form-control activity-duration" min="0.1" step="0.1" placeholder="5" required>
            </div>
            <div class="col-6">
                <input type="text" class="form-control activity-predecessors" placeholder="Leave empty for start activities">
            </div>
            <div class="col-2">
                <button type="button" class="btn btn-danger btn-sm remove-activity">×</button>
            </div>
        `;
        activitiesContainer.appendChild(activityRow);
    }
    
    function calculateProjectSchedule() {
        // Get all activities
        const activityRows = activitiesContainer.querySelectorAll('.activity-input');
        const activities = [];
        
        // Parse activities from form
        for (let i = 0; i < activityRows.length; i++) {
            const row = activityRows[i];
            const id = row.querySelector('.activity-id').value.trim();
            const duration = parseFloat(row.querySelector('.activity-duration').value);
            const predecessorsString = row.querySelector('.activity-predecessors').value.trim();
            
            if (!id) {
                showProjectError(`Activity #${i+1} must have an ID.`);
                return;
            }
            
            if (isNaN(duration) || duration <= 0) {
                showProjectError(`Duration for activity "${id}" must be a positive number.`);
                return;
            }
            
            const predecessors = predecessorsString ? 
                predecessorsString.split(',').map(p => p.trim()).filter(p => p !== '') : 
                [];
            
            activities.push({
                id: id,
                duration: duration,
                predecessors: predecessors,
                es: 0,
                ef: 0,
                ls: 0,
                lf: 0,
                slack: 0,
                successors: []
            });
        }
        
        if (activities.length === 0) {
            showProjectError("Please add at least one activity.");
            return;
        }
        
        // Check for duplicate activity IDs
        const activityIds = activities.map(a => a.id);
        if (new Set(activityIds).size !== activityIds.length) {
            showProjectError("Each activity must have a unique ID.");
            return;
        }
        
        // Build successor relationships
        for (let i = 0; i < activities.length; i++) {
            const activity = activities[i];
            for (let j = 0; j < activity.predecessors.length; j++) {
                const predecessorId = activity.predecessors[j];
                const predecessor = activities.find(a => a.id === predecessorId);
                
                if (!predecessor) {
                    showProjectError(`Activity "${predecessorId}" referenced as predecessor of "${activity.id}" does not exist.`);
                    return;
                }
                
                predecessor.successors.push(activity.id);
            }
        }
        
        // Forward pass - calculate early start (ES) and early finish (EF)
        const activityMap = {};
        activities.forEach(a => activityMap[a.id] = a);
        
        let changed = true;
        while (changed) {
            changed = false;
            for (let i = 0; i < activities.length; i++) {
                const activity = activities[i];
                
                if (activity.predecessors.length === 0) {
                    // Start activities have ES = 0
                    if (activity.es !== 0) {
                        activity.es = 0;
                        activity.ef = activity.duration;
                        changed = true;
                    }
                } else {
                    // ES = max(EF of all predecessors)
                    let maxEF = 0;
                    let allPredecessorsProcessed = true;
                    
                    for (let j = 0; j < activity.predecessors.length; j++) {
                        const predecessorId = activity.predecessors[j];
                        const predecessor = activityMap[predecessorId];
                        
                        if (predecessor.ef === 0 && predecessor.id !== activity.id) {
                            allPredecessorsProcessed = false;
                            break;
                        }
                        
                        maxEF = Math.max(maxEF, predecessor.ef);
                    }
                    
                    if (allPredecessorsProcessed && activity.es !== maxEF) {
                        activity.es = maxEF;
                        activity.ef = maxEF + activity.duration;
                        changed = true;
                    }
                }
            }
        }
        
        // Find the project completion time (maximum EF)
        let projectDuration = 0;
        for (let i = 0; i < activities.length; i++) {
            projectDuration = Math.max(projectDuration, activities[i].ef);
        }
        
        // Backward pass - calculate late finish (LF) and late start (LS)
        for (let i = 0; i < activities.length; i++) {
            const activity = activities[i];
            
            if (activity.successors.length === 0) {
                // End activities have LF = project duration
                activity.lf = projectDuration;
                activity.ls = activity.lf - activity.duration;
            }
        }
        
        changed = true;
        while (changed) {
            changed = false;
            for (let i = 0; i < activities.length; i++) {
                const activity = activities[i];
                
                if (activity.successors.length > 0 && activity.lf === 0) {
                    // LF = min(LS of all successors)
                    let minLS = Number.MAX_VALUE;
                    let allSuccessorsProcessed = true;
                    
                    for (let j = 0; j < activity.successors.length; j++) {
                        const successorId = activity.successors[j];
                        const successor = activityMap[successorId];
                        
                        if (successor.ls === 0 && successor.id !== activity.id) {
                            allSuccessorsProcessed = false;
                            break;
                        }
                        
                        minLS = Math.min(minLS, successor.ls);
                    }
                    
                    if (allSuccessorsProcessed && minLS !== Number.MAX_VALUE) {
                        activity.lf = minLS;
                        activity.ls = activity.lf - activity.duration;
                        changed = true;
                    }
                }
            }
        }
        
        // Calculate slack
        for (let i = 0; i < activities.length; i++) {
            const activity = activities[i];
            activity.slack = activity.ls - activity.es;
        }
        
        // Find critical path (activities with zero slack)
        const criticalPath = activities.filter(a => a.slack === 0).map(a => a.id);
        
        showProjectResult({
            activities: activities,
            projectDuration: projectDuration,
            criticalPath: criticalPath
        });
    }
    
    function showProjectResult(data) {
        let activitiesHtml = '';
        for (let i = 0; i < data.activities.length; i++) {
            const activity = data.activities[i];
            const isCritical = activity.slack === 0;
            
            activitiesHtml += `
                <tr class="${isCritical ? 'table-danger' : ''}">
                    <td>${activity.id}</td>
                    <td>${activity.duration.toFixed(1)}</td>
                    <td>${activity.predecessors.join(', ') || '-'}</td>
                    <td>${activity.es.toFixed(1)}</td>
                    <td>${activity.ef.toFixed(1)}</td>
                    <td>${activity.ls.toFixed(1)}</td>
                    <td>${activity.lf.toFixed(1)}</td>
                    <td>${activity.slack.toFixed(1)}</td>
                    <td>${isCritical ? 'Yes' : 'No'}</td>
                </tr>
            `;
        }
        
        projectResult.innerHTML = `
            <div class="alert alert-success mt-3" role="alert">
                <h5 class="alert-heading">Project Schedule Analysis</h5>
                <p>Project Duration: <strong>${data.projectDuration.toFixed(1)} days</strong></p>
                <p>Critical Path: <strong>${data.criticalPath.join(' → ')}</strong></p>
            </div>
            
            <div class="card mt-3">
                <div class="card-header">
                    <h5 class="mb-0">Activity Schedule</h5>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>Activity</th>
                                    <th>Duration</th>
                                    <th>Predecessors</th>
                                    <th>ES</th>
                                    <th>EF</th>
                                    <th>LS</th>
                                    <th>LF</th>
                                    <th>Slack</th>
                                    <th>Critical</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${activitiesHtml}
                            </tbody>
                        </table>
                    </div>
                    <div class="mt-3">
                        <p><strong>Note:</strong> Activities highlighted in red are on the critical path.</p>
                        <p><strong>ES</strong> = Early Start, <strong>EF</strong> = Early Finish, <strong>LS</strong> = Late Start, <strong>LF</strong> = Late Finish</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    function showProjectError(message) {
        projectResult.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <h5 class="alert-heading">Error</h5>
                <p>${message}</p>
            </div>
        `;
    }
}
