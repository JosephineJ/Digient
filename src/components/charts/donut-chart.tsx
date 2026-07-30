"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatNumber } from "@/lib/utils";

interface Slice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({ data, height = 220 }: { data: Slice[]; height?: number }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex items-center gap-6">
      <ResponsiveContainer width={height} height={height}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="95%" paddingAngle={2} stroke="var(--card)" strokeWidth={2}>
            {data.map((slice, i) => (
              <Cell key={i} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            formatter={(value, name) => {
              const num = Number(value) || 0;
              return [`${formatNumber(num)} (${total ? ((num / total) * 100).toFixed(0) : 0}%)`, name];
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="flex-1 space-y-1.5">
        {data.map((slice) => (
          <li key={slice.label} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ background: slice.color }} />
              {slice.label}
            </span>
            <span className="font-medium text-foreground">{formatNumber(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
