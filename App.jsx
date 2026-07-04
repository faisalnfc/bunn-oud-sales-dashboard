import React, { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot,
} from "recharts";
import {
  ShoppingBag, Receipt, Percent, ArrowUpRight, ArrowDownRight,
  ChevronDown, Truck, Clock, XCircle, Search, AlertTriangle, Coins,
} from "lucide-react";

// ---------------------------------------------------------------------------
// MOCK DATA — "Bunn & Oud": specialty coffee, brewing gear & oud fragrances
// ---------------------------------------------------------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CATEGORIES = ["Coffee & Brewing", "Fragrance & Oud", "Home & Lifestyle"];

// Feb (index 1) carries a deliberate dip across revenue + orders to reflect
// a global supply chain delay, while visitor traffic stays roughly flat —
// i.e. demand held up but fulfillment couldn't keep pace.
const REVENUE_BY_CATEGORY = {
  "Coffee & Brewing": [42, 26, 40, 52, 58, 61, 65, 70, 68, 75, 82, 90],
  "Fragrance & Oud": [30, 16, 32, 35, 33, 38, 40, 42, 45, 48, 50, 55],
  "Home & Lifestyle": [20, 13, 25, 24, 28, 30, 29, 33, 35, 34, 38, 40],
};

const ORDERS_BY_CATEGORY = {
  "Coffee & Brewing": [320, 198, 310, 380, 410, 430, 450, 470, 460, 500, 540, 580],
  "Fragrance & Oud": [500, 292, 520, 540, 530, 560, 580, 600, 620, 640, 660, 700],
  "Home & Lifestyle": [210, 128, 230, 225, 240, 250, 245, 260, 270, 265, 280, 300],
};

const VISITORS_BY_CATEGORY = {
  "Coffee & Brewing": [9000, 8800, 9200, 10500, 11200, 11800, 12000, 12500, 12300, 13000, 13800, 14500],
  "Fragrance & Oud": [14000, 13600, 14200, 14500, 14300, 14800, 15000, 15300, 15600, 15900, 16200, 17000],
  "Home & Lifestyle": [6000, 5900, 6400, 6300, 6600, 6800, 6700, 7000, 7200, 7100, 7300, 7600],
};

const PRODUCTS_BY_CATEGORY = {
  "Coffee & Brewing": [
    { name: "Specialty Coffee Beans", weight: 0.28 },
    { name: "V60 Brewing Kit", weight: 0.24 },
    { name: "Smart Coffee Scale", weight: 0.20 },
    { name: "Pour-Over Kettle", weight: 0.16 },
    { name: "Ceramic Coffee Dripper", weight: 0.12 },
  ],
  "Fragrance & Oud": [
    { name: "Premium Oud Perfume", weight: 0.30 },
    { name: "Bakhoor Incense Set", weight: 0.23 },
    { name: "Oud Attar Rollerball", weight: 0.19 },
    { name: "Musk Perfume Oil", weight: 0.16 },
    { name: "Oud Wood Diffuser", weight: 0.12 },
  ],
  "Home & Lifestyle": [
    { name: "Arabic Coffee Dallah Set", weight: 0.27 },
    { name: "Marble Serving Tray", weight: 0.23 },
    { name: "Majlis Cushion Cover", weight: 0.20 },
    { name: "Scented Candle Collection", weight: 0.17 },
    { name: "Brass Incense Burner", weight: 0.13 },
  ],
};

// Regional sales split — Central (Riyadh), Western (Jeddah/Makkah), Eastern (Dammam/Khobar)
const REGION_MIX = {
  "Coffee & Brewing": { "Central Region": 46, "Western Region": 32, "Eastern Region": 22 },
  "Fragrance & Oud": { "Central Region": 38, "Western Region": 41, "Eastern Region": 21 },
  "Home & Lifestyle": { "Central Region": 49, "Western Region": 29, "Eastern Region": 22 },
};

const REGION_COLORS = {
  "Central Region": "#34d399",  // mint
  "Western Region": "#f5b942",  // gold
  "Eastern Region": "#a78bfa",  // elegant purple
};

const TRANSACTIONS = [
  { id: "ORD-10482", customer: "Layla Haddad", category: "Coffee & Brewing", date: "Jun 28, 2026", amount: 249.99, status: "Shipped" },
  { id: "ORD-10481", customer: "Omar Al-Fahad", category: "Fragrance & Oud", date: "Jun 28, 2026", amount: 389.50, status: "Pending" },
  { id: "ORD-10480", customer: "Noura Al-Sayed", category: "Home & Lifestyle", date: "Jun 27, 2026", amount: 134.00, status: "Shipped" },
  { id: "ORD-10479", customer: "Yusuf Karam", category: "Coffee & Brewing", date: "Jun 27, 2026", amount: 599.00, status: "Shipped" },
  { id: "ORD-10478", customer: "Dana Qureshi", category: "Fragrance & Oud", date: "Jun 26, 2026", amount: 162.25, status: "Cancelled" },
  { id: "ORD-10477", customer: "Khalid Marzouq", category: "Home & Lifestyle", date: "Jun 26, 2026", amount: 78.90, status: "Pending" },
  { id: "ORD-10476", customer: "Rima Nasser", category: "Coffee & Brewing", date: "Jun 25, 2026", amount: 129.99, status: "Shipped" },
  { id: "ORD-10475", customer: "Tariq Zaidan", category: "Fragrance & Oud", date: "Jun 25, 2026", amount: 410.00, status: "Shipped" },
  { id: "ORD-10474", customer: "Salma Idris", category: "Home & Lifestyle", date: "Jun 24, 2026", amount: 45.00, status: "Cancelled" },
  { id: "ORD-10473", customer: "Fahad Bassam", category: "Coffee & Brewing", date: "Jun 24, 2026", amount: 349.00, status: "Pending" },
];

const TIME_RANGES = ["Last 30 Days", "This Quarter", "This Year"];
const CATEGORY_FILTERS = ["All", ...CATEGORIES];

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------

function sumArrays(...arrays) {
  return arrays[0].map((_, i) => arrays.reduce((sum, arr) => sum + arr[i], 0));
}

function sliceForRange(arr, range) {
  if (range === "This Year") return arr.slice(0, 12);
  if (range === "This Quarter") return arr.slice(9, 12);
  const lastMonth = arr[11];
  const weekMultipliers = [0.42, 0.51, 0.47, 0.53];
  return weekMultipliers.map((m) => Math.round(lastMonth * m * 10) / 10);
}

function labelsForRange(range) {
  if (range === "This Year") return MONTHS;
  if (range === "This Quarter") return MONTHS.slice(9, 12);
  return ["Week 1", "Week 2", "Week 3", "Week 4"];
}

function fmtCurrency(n, compact = false) {
  if (compact) {
    return `SAR ${n >= 1000 ? (n / 1000).toFixed(1) + "k" : n.toFixed(0)}`;
  }
  return `SAR ${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function fmtNumber(n) {
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

const STATUS_STYLES = {
  Shipped: { icon: Truck, text: "text-emerald-400", bg: "bg-emerald-400/10", ring: "ring-emerald-400/20" },
  Pending: { icon: Clock, text: "text-amber-400", bg: "bg-amber-400/10", ring: "ring-amber-400/20" },
  Cancelled: { icon: XCircle, text: "text-rose-400", bg: "bg-rose-400/10", ring: "ring-rose-400/20" },
};

// ---------------------------------------------------------------------------
// SPARKLINE
// ---------------------------------------------------------------------------

function Sparkline({ data, positive }) {
  const w = 100;
  const h = 32;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(" ");
  const color = positive ? "#34d399" : "#fb7185";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// KPI CARD
// ---------------------------------------------------------------------------

function KpiCard({ icon: Icon, label, value, delta, trendData, accent }) {
  const positive = delta >= 0;
  return (
    <div className="relative bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 overflow-hidden transition-all duration-300 hover:border-zinc-700 hover:bg-zinc-900/80">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 rounded-lg ${accent.bgSoft}`}>
          <Icon className={`w-4 h-4 ${accent.text}`} />
        </div>
        <div className={`flex items-center gap-0.5 text-xs font-mono font-medium px-2 py-1 rounded-full ${positive ? "text-emerald-400 bg-emerald-400/10" : "text-rose-400 bg-rose-400/10"}`}>
          {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(delta).toFixed(1)}%
        </div>
      </div>
      <p className="text-xs uppercase tracking-wider text-zinc-500 mb-1">{label}</p>
      <p className="text-2xl font-mono font-semibold text-zinc-100 tabular-nums mb-3 transition-all duration-300">{value}</p>
      <Sparkline data={trendData} positive={positive} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// CUSTOM TOOLTIP
// ---------------------------------------------------------------------------

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs text-zinc-400 mb-1 font-mono">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-mono font-medium" style={{ color: p.color || p.fill }}>
          {p.name}: {typeof p.value === "number" ? fmtCurrency(p.value * 1000, true) : p.value}
        </p>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// MAIN DASHBOARD
// ---------------------------------------------------------------------------

export default function EcommerceDashboard() {
  const [timeRange, setTimeRange] = useState("This Year");
  const [category, setCategory] = useState("All");

  const derived = useMemo(() => {
    const revenueSeries = category === "All"
      ? sumArrays(...CATEGORIES.map((c) => REVENUE_BY_CATEGORY[c]))
      : REVENUE_BY_CATEGORY[category];
    const ordersSeries = category === "All"
      ? sumArrays(...CATEGORIES.map((c) => ORDERS_BY_CATEGORY[c]))
      : ORDERS_BY_CATEGORY[category];
    const visitorsSeries = category === "All"
      ? sumArrays(...CATEGORIES.map((c) => VISITORS_BY_CATEGORY[c]))
      : VISITORS_BY_CATEGORY[category];

    const revRange = sliceForRange(revenueSeries, timeRange);
    const ordRange = sliceForRange(ordersSeries, timeRange);
    const visRange = sliceForRange(visitorsSeries, timeRange);
    const labels = labelsForRange(timeRange);

    const totalRevenue = revRange.reduce((a, b) => a + b, 0) * 1000;
    const totalOrders = Math.round(ordRange.reduce((a, b) => a + b, 0));
    const totalVisitors = Math.round(visRange.reduce((a, b) => a + b, 0));
    const aov = totalRevenue / totalOrders;
    const conversionRate = (totalOrders / totalVisitors) * 100;

    let prevRevenue, prevOrders, prevAov, prevConversion;
    if (timeRange === "This Year") {
      prevRevenue = totalRevenue * 0.88;
      prevOrders = totalOrders * 0.9;
      prevAov = prevRevenue / prevOrders;
      prevConversion = conversionRate * 0.94;
    } else if (timeRange === "This Quarter") {
      const prevRevArr = sliceForRange(revenueSeries, "This Year").slice(6, 9);
      const prevOrdArr = sliceForRange(ordersSeries, "This Year").slice(6, 9);
      const prevVisArr = sliceForRange(visitorsSeries, "This Year").slice(6, 9);
      prevRevenue = prevRevArr.reduce((a, b) => a + b, 0) * 1000;
      prevOrders = prevOrdArr.reduce((a, b) => a + b, 0);
      prevAov = prevRevenue / prevOrders;
      prevConversion = (prevOrders / prevVisArr.reduce((a, b) => a + b, 0)) * 100;
    } else {
      prevRevenue = totalRevenue * 0.93;
      prevOrders = totalOrders * 0.95;
      prevAov = prevRevenue / prevOrders;
      prevConversion = conversionRate * 0.97;
    }

    const revenueDelta = ((totalRevenue - prevRevenue) / prevRevenue) * 100;
    const ordersDelta = ((totalOrders - prevOrders) / prevOrders) * 100;
    const aovDelta = ((aov - prevAov) / prevAov) * 100;
    const conversionDelta = ((conversionRate - prevConversion) / prevConversion) * 100;

    const chartData = labels.map((label, i) => ({ label, revenue: revRange[i] }));
    const febPoint = chartData.find((d) => d.label === "Feb");
    const showFebNote = timeRange === "This Year" && !!febPoint;

    let barData;
    if (category === "All") {
      barData = CATEGORIES.map((c) => {
        const series = sliceForRange(REVENUE_BY_CATEGORY[c], timeRange);
        return { name: c, revenue: Math.round(series.reduce((a, b) => a + b, 0)) };
      }).sort((a, b) => b.revenue - a.revenue);
    } else {
      const catTotal = revRange.reduce((a, b) => a + b, 0);
      barData = PRODUCTS_BY_CATEGORY[category]
        .map((p) => ({ name: p.name, revenue: Math.round(catTotal * p.weight) }))
        .sort((a, b) => b.revenue - a.revenue);
    }

    let regionData;
    if (category === "All") {
      const catTotals = CATEGORIES.map((c) => sliceForRange(REVENUE_BY_CATEGORY[c], timeRange).reduce((a, b) => a + b, 0));
      const grandTotal = catTotals.reduce((a, b) => a + b, 0);
      const regionKeys = Object.keys(REGION_MIX["Coffee & Brewing"]);
      regionData = regionKeys.map((key) => {
        const value = CATEGORIES.reduce((sum, c, idx) => sum + (REGION_MIX[c][key] * (catTotals[idx] / grandTotal)), 0);
        return { name: key, value: Math.round(value * 10) / 10 };
      });
    } else {
      regionData = Object.entries(REGION_MIX[category]).map(([name, value]) => ({ name, value }));
    }

    const filteredTransactions = category === "All"
      ? TRANSACTIONS
      : TRANSACTIONS.filter((t) => t.category === category);

    return {
      totalRevenue, totalOrders, aov, conversionRate,
      revenueDelta, ordersDelta, aovDelta, conversionDelta,
      chartData, barData, regionData, filteredTransactions,
      febPoint, showFebNote,
      revenueTrendMini: revRange,
      ordersTrendMini: ordRange,
      aovTrendMini: revRange.map((r, i) => (r * 1000) / (ordRange[i] || 1)),
      conversionTrendMini: ordRange.map((o, i) => (o / (visRange[i] || 1)) * 100),
    };
  }, [timeRange, category]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">Live</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">Bunn &amp; Oud — Sales Dashboard</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Specialty coffee, brewing gear &amp; oud fragrances across Saudi Arabia</p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="appearance-none bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg pl-3 pr-9 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400/50 cursor-pointer hover:border-zinc-700 transition-colors"
              >
                {TIME_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg pl-3 pr-9 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400/50 focus:border-violet-400/50 cursor-pointer hover:border-zinc-700 transition-colors"
              >
                {CATEGORY_FILTERS.map((c) => <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          icon={Coins}
          label="Total Revenue"
          value={fmtCurrency(derived.totalRevenue)}
          delta={derived.revenueDelta}
          trendData={derived.revenueTrendMini}
          accent={{ text: "text-emerald-400", bgSoft: "bg-emerald-400/10" }}
        />
        <KpiCard
          icon={ShoppingBag}
          label="Total Orders"
          value={fmtNumber(derived.totalOrders)}
          delta={derived.ordersDelta}
          trendData={derived.ordersTrendMini}
          accent={{ text: "text-amber-400", bgSoft: "bg-amber-400/10" }}
        />
        <KpiCard
          icon={Receipt}
          label="Average Order Value"
          value={fmtCurrency(derived.aov)}
          delta={derived.aovDelta}
          trendData={derived.aovTrendMini}
          accent={{ text: "text-violet-400", bgSoft: "bg-violet-400/10" }}
        />
        <KpiCard
          icon={Percent}
          label="Conversion Rate"
          value={`${derived.conversionRate.toFixed(2)}%`}
          delta={derived.conversionDelta}
          trendData={derived.conversionTrendMini}
          accent={{ text: "text-teal-300", bgSoft: "bg-teal-300/10" }}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Revenue Trend - Area Chart */}
        <div className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 transition-all duration-300">
          <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-medium text-zinc-200">Revenue Trend</h2>
              <p className="text-xs text-zinc-500">{timeRange} · {category === "All" ? "All Categories" : category}</p>
            </div>
            {derived.showFebNote && (
              <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full px-2.5 py-1">
                <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                <span>Note: Feb drop due to global supply chain delay</span>
              </div>
            )}
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={derived.chartData} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `SAR ${v}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#34d399" strokeWidth={2} fill="url(#revGradient)" isAnimationActive animationDuration={500} />
              {derived.showFebNote && (
                <ReferenceDot
                  x="Feb"
                  y={derived.febPoint.revenue}
                  r={5}
                  fill="#f5b942"
                  stroke="#18181b"
                  strokeWidth={2}
                  isFront
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Regional Sales - Donut Chart */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 transition-all duration-300">
          <h2 className="text-sm font-medium text-zinc-200 mb-1">Sales by Region</h2>
          <p className="text-xs text-zinc-500 mb-2">Central, Western &amp; Eastern Saudi Arabia</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={derived.regionData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={2}
                isAnimationActive
                animationDuration={500}
              >
                {derived.regionData.map((entry, i) => (
                  <Cell key={i} fill={REGION_COLORS[entry.name]} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const p = payload[0];
                  return (
                    <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 shadow-xl">
                      <p className="text-sm font-mono font-medium" style={{ color: p.payload.fill }}>
                        {p.name}: {p.value.toFixed(1)}%
                      </p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-1 gap-y-1.5 mt-2">
            {derived.regionData.map((c) => (
              <div key={c.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: REGION_COLORS[c.name] }} />
                <span className="text-zinc-400 truncate">{c.name}</span>
                <span className="text-zinc-300 font-mono ml-auto">{c.value.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart - Top Categories / Products */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 mb-6 transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-medium text-zinc-200">
              {category === "All" ? "Top-Performing Categories" : `Top Products — ${category}`}
            </h2>
            <p className="text-xs text-zinc-500">Ranked by revenue, {timeRange.toLowerCase()}</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={derived.barData} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
            <XAxis type="number" stroke="#71717a" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `SAR ${v}k`} />
            <YAxis type="category" dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} width={160} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "#27272a", opacity: 0.4 }} />
            <Bar dataKey="revenue" name="Revenue" fill="#f5b942" radius={[0, 6, 6, 0]} isAnimationActive animationDuration={500} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-medium text-zinc-200">Recent Transactions</h2>
            <p className="text-xs text-zinc-500">{derived.filteredTransactions.length} orders shown</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-zinc-500 bg-zinc-950/60 border border-zinc-800 rounded-lg px-3 py-1.5">
            <Search className="w-3.5 h-3.5" />
            <span className="text-xs">Search orders…</span>
          </div>
        </div>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500">Order ID</th>
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500">Customer</th>
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500">Category</th>
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500">Date</th>
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500 text-right">Amount</th>
                <th className="px-5 py-2 text-xs font-medium uppercase tracking-wider text-zinc-500 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {derived.filteredTransactions.map((t) => {
                const s = STATUS_STYLES[t.status];
                const StatusIcon = s.icon;
                return (
                  <tr key={t.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-zinc-400">{t.id}</td>
                    <td className="px-5 py-3 text-zinc-200">{t.customer}</td>
                    <td className="px-5 py-3 text-zinc-400">{t.category}</td>
                    <td className="px-5 py-3 text-zinc-500">{t.date}</td>
                    <td className="px-5 py-3 text-right font-mono text-zinc-200">{fmtCurrency(t.amount)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${s.text} ${s.bg} ${s.ring}`}>
                          <StatusIcon className="w-3 h-3" />
                          {t.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {derived.filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-zinc-500 text-sm">
                    No transactions for this filter combination.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
