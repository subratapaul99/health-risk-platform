import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function TrendChart({ history }) {
  if (!history || history.length < 2) {
    return (
      <div className="empty-state">
        Submit at least two assessments to see a risk trend over time.
      </div>
    );
  }

  const data = history.map((h, i) => ({
    label: `#${i + 1}`,
    risk: Math.round(h.risk_score * 100),
    date: new Date(h.created_at).toLocaleDateString(),
  }));

  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4353ff" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#4353ff" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 4" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 12, fill: "var(--ink-muted)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: "var(--ink-muted)" }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="4 4" />
        <Tooltip
          formatter={(value) => [`${value}%`, "Risk score"]}
          labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label}
          contentStyle={{
            fontSize: 13,
            borderRadius: 10,
            border: "1px solid var(--hairline)",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
        />
        <Area
          type="monotone"
          dataKey="risk"
          stroke="#4353ff"
          strokeWidth={2.4}
          fill="url(#trendAreaGrad)"
          dot={{ r: 3.5, fill: "#4353ff", stroke: "#fff", strokeWidth: 1.5 }}
          activeDot={{ r: 5.5, fill: "#4353ff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
