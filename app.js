// Global state
let bondsData = [];
let timeseriesData = {};
let summaryData = {};
let filteredBonds = [];       // Final: sorted + sliced to top 10
let filteredBondsAll = [];    // All matching bonds (before slicing)
let selectedBond = null;
let chartInstance = null;
let currentSort = { col: 'score', dir: 'desc' };

// Theme management
function getStoredTheme() {
    return localStorage.getItem('theme');
}

function setStoredTheme(theme) {
    localStorage.setItem('theme', theme);
}

function isDarkTheme() {
    return document.documentElement.classList.contains('dark-theme');
}

function applyTheme(dark) {
    if (dark) {
        document.documentElement.classList.add('dark-theme');
    } else {
        document.documentElement.classList.remove('dark-theme');
    }
    updateThemeIcon();
    updateChartTheme();
}

function toggleTheme() {
    const newDark = !isDarkTheme();
    applyTheme(newDark);
    setStoredTheme(newDark ? 'dark' : 'light');
}

function updateThemeIcon() {
    const icon = document.querySelector('.theme-icon');
    if (icon) {
        icon.textContent = isDarkTheme() ? '◑' : '◐';
    }
}

function initTheme() {
    const stored = getStoredTheme();
    if (stored) {
        applyTheme(stored === 'dark');
        return;
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark);
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!getStoredTheme()) {
        applyTheme(e.matches);
    }
});

// Initialize the app
async function init() {
    initTheme();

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

// Filter bonds based on dropdown selections and search
function filterBonds() {
    const typeFilter = document.getElementById('typeFilter').value;
    const maturityFilter = document.getElementById('maturityFilter').value;
    const liquidityFilter = document.getElementById('liquidityFilter').value;
    const signalFilter = document.getElementById('signalFilter').value;
    const searchValue = document.getElementById('searchInput')?.value?.trim().toLowerCase() || '';

    // First: collect all matching bonds
    filteredBondsAll = bondsData.filter(bond => {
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
            if (liquidityFilter === 'Высокая' && bond.liquidity !== 'Высокая') return false;
            if (liquidityFilter === 'Средняя' && bond.liquidity === 'Низкая') return false;
        }

        // Signal filter
        if (signalFilter && bond.signal !== signalFilter) return false;

        // Search filter
        if (searchValue) {
            const matchesTicker = bond.ticker.toLowerCase().includes(searchValue);
            const matchesIssuer = bond.issuer.toLowerCase().includes(searchValue);
            if (!matchesTicker && !matchesIssuer) return false;
        }

        return true;
    });

    // Apply current sort to all matching bonds
    applySort(filteredBondsAll);

    // Keep top 10 for display
    filteredBonds = filteredBondsAll.slice(0, 10);
}

// Apply current sort to bonds array
function applySort(bonds) {
    bonds.sort((a, b) => {
        let valA, valB;
        if (currentSort.col === 'score') {
            valA = a.score;
            valB = b.score;
        } else if (currentSort.col === 'ytm') {
            valA = a.ytm;
            valB = b.ytm;
        } else {
            return 0;
        }
        return currentSort.dir === 'desc' ? valB - valA : valA - valB;
    });
}

// Update sort indicator icons
function updateSortIcons() {
    const sortYtm = document.getElementById('sort-ytm');
    const sortScore = document.getElementById('sort-score');
    if (sortYtm) sortYtm.textContent = currentSort.col === 'ytm' ? (currentSort.dir === 'desc' ? '↓' : '↑') : '↕';
    if (sortScore) sortScore.textContent = currentSort.col === 'score' ? (currentSort.dir === 'desc' ? '↓' : '↑') : '↕';
}

// Render bonds table
function renderTable(bonds) {
    const tbody = document.getElementById('bondsTableBody');
    const emptyState = document.getElementById('emptyState');
    const tableCount = document.getElementById('tableCount');
    tbody.innerHTML = '';

    // Handle empty state
    if (bonds.length === 0) {
        emptyState.style.display = 'flex';
        tableCount.textContent = '';
        return;
    }

    emptyState.style.display = 'none';
    const total = filteredBondsAll.length;
    tableCount.textContent = total > 10 ? `Top 10 of ${total}` : `${bonds.length} bond${bonds.length !== 1 ? 's' : ''}`;

    bonds.forEach((bond, index) => {
        const row = document.createElement('tr');
        if (selectedBond && selectedBond.ticker === bond.ticker) {
            row.classList.add('selected');
        }

        // Cell 0: Issuer
        const tdIssuer = row.insertCell();
        tdIssuer.textContent = bond.issuer;
        tdIssuer.title = bond.issuer;

        // Cell 1: Type badge
        const tdType = row.insertCell();
        const typeClassMap = {
            'корпоративные': 'corporate',
            'офз': 'ofz',
            'муниципальные': 'municipal'
        };
        const typeAbbrevMap = {
            'корпоративные': 'Корп.',
            'офз': 'ОФЗ',
            'муниципальные': 'Мун.'
        };
        const typeClass = typeClassMap[bond.type.toLowerCase()] || bond.type.toLowerCase();
        const typeAbbrev = typeAbbrevMap[bond.type.toLowerCase()] || bond.type;
        tdType.innerHTML = `<span class="type-badge type-${typeClass}">${typeAbbrev}</span>`;

        // Cell 2: YTM
        const tdYtm = row.insertCell();
        tdYtm.className = 'cell-ytm';
        tdYtm.textContent = `${bond.ytm.toFixed(2)}%`;

        // Cell 3: Liquidity badge
        const tdLiq = row.insertCell();
        const liquidityClassMap = {
            'высокая': 'high',
            'средняя': 'medium',
            'низкая': 'low'
        };
        const liquidityClass = liquidityClassMap[bond.liquidity.toLowerCase()] || bond.liquidity.toLowerCase();
        tdLiq.innerHTML = `<span class="liquidity-badge liquidity-${liquidityClass}">${bond.liquidity}</span>`;

        // Cell 4: Signal
        const tdSignal = row.insertCell();
        tdSignal.className = 'cell-signal';
        tdSignal.textContent = bond.signal;
        tdSignal.title = bond.signal;

        // Cell 5: Score
        const tdScore = row.insertCell();
        const scoreSpan = document.createElement('span');
        scoreSpan.className = 'score-pill';
        scoreSpan.textContent = bond.score;
        scoreSpan.title = getScoreTooltip(bond.score);
        if (bond.score >= 85) {
            scoreSpan.classList.add('score-high');
        } else if (bond.score >= 70) {
            scoreSpan.classList.add('score-medium');
        } else {
            scoreSpan.classList.add('score-low');
        }
        tdScore.appendChild(scoreSpan);

        row.addEventListener('click', () => {
            document.querySelectorAll('.bonds-table tbody tr').forEach(r => r.classList.remove('selected'));
            row.classList.add('selected');
            selectedBond = bond;
            renderDetailPanel(bond);
            renderChart(bond.ticker);
        });

        tbody.appendChild(row);
    });

    updateSortIcons();
}

// Score tooltip helper
function getScoreTooltip(score) {
    if (score >= 85) return 'Strong candidate for review';
    if (score >= 70) return 'Interesting candidate';
    if (score >= 50) return 'Watchlist';
    return 'Low priority';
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
    document.getElementById('detailDuration').textContent = `${bond.duration.toFixed(2)}y`;
    document.getElementById('detailMaturity').textContent = formatDate(bond.maturityDate);
    document.getElementById('detailLiquidity').textContent = bond.liquidity;
    document.getElementById('detailRelativeValue').textContent = bond.relativeValue;

    // Score with dynamic styling
    const scoreEl = document.getElementById('detailScore');
    scoreEl.textContent = bond.score;
    scoreEl.title = getScoreTooltip(bond.score);
    scoreEl.className = 'score-badge';
    if (bond.score >= 85) {
        scoreEl.classList.add('score-high');
    } else if (scoreEl.textContent >= 70) {
        scoreEl.classList.add('score-medium');
    } else {
        scoreEl.classList.add('score-low');
    }

    // Investment note
    document.getElementById('detailNote').textContent = bond.note;

    // Key reason and next step bullets
    const bulletsContainer = document.getElementById('noteBullets');
    if (bond.keyReason || bond.nextStep) {
        bulletsContainer.style.display = 'block';
        if (bond.keyReason) {
            document.getElementById('noteKeyReason').textContent = bond.keyReason;
            document.getElementById('noteKeyReason').closest('.note-bullet-row').style.display = 'flex';
        } else {
            document.getElementById('noteKeyReason').closest('.note-bullet-row').style.display = 'none';
        }
        if (bond.nextStep) {
            document.getElementById('noteNextStep').textContent = bond.nextStep;
            document.getElementById('noteNextStep').closest('.note-bullet-row').style.display = 'flex';
        } else {
            document.getElementById('noteNextStep').closest('.note-bullet-row').style.display = 'none';
        }
    } else {
        bulletsContainer.style.display = 'none';
    }
}

// Format date to human-readable string
function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Render Chart.js line chart for timeseries data
function renderChart(ticker) {
    const data = timeseriesData[ticker];
    const chartContainer = document.getElementById('chartContainer');
    const chartEmpty = document.getElementById('chartEmpty');

    if (!data || data.length === 0) {
        // Show empty state
        if (chartContainer) chartContainer.style.display = 'none';
        if (chartEmpty) chartEmpty.style.display = 'block';
        // Destroy existing chart if any
        if (chartInstance) {
            chartInstance.destroy();
            chartInstance = null;
        }
        return;
    }

    // Show chart, hide empty state
    if (chartContainer) chartContainer.style.display = 'block';
    if (chartEmpty) chartEmpty.style.display = 'none';

    const ctx = document.getElementById('detailChart').getContext('2d');

    // Destroy existing chart if present
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Extract dates and prices for the chart
    const labels = data.map(d => d.date);
    const prices = data.map(d => d.price);

    const chartColors = getChartColors();
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, chartColors.gradientStart);
    gradient.addColorStop(1, chartColors.gradientEnd);

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Price',
                    data: prices,
                    borderColor: chartColors.border,
                    backgroundColor: gradient,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: chartColors.border,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 5
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: chartColors.tooltipBg,
                    titleFont: { family: "'Outfit', sans-serif", size: 12 },
                    bodyFont: { family: "'Outfit', sans-serif", size: 12 },
                    padding: 10,
                    cornerRadius: 6,
                    callbacks: {
                        title: (items) => items[0]?.label || '',
                        label: (item) => `Price: ${item.parsed.y.toFixed(2)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        color: chartColors.ticks,
                        font: { size: 10 }
                    },
                    grid: {
                        color: chartColors.grid,
                        drawBorder: false
                    }
                },
                x: {
                    ticks: {
                        color: chartColors.ticks,
                        font: { size: 10 },
                        maxTicksLimit: 6
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function getChartColors() {
    const dark = isDarkTheme();
    return {
        border: dark ? '#60a5fa' : '#2a5298',
        gradientStart: dark ? 'rgba(96, 165, 250, 0.25)' : 'rgba(42, 82, 152, 0.25)',
        gradientEnd: dark ? 'rgba(96, 165, 250, 0.02)' : 'rgba(42, 82, 152, 0.02)',
        tooltipBg: dark ? 'rgba(20, 20, 30, 0.95)' : 'rgba(30, 30, 50, 0.9)',
        ticks: dark ? '#8b8fa3' : '#9ca3af',
        grid: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)'
    };
}

function updateChartTheme() {
    if (chartInstance) {
        const chartColors = getChartColors();
        chartInstance.options.scales.y.ticks.color = chartColors.ticks;
        chartInstance.options.scales.y.grid.color = chartColors.grid;
        chartInstance.options.scales.x.ticks.color = chartColors.ticks;
        chartInstance.options.plugins.tooltip.backgroundColor = chartColors.tooltipBg;
        chartInstance.data.datasets[0].borderColor = chartColors.border;
        chartInstance.data.datasets[0].pointBackgroundColor = chartColors.border;

        const ctx = document.getElementById('detailChart').getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, chartColors.gradientStart);
        gradient.addColorStop(1, chartColors.gradientEnd);
        chartInstance.data.datasets[0].backgroundColor = gradient;

        chartInstance.update();
    }
}

// Attach event listeners
function attachEventListeners() {
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Filter dropdowns
    document.getElementById('typeFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
        if (filteredBonds.length > 0) {
            selectedBond = filteredBonds[0];
            renderDetailPanel(selectedBond);
            renderChart(selectedBond.ticker);
        }
    });

    document.getElementById('maturityFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
        if (filteredBonds.length > 0) {
            selectedBond = filteredBonds[0];
            renderDetailPanel(selectedBond);
            renderChart(selectedBond.ticker);
        }
    });

    document.getElementById('liquidityFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
        if (filteredBonds.length > 0) {
            selectedBond = filteredBonds[0];
            renderDetailPanel(selectedBond);
            renderChart(selectedBond.ticker);
        }
    });

    document.getElementById('signalFilter').addEventListener('change', () => {
        filterBonds();
        renderTable(filteredBonds);
        if (filteredBonds.length > 0) {
            selectedBond = filteredBonds[0];
            renderDetailPanel(selectedBond);
            renderChart(selectedBond.ticker);
        }
    });

    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                filterBonds();
                renderTable(filteredBonds);
                if (filteredBonds.length > 0) {
                    selectedBond = filteredBonds[0];
                    renderDetailPanel(selectedBond);
                    renderChart(selectedBond.ticker);
                }
            }, 250);
        });
    }

    // Reset filters button
    const resetBtn = document.getElementById('resetFilters');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
    }

    // Sortable table headers
    const sortYtm = document.getElementById('sort-ytm');
    if (sortYtm) {
        sortYtm.closest('th').addEventListener('click', () => handleSort('ytm'));
        sortYtm.closest('th').style.cursor = 'pointer';
    }

    const sortScore = document.getElementById('sort-score');
    if (sortScore) {
        sortScore.closest('th').addEventListener('click', () => handleSort('score'));
        sortScore.closest('th').style.cursor = 'pointer';
    }

    // Copy investment note button
    const copyNoteBtn = document.getElementById('copyNoteBtn');
    if (copyNoteBtn) {
        copyNoteBtn.addEventListener('click', copyInvestmentNote);
    }
}

// Reset all filters
function resetFilters() {
    document.getElementById('typeFilter').value = '';
    document.getElementById('maturityFilter').value = '';
    document.getElementById('liquidityFilter').value = '';
    document.getElementById('signalFilter').value = '';

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';

    // Reset sort to default (score desc)
    currentSort = { col: 'score', dir: 'desc' };

    filterBonds();
    renderTable(filteredBonds);

    if (filteredBonds.length > 0) {
        selectedBond = filteredBonds[0];
        renderDetailPanel(selectedBond);
        renderChart(selectedBond.ticker);
    }
}

// Handle column sorting
function handleSort(col) {
    if (currentSort.col === col) {
        // Toggle direction
        currentSort.dir = currentSort.dir === 'desc' ? 'asc' : 'desc';
    } else {
        currentSort = { col, dir: 'desc' };
    }

    // Re-apply sort to full filtered set and re-slice
    applySort(filteredBondsAll);
    filteredBonds = filteredBondsAll.slice(0, 10);
    renderTable(filteredBonds);
}

// Copy investment note to clipboard
async function copyInvestmentNote() {
    if (!selectedBond) return;

    const note = selectedBond.note || '';
    let textToCopy = `Bond: ${selectedBond.ticker} — ${selectedBond.issuer}\n\n`;
    textToCopy += `Why this bond is on the radar:\n${note}\n\n`;
    if (selectedBond.keyReason) {
        textToCopy += `Key reason: ${selectedBond.keyReason}\n`;
    }
    if (selectedBond.nextStep) {
        textToCopy += `What to check next: ${selectedBond.nextStep}\n`;
    }

    try {
        await navigator.clipboard.writeText(textToCopy);
        const btn = document.getElementById('copyNoteBtn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
        }, 2000);
    } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);

        const btn = document.getElementById('copyNoteBtn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Copied!';
        setTimeout(() => { btn.textContent = originalText; }, 2000);
    }
}

// Simulate market updates every 30 seconds
function simulateMarketTicks() {
    // Update timestamp
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('lastUpdate').textContent = `Updated: ${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${hours}:${minutes}:${seconds} MSK · Demo snapshot`;

    // Flash update animation on 2-3 random rows
    const rows = document.querySelectorAll('.bonds-table tbody tr');
    if (rows.length > 0) {
        const numFlashes = Math.min(3, Math.ceil(Math.random() * 3));
        for (let i = 0; i < numFlashes; i++) {
            const randomIndex = Math.floor(Math.random() * rows.length);
            rows[randomIndex].classList.add('flash-update');
            setTimeout(() => rows[randomIndex].classList.remove('flash-update'), 800);
        }
    }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
