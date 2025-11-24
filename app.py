from flask import Flask, render_template, request, jsonify
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import os

app = Flask(__name__)

# --- LOAD & TRAIN MODEL (Run on Startup) ---
model = None
model_ready = False

def init_model():
    global model, model_ready
    try:
        if os.path.exists('dengue.csv'):
            df = pd.read_csv('dengue.csv')
            # Bersihkan data jika ada kolom nama
            if 'Name' in df.columns:
                df = df.drop(['Name'], axis=1)
            
            # Pastikan target kolom 'Dengue' ada
            if 'Dengue' not in df.columns:
                raise ValueError("Kolom 'Dengue' tidak ditemukan di dataset.")

            X = df.drop('Dengue', axis=1)
            y = df['Dengue']
            
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            model = RandomForestClassifier(n_estimators=100, random_state=42)
            model.fit(X_train, y_train)
            model_ready = True
            print("Model berhasil dilatih!")
        else:
            print("File dengue.csv tidak ditemukan.")
    except Exception as e:
        print(f"Error loading model: {e}")

# Jalankan pelatihan model saat aplikasi mulai
init_model()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    if not model_ready:
        return jsonify({'error': 'Model belum siap. Pastikan file dengue.csv tersedia.'})

    try:
        data = request.json
        # Konversi input ke numpy array
        input_data = np.array([[
            int(data.get('fever', 0)),
            int(data.get('headache', 0)),
            int(data.get('jointPain', 0)),
            int(data.get('bleeding', 0))
        ]])

        prediction = model.predict(input_data)[0]
        probability = model.predict_proba(input_data)[0][1]

        return jsonify({
            'prediction': int(prediction),
            'probability': round(probability * 100, 2)
        })
    except Exception as e:
        return jsonify({'error': str(e)})

@app.route('/api/chart-data')
def chart_data():
    if not model_ready or not os.path.exists('dengue.csv'):
        return jsonify({})
    
    try:
        df = pd.read_csv('dengue.csv')
        counts = df['Dengue'].value_counts().to_dict()
        # Mengambil rata-rata fitur berdasarkan status Dengue untuk grafik korelasi
        if 'Name' in df.columns: df = df.drop(['Name'], axis=1)
        correlation = df.groupby('Dengue').mean().to_dict()
        
        return jsonify({
            'counts': counts,
            'correlation': correlation
        })
    except Exception as e:
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    app.run(debug=True)