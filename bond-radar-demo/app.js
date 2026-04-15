// Global state
let bondsData = [];
let timeseriesData = {};
let summaryData = {};
let filteredBonds = [];
let selectedBond = null;
let chartInstance = null;

// Initialize the app
async function init() {
    try {
        // Fetch data from JSON files
        const [bondsResponse, timeseriesResponse, summaryResponse] = await Promise.all([
            fetch('./data/bonds.json'),
            fetch('./data/bond_timeseries.json'),
            fetch('./data/market_summary.json')
        ]);

        bondsData = await bondsResponse.json();
        timeseriesData = await timeseriesResponse.json();
        summaryData = await summaryResponse.json();

        // Render initial state
        renderMarketSummary();
        filterBonds();
        renderTable(filteredBonds);

        // Select and display first bond by default
        if (filteredBonds.length > 0) {
            selectedBond = filteredBonds[0];
            renderDetailPanel(selectedBond);
            renderChart(selectedBond.ticker);
            // Highlight first row
            document.querySelectorAll('.bonds-table tbody tr')[0]?.classList.add('selected');
        }

        attachEventListeners();

        // Simulate market updates every 30 seconds
        simulateMarketTicks();
        setInterval(simulateMarketTicks, 30000);
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}

// Render market summary KPI cards
function renderMarketSummary() {
    const lastUpdateEl = document.getElementById('lastUpdate');
    const mode = summaryData.mode || 'Demo snapshot';
    lastUpdateEl.textContent = `Updated: ${summaryData.updatedAt} · ${mode}`;

    document.getElementById('bondsInUniverse').textContent = summaryData.bondsInUniverse;
    document.getElementById('averageYtm').textContent = `${summaryData.averageYtm.toFixed(2)}%`;
    document.getElementById('ideasFound').textContent = summaryData.ideasFound;
    document.getElementById('liquidCandidates').textContent = summaryData.liquidCandidates;
}

// Filter bonds based on dropdown selections
function filterBonds() {
    const typeFilter = document.getElementById('typeFilter').value;
    const maturityFilter = document.getElementById('maturityFilter').value;
    const liquidityFilter = document.getElementById('liquidityFilter').value;
    const signalFilter = document.getElementById('signalFilter').value;

    filteredBonds = bondsData.filter(bond => {
        // Type filter
        if (typeFilter && bond.type !== typeFilter) return false;

        // Maturity filter
        if (maturityFilter) {
            const maturityDate = new Date(bond.maturityDate);
            const today = new Date();
            const yearsToMaturity = (maturityDate - today) / (365.25 * 24 * 60 * 60 * 1000);

            if (maturityFilter === '0-1' && yearsToMaturity > 1) return false;
            if (maturityFilter === '1-3' && (yearsToMaturity <= 1 || yearsToMaturity > 3)) return false;
            if (maturityFilter === '3-5' && (yearsToMaturity <= 3 || yearsToMaturity > 5)) return false;
            if (maturityFilter === '5+' && yearsToMaturity <= 5) return false;
        }

        // Liquidity filter
        if (liquidityFilter) {
            if (liquidityFilter === 'High' && bond.liquidity !== 'High') return false;
            if (liquidityFilter === 'Medium' && bond.liquidity === 'Low') return false;
        }

        // Signal filter
        if (signalFilter && bond.signal !== signalFilter) return false;

        return true;
    });

    // Sort by score (descending) and keep top 10
    filteredBonds.sort((a, b) => b.score - a.score);
    filteredBonds = filteredBonds.slice(0, 10);
}

// Render bonds table
function renderTable(bonds) {
    const tbody = document.getElementById('bondsTableBody');
    tbody.innerHTML = '';

    bonds.forEach((bond, index) => {
        const row = document.createElement('tr');
        if (selectedBond && selectedBond.ticker === bond.ticker) {
            row.classList.add('selected');
        }

        // Create score element with dynamic styling
        const scoreSpan = document.createElement('span');
        scoreSpan.textContent = bond.score;
        scoreSpan.style.padding = '4px 8px';
        scoreSpan.style.borderRadius = '4px';
        scoreSpan.style.color = 'white';
        scoreSpan.style.fontWeight = '600';

        if (bond.score >= 85) {
            scoreSpan.style.backgroundColor = '#14b8a6';
        } else if (bond.score >= 70) {
            scoreSpan.style.backgroundColor = '#2a5298';
        } else {
            scoreSpan.style.backgroundColor = '#9ca3af';
        }

        const scoreCell = document.createElement('td');
        scoreCell.appendChild(scoreSpan);

        row.innerHTML = `
            <td>${bond.ticker}</td>
            <td>${bond.issuer}</td>
            <td>${bond.type}</td>
            <td>${bond.ytm.toFixed(2)}%</td>
            <td>${bond.liquidity}</td>
            <td>${bond.signal}</td>
        `;

        row.appendChild(scoreCell);

        row.addEventListener('click', () => {
            // Update selection
            document.querySelectorAll('.bonds-table tbody tr').forEach(r => r.classList.remove('selected'));
            row.classList.add('selected');
            selectedBond = bond;
            renderDetailPanel(bond);
            renderChart(bond.ticker);
        });

        tbody.appendChild(row);
    });
}

// Render bond detail panel
function renderDetailPanel(bond) {
    document.getElementById('detailTitle').textContent = bond.ticker;
    document.getElementById('detailEmpty').style.display = 'none';
    document.getElementById('detailContent').style.display = 'block';
    document.getElementById('detailNoteCard').style.display = 'block';

    document.getElementById('detailTicker').textContent = bond.ticker;
    document.getElementById('detailIssuer').textContent = bond.issuer;
    document.getElementById('detailType').textContent = bond.type;
    document.getElementById('detailYtm').textContent = `${bond.ytm.toFixed(2)}%`;
    document.getElementById('detailDuration').textContent = `${bond.duration.toFixed(2)} years`;
    document.getElementById('detailMaturity').textContent = bond.maturityDate;
    document.getElementById('detailLiquidity').textContent = bond.liquidity;
    document.getElementById('detailRelativeValue').textContent = bond.relativeValue;

    // Score with dynamic styling
    const scoreEl = document.getElementById('detailScore');
    scoreEl.textContent = bond.score;
    scoreEl.className = 'score-badge';
    if (bond.score >= 85) {
        scoreEl.style.backgroundColor = '#14b8a6';
    } else if (bond.score >= 70) {
        scoreEl.style.backgroundColor = '#2a5298';
    } else {
        scoreEl.style.backgroundColor = '#9ca3af';
    }

    document.getElementById('detailNote').textContent = bond.note;
}

// Render Chart.js line chart for timeseries data
function renderChart(ticker) {
    const data = timeseriesData[ticker];
    if (!data || data.length === 0) {
        return;
    }

    const ctx = document.getElementById('detailChart').getContext('2d');

    // Destroy existing chart if present
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Extract dates and prices for the chart
    const labels = data.map(d => d.date);
    const prices = data.map(d => d.price);

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Price',
                    data: prices,
                    borderColor: '#2a5298',
                    backgroundColor: 'rgba(42, 82, 152, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#2a5298',
                    pointBorderColor: 'white',
                    pointBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        color: '#666'
                    },
                    grid: {
                        color: '#f3f4f6'
                    }
                },
                x: {
                    ticks: {
                        color: '#666'
                    },
                    grid: {
                        color: '#f3f4f6'
                    }
                }
            }
        }
    });
}

// Attach event listeners to filter dropdowns
function attachEventListeners() {
    document.getElementById('typeFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
    });

    document.getElementById('maturityFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
    });

    document.getElementById('liquidityFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
    });

    document.getElementById('signalFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
    });
}

// Simulate market updates every 30 seconds
function simulateMarketTicks() {
    // Update timestamp
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('lastUpdate').textContent = `Updated: ${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${hours}:${minutes} MSK`;

    // Flash update animation on 2-3 random rows
    const rows = document.querySelectorAll('.bonds-table tbody tr');
    if (rows.length > 0) {
        const numFlashes = Math.min(3, Math.ceil(Math.random() * 3));
        for (let i = 0; i < numFlashes; i++) {
            const randomIndex = Math.floor(Math.random() * rows.length);
            rows[randomIndex].classList.add('flash-update');
            setTimeout(() => rows[randomIndex].classList.remove('flash-update'), 600);
        }
    }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
