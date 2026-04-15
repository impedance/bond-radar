# Bond Radar Demo - CLAUDE.md

## Обзор проекта

**Bond Radar Demo** — интерактивная веб-панель для мониторинга облигаций фиксированного дохода на русском рынке. Приложение помогает аналитикам быстро выявлять привлекательные облигации на основе комплексного анализа (yield-to-maturity, ликвидность, relative value). Демонстрирует концепцию быстрого поиска инвестиционных идей в секторе облигаций.

## Стек технологий

- **Frontend:** HTML5 + CSS3 (Glassmorphism design) + Vanilla JavaScript (ES6)
- **Визуализация:** Chart.js для исторических графиков цены/YTM
- **Дизайн:** CSS Grid/Flexbox, CSS Custom Properties, Google Fonts (Outfit)
- **Данные:** Статические JSON файлы (bonds, timeseries, market summary)
- **Запуск:** Локальный HTTP-сервер (Live Server или `npx http-server`)

## Структура проекта

```
bond-radar-demo/
├── index.html              # HTML5 структура (header, filters, table, detail panel)
├── styles.css              # Современный SaaS дизайн (glassmorphism, premium effects)
├── app.js                  # Основная логика (ES6 module)
└── data/
    ├── bonds.json          # 30-50 облигаций с параметрами (score, ytm, duration и т.д.)
    ├── bond_timeseries.json  # Исторические данные цены/YTM для каждого тикера
    └── market_summary.json   # KPI для хедера (bondsInUniverse, averageYtm, ideasFound)
```

## Ключевые компоненты UI

### 1. **Header**
- Заголовок "Bond Radar" + подзаголовок "Fixed-income opportunity monitor"
- Timestamp обновления: "Updated: 10:45 MSK · Demo snapshot"

### 2. **Market Snapshot (KPI Cards)**
- 4 карточки с ключевыми метриками:
  - Bonds in universe (количество облигаций в датасете)
  - Average YTM (средняя доходность)
  - Ideas found (облигации с высоким Score)
  - Liquid candidates (облигации с хорошей ликвидностью)

### 3. **Filters Bar**
- 4 выпадающих списка для фильтрации:
  - Bond Type (Corporate, OFZ, Municipal)
  - Maturity (сроки погашения)
  - Liquidity (High, Medium, Low)
  - Signal (категория привлекательности)

### 4. **Main Content (2-колоночный layout)**

#### Left Column: Top 10 Bonds Table
- Таблица с сортировкой по умолчанию (по Score, убывание)
- Колонки: Ticker, Issuer, Type, YTM, Liquidity, Signal, Score
- Score отображается с цветовой индикацией:
  - Teal: 85+ (Привлекательно)
  - Blue: 70-84 (Нейтрально)
  - Gray: <70 (Менее привлекательно)
- Sparkline для каждой строки (мини-график движения цены)
- Клик на строку выбирает облигацию

#### Right Column: Bond Detail Panel
- **Карточка с деталями:** Issuer, Ticker, Type, YTM, Duration, Liquidity, Relative Value, Radar Score
- **Chart контейнер:** Canvas для Chart.js визуализации исторической цены/YTM
- **Investment Note:** Текстовое описание причин привлекательности облигации

## Модули JavaScript (app.js)

### Инициализация
```javascript
document.addEventListener("DOMContentLoaded", init);
```

### Основные функции

| Функция | Описание |
|---------|---------|
| `init()` | Точка входа, загрузка данных, начальный рендер |
| `fetchData()` | Загрузка JSON файлов через fetch API |
| `renderMarketSummary(data)` | Обновление 4 KPI карточек и timestamp |
| `renderTable(bondsArray)` | Рендер таблицы топ-10 облигаций с sparklines |
| `renderDetailPanel(bond)` | Обновление правой панели с деталями облигации |
| `renderChart(ticker)` | Chart.js график цены/YTM для выбранной облигации |
| `filterBonds()` | Фильтрация по выпадающим спискам |
| `drawRowSparkline(canvas, data)` | Мини-график в строке таблицы |
| `simulateMarketTicks()` | Имитация динамических обновлений каждые 30 сек |
| `attachTableRowListeners()` | Click-обработчики для строк таблицы |

## Алгоритм работы

1. **На загрузке:**
   - Fetch трех JSON файлов (bonds, timeseries, market_summary)
   - renderMarketSummary() → заполнить KPI карточки
   - Отсортировать облигации по score (убывание)
   - renderTable(top 10) → вывести таблицу
   - renderDetailPanel(bonds[0]) → показать первую облигацию
   - renderChart(bonds[0].ticker) → нарисовать график
   - attachTableRowListeners() → установить listeners на клики

2. **На клик по строке таблицы:**
   - Выделить строку (`.selected` класс)
   - renderDetailPanel(clickedBond) → обновить правую панель
   - renderChart(clickedBond.ticker) → новый график

3. **На смену фильтра:**
   - filterBonds() → отфильтровать массив
   - renderTable(filtered top 10) → переотрисовать таблицу
   - resetDetailPanel() → очистить правую панель

4. **Каждые 30 сек (simulateMarketTicks):**
   - Обновить timestamp в хедере
   - Случайно изменить price/ytm одной облигации
   - Добавить `.flash-update` класс (анимация подсветки)

## Data Schema

### bonds.json
```json
{
  "ticker": "RU000A000001",
  "issuer": "Example Corp",
  "type": "Corporate|OFZ|Municipal",
  "ytm": 16.2,
  "duration": 2.4,
  "maturityDate": "2028-06-15",
  "liquidity": "High|Medium|Low",
  "priceChange": -0.8,
  "relativeValue": "Attractive vs peers",
  "signal": "Cheap vs peers",
  "score": 88,
  "peerSpreadBps": 85,
  "sparklineData": [97.5, 97.2, ...],
  "note": "Investment rationale text..."
}
```

### bond_timeseries.json
```json
{
  "RU000A000001": [
    { "date": "2026-04-01", "price": 97.8, "ytm": 15.4 },
    ...
  ]
}
```

### market_summary.json
```json
{
  "updatedAt": "2026-04-15 10:45 MSK",
  "bondsInUniverse": 42,
  "averageYtm": 15.8,
  "ideasFound": 12,
  "liquidCandidates": 7,
  "mode": "Demo snapshot"
}
```

## Дизайн система

| Property | Value | Применение |
|----------|-------|-----------|
| `--bg-primary` | `hsl(220, 20%, 97%)` | Основной фон |
| `--card-bg` | `rgba(255, 255, 255, 0.7)` | Карточки (glassmorphism) |
| `--text-main` | `hsl(220, 40%, 15%)` | Основной текст |
| `--accent` | `hsl(210, 100%, 50%)` | Ссылки, активные элементы |
| `--success` | `hsl(150, 80%, 35%)` | Положительные значения (Score тeal) |

Эффекты: `backdrop-filter: blur(10px)`, `box-shadow`, `transition` для плавных анимаций.

## Checklist реализации

- [ ] RFC-001: Папка структура, JSON файлы
- [ ] RFC-002: HTML разметка, CSS стили, layout
- [ ] RFC-003: Fetch данных, renderMarketSummary, renderTable, renderDetailPanel
- [ ] RFC-004: Интерактивность (table clicks, filters), Chart.js, динамические обновления
