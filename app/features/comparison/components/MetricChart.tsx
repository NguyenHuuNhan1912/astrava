import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { useFormatters } from "~/features/internationalization/hooks/use-formatters";
import { getPlanet } from "~/features/planets/data/planets";
import type { PlanetId } from "~/features/planets/types";
import { useReducedMotion } from "~/hooks/use-reduced-motion";

import type { Metric } from "../data/metrics";

/** One series, one hue (validated for the dark surface); hover lifts the bar. */
const BAR_COLOR = "#3b82f6";
const BAR_HOVER_COLOR = "#60a5fa";
const AXIS_INK = "#94a3b8";
const ROW_HEIGHT = 34;

interface MetricChartProps {
  metric: Metric;
  ids: readonly PlanetId[];
  logScale: boolean;
  note?: string;
}

interface Row {
  id: PlanetId;
  name: string;
  value: number;
}

function powersOfTen(min: number, max: number): number[] {
  const ticks: number[] = [];
  for (let exponent = Math.floor(Math.log10(min)); exponent <= Math.ceil(Math.log10(max)); exponent += 1) {
    const tick = Math.pow(10, exponent);
    if (tick >= min && tick <= max) ticks.push(tick);
  }
  return ticks;
}

export function MetricChart({ metric, ids, logScale, note }: MetricChartProps) {
  const { t } = useTranslation("planets");
  const f = useFormatters();
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState<PlanetId | null>(null);
  const useLog = logScale && metric.logEligible;

  const rows = useMemo<Row[]>(
    () => ids.map((id) => ({ id, name: t(`bodies.${id}.name`), value: metric.value(getPlanet(id)) })),
    [ids, metric, t],
  );

  const values = rows.map((row) => row.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const logDomain: [number, number] = [min / 2, max * 2];
  const logTicks = powersOfTen(logDomain[0], logDomain[1]);

  return (
    <figure className="flex flex-col gap-4 rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-display text-base font-medium text-white">{t(`stats.${metric.key}`)}</span>
        {useLog && <span className="text-[10px] tracking-wide text-muted-foreground uppercase">log₁₀</span>}
      </figcaption>
      <div style={{ height: rows.length * ROW_HEIGHT + 36 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
            barCategoryGap={8}
            onMouseLeave={() => setHovered(null)}
          >
            <CartesianGrid horizontal={false} stroke="rgb(255 255 255 / 0.06)" />
            <XAxis
              type="number"
              scale={useLog ? "log" : "auto"}
              domain={useLog ? logDomain : [(dataMin: number) => Math.min(0, dataMin), "auto"]}
              ticks={useLog && logTicks.length > 1 ? logTicks : undefined}
              allowDataOverflow={useLog}
              tickFormatter={(value: number) => metric.tick(value, f)}
              tick={{ fill: AXIS_INK, fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={84}
              tick={{ fill: "#e2e8f0", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "rgb(255 255 255 / 0.12)" }}
            />
            <Tooltip
              cursor={{ fill: "rgb(255 255 255 / 0.04)" }}
              content={({ active, label }) => {
                const row = active ? rows.find((candidate) => candidate.name === label) : undefined;
                if (!row) return null;
                return (
                  <div className="glass rounded-xl px-3 py-2 text-xs shadow-xl">
                    <p className="font-medium text-white">{row.name}</p>
                    <p className="text-muted-foreground tabular-nums">{metric.format(getPlanet(row.id), f)}</p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="value"
              radius={[0, 4, 4, 0]}
              maxBarSize={18}
              isAnimationActive={!reducedMotion}
              onMouseEnter={(_, index) => setHovered(rows[index]?.id ?? null)}
            >
              {rows.map((row) => (
                <Cell key={row.id} fill={hovered === row.id ? BAR_HOVER_COLOR : BAR_COLOR} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {note && <p className="text-xs leading-relaxed text-muted-foreground">{note}</p>}
    </figure>
  );
}
