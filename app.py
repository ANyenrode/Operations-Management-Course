import os
import logging
from flask import Flask, render_template, request, jsonify

# Configure logging
logging.basicConfig(level=logging.DEBUG)

# Create the Flask application
app = Flask(__name__)


@app.route('/')
def index():
    return render_template('index.html')

@app.route('/operations_strategy')
def operations_strategy():
    return render_template('operations_strategy.html')

@app.route('/game_theory')
def game_theory():
    return render_template('game_theory.html')

@app.route('/demand_forecasting')
def demand_forecasting():
    return render_template('demand_forecasting.html')

@app.route('/service_operations')
def service_operations():
    return render_template('service_operations.html')

@app.route('/process_design')
def process_design():
    return render_template('process_design.html')

@app.route('/process_flow')
def process_flow():
    return render_template('process_flow.html')

@app.route('/inventory_management')
def inventory_management():
    return render_template('inventory_management.html')

@app.route('/project_management')
def project_management():
    return render_template('project_management.html')

@app.route('/calculators')
def calculators():
    return render_template('calculators.html')

@app.route('/quiz')
def quiz():
    return render_template('quiz.html')

@app.route('/glossary')
def glossary():
    return render_template('glossary.html')

# API endpoint for forecast calculations
@app.route('/api/calculate/forecast', methods=['POST'])
def calculate_forecast():
    data = request.get_json()
    method = data.get('method')
    values = data.get('values', [])
    periods = data.get('periods', 1)
    
    result = {
        'forecast': None,
        'error': None
    }
    
    try:
        if method == 'naive':
            result['forecast'] = values[-1] if values else 0
        elif method == 'sma':
            n = data.get('n', 3)
            if len(values) < n:
                result['error'] = f"Need at least {n} values for SMA calculation"
            else:
                result['forecast'] = sum(values[-n:]) / n
        elif method == 'ses':
            alpha = data.get('alpha', 0.2)
            if not values:
                result['error'] = "Need at least one value for SES calculation"
            else:
                forecast = values[0]
                for i in range(1, len(values)):
                    forecast = alpha * values[i] + (1 - alpha) * forecast
                result['forecast'] = forecast
        elif method == 'wma':
            weights = data.get('weights', [])
            if len(values) < len(weights):
                result['error'] = f"Need at least {len(weights)} values for WMA calculation"
            elif not weights:
                result['error'] = "Need weights for WMA calculation"
            else:
                sum_weights = sum(weights)
                if sum_weights == 0:
                    result['error'] = "Sum of weights cannot be zero"
                else:
                    result['forecast'] = sum(w * v for w, v in zip(weights, values[-len(weights):])) / sum_weights
        else:
            result['error'] = "Unknown forecasting method"
    except Exception as e:
        result['error'] = str(e)
    
    return jsonify(result)

# API endpoint for queuing theory calculations
@app.route('/api/calculate/queuing', methods=['POST'])
def calculate_queuing():
    data = request.get_json()
    arrival_rate = data.get('arrival_rate')
    service_rate = data.get('service_rate')
    
    result = {
        'utilization': None,
        'l': None,
        'lq': None,
        'w': None,
        'wq': None,
        'error': None
    }
    
    try:
        if arrival_rate is None or service_rate is None:
            result['error'] = "Both arrival rate and service rate must be provided"
        elif arrival_rate >= service_rate:
            result['error'] = "Arrival rate must be less than service rate for a stable system"
        else:
            # Calculate metrics for M/M/1 queue
            rho = arrival_rate / service_rate
            result['utilization'] = rho
            result['w'] = 1 / (service_rate - arrival_rate)
            result['wq'] = rho / (service_rate - arrival_rate)
            result['l'] = arrival_rate * result['w']
            result['lq'] = arrival_rate * result['wq']
    except Exception as e:
        result['error'] = str(e)
    
    return jsonify(result)

# Error handlers
@app.errorhandler(404)
def page_not_found(e):
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_server_error(e):
    return render_template('500.html'), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=7860, debug=True)
