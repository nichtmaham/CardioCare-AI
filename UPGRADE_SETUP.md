# CardioCare account and assessment upgrade

Local academic prototype. Use synthetic/demo data only. Not a medical device.

## Windows setup
See MONGODB_SETUP.md for the current setup.

## Architecture
React MVC-style frontend; Flask API; MongoDB users, hashed session tokens (24 hours), and assessments; ObjectId user ownership. Passwords use Werkzeug password hashing. The frontend stores the session token in sessionStorage. Each protected API checks the token. Assessment history deletion is scoped to the signed-in user.

Model scores use RandomForest predict_proba for class 1, not a diagnosis or calibrated future risk. Four display bands are illustrative, not clinically validated. Input category mappings are converted to the alphabetical LabelEncoder ordering in the original training notebook. Lifestyle guidance is rule-based, based on entered BP, cholesterol, fasting blood sugar, chest pain/exercise angina and model score. It is general educational guidance, not a prescribed meal or exercise regimen. The existing PDF output includes score and clinical inputs; guidance remains in the saved assessment view.

## Limitations
Backend smoke tests were run using the available scikit-learn 1.8.0 environment; requirements pin the original model's 1.6.1 version. Frontend compilation/browser testing requires installing npm dependencies. Older original tests expect an unauthenticated prediction endpoint and need updating for authentication. For real sensitive health data, add HTTPS, hardened cookie/session handling, CSRF controls where applicable, rate limiting, restricted CORS, encryption at rest, privacy consent, retention/deletion policies, password recovery and clinical validation. Do not expose this academic prototype publicly with real patient data.
