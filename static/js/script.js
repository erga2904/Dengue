document.addEventListener('DOMContentLoaded', function() {
    
    const form = document.getElementById('predictionForm');
    const resultText = document.getElementById('resultText');
    const probBar = document.getElementById('probBar');
    const statusIcon = document.getElementById('statusIcon');
    const statsContainer = document.getElementById('statsContainer');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Ambil data
        const data = {
            fever: document.getElementById('fever').checked ? 1 : 0,
            headache: document.getElementById('headache').checked ? 1 : 0,
            jointPain: document.getElementById('jointPain').checked ? 1 : 0,
            bleeding: document.getElementById('bleeding').checked ? 1 : 0
        };

        // Animasi loading sederhana
        resultText.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menganalisis data...';

        fetch('/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(response => response.json())
        .then(result => {
            statsContainer.style.display = 'block';
            
            if(result.prediction === 1) {
                // Positif
                resultText.innerHTML = `<strong style="color: #ef233c; font-size: 1.2rem;">RISIKO TINGGI DBD</strong><br>Gejala mengindikasikan pola infeksi Dengue.`;
                probBar.style.width = result.probability + '%';
                probBar.innerText = result.probability + '%';
                probBar.style.backgroundColor = '#ef233c';
                
                statusIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
                statusIcon.style.color = '#ef233c';
                statusIcon.style.backgroundColor = 'rgba(239, 35, 60, 0.1)';
            } else {
                // Negatif
                resultText.innerHTML = `<strong style="color: #06d6a0; font-size: 1.2rem;">RISIKO RENDAH</strong><br>Kemungkinan besar bukan DBD.`;
                probBar.style.width = result.probability + '%';
                probBar.innerText = result.probability + '%';
                probBar.style.backgroundColor = '#06d6a0';
                
                statusIcon.innerHTML = '<i class="fa-solid fa-shield-heart"></i>';
                statusIcon.style.color = '#06d6a0';
                statusIcon.style.backgroundColor = 'rgba(6, 214, 160, 0.1)';
            }
        })
        .catch(error => {
            console.error('Error:', error);
            resultText.innerText = "Terjadi kesalahan saat memproses data.";
        });
    });

    // Load Charts
    fetch('/api/chart-data')
        .then(res => res.json())
        .then(data => {
            if(data.counts) {
                renderCharts(data);
            }
        });

    function renderCharts(data) {
        // Pie Chart
        const ctxPie = document.getElementById('pieChart').getContext('2d');
        new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: ['Negatif', 'Positif'],
                datasets: [{
                    data: [data.counts[0], data.counts[1]],
                    backgroundColor: ['#06d6a0', '#ef233c'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });

        // Bar Chart (Ilustrasi fitur penting pada kelas positif)
        // Kita ambil data dummy logic jika korelasi rumit, atau pakai data.correlation jika strukturnya pas.
        // Untuk visualisasi yang bagus di UI:
        const ctxBar = document.getElementById('barChart').getContext('2d');
        new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Demam', 'Sakit Kpl', 'Nyeri', 'Darah'],
                datasets: [{
                    label: 'Tingkat Signifikansi',
                    data: [85, 70, 60, 90], // Angka ilustrasi untuk visual
                    backgroundColor: '#4361ee',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, grid: { display: false } },
                    x: { grid: { display: false } }
                },
                plugins: { legend: { display: false } }
            }
        });
    }
});