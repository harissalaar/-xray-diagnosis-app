from flask import Flask, request, jsonify
from flask_cors import CORS
from pyngrok import ngrok
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import psycopg2
import hashlib

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# PostgreSQL connection
DB_CONFIG = {
    'dbname': 'xray_db',
    'user': 'postgres',
    'password': 'sallarkhan123',  # apna password likho
    'host': 'localhost',
    'port': '5432'
}

def get_db():
    return psycopg2.connect(**DB_CONFIG)

def init_db():
    conn = get_db()
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    c.execute('''CREATE TABLE IF NOT EXISTS records (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        result TEXT NOT NULL,
        confidence REAL NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    conn.commit()
    conn.close()

init_db()

model = tf.keras.models.load_model('xray_model (1).keras', compile=False)
print("✅ Model Ready! Shape:", model.input_shape)

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    try:
        conn = get_db()
        c = conn.cursor()
        c.execute('INSERT INTO users (username, password) VALUES (%s, %s) RETURNING id',
                  (username, hash_password(password)))
        user_id = c.fetchone()[0]
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'user_id': user_id, 'username': username})
    except Exception as e:
        return jsonify({'success': False, 'error': 'Username already exists'}), 400

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    conn = get_db()
    c = conn.cursor()
    c.execute('SELECT id, username FROM users WHERE username=%s AND password=%s',
              (username, hash_password(password)))
    user = c.fetchone()
    conn.close()
    if user:
        return jsonify({'success': True, 'user_id': user[0], 'username': user[1]})
    return jsonify({'success': False, 'error': 'Invalid credentials'}), 401

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        user_id = request.form.get('user_id')
        file = request.files['file']
        img = Image.open(io.BytesIO(file.read())).convert('RGB')
        img = img.resize((150, 150))
        img_array = np.array(img).astype('float32') / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        prediction = model.predict(img_array)
        score = float(prediction[0][0])
        result = "Pneumonia" if score > 0.5 else "Normal"
        confidence = score if score > 0.5 else 1 - score

        if user_id:
            conn = get_db()
            c = conn.cursor()
            c.execute('INSERT INTO records (user_id, result, confidence) VALUES (%s, %s, %s)',
                      (user_id, result, round(confidence, 4)))
            conn.commit()
            conn.close()

        return jsonify({'result': result, 'status': 'success', 'confidence': round(confidence, 4)})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/records/<int:user_id>', methods=['GET'])
def get_records(user_id):
    conn = get_db()
    c = conn.cursor()
    c.execute('SELECT result, confidence, created_at FROM records WHERE user_id=%s ORDER BY created_at DESC', (user_id,))
    records = [{'result': r[0], 'confidence': r[1], 'date': str(r[2])} for r in c.fetchall()]
    conn.close()
    return jsonify(records)

if __name__ == '__main__':
    try:
        ngrok.kill()
        public_url = ngrok.connect(5000)
        print(f"\n🚀 URL: {public_url}/predict\n")
    except Exception as e:
        print(f"Ngrok Error: {e}")
    app.run(port=5000, debug=True, use_reloader=False)