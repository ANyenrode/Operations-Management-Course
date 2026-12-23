# Operations Management — Interactive Course

A Flask web course for operations management, with explanations, worked calculators, charts and a quiz.

**Topics:** operations strategy, process design, process flow analysis, demand forecasting, inventory management, project management, service operations and game theory, plus an OM glossary.

## Run locally

```bash
pip install -r requirements.txt
python app.py
```

Then open <http://localhost:7860>.

## Structure

```
app.py                   Flask routes (one page per topic, plus 404/500 pages)
templates/               topic pages, calculators, glossary, quiz
static/js/calculators.js OM calculators (forecasting, inventory, queueing and more)
static/js/charts.js      charts for the topic pages
static/js/quiz.js        quiz questions and scoring
static/css/styles.css
```
