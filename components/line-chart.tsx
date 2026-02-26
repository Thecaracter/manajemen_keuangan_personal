import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";

interface DataPoint {
  date: string;
  income: number;
  expense: number;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  width?: number;
}

export function LineChart({
  data,
  height = 240,
  width = undefined,
}: LineChartProps) {
  const screenWidth = Dimensions.get("window").width;
  const chartWidth = width || screenWidth - 48;

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { height, width: chartWidth }]}>
        <Text style={styles.emptyText}>Tidak ada data</Text>
      </View>
    );
  }

  // Filter out zero values for better max calculation
  const allValues = [
    ...data.filter((d) => d.income > 0).map((d) => d.income),
    ...data.filter((d) => d.expense > 0).map((d) => d.expense),
  ];
  const maxValue = Math.max(...allValues, 1);
  const paddingLeft = 35;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 35;

  const chartHeight = height - paddingTop - paddingBottom;
  const chartAreaWidth = chartWidth - paddingLeft - paddingRight;

  // Scale functions
  const scaleY = (value: number) => {
    return paddingTop + chartHeight - (value / maxValue) * chartHeight;
  };

  const scaleX = (index: number) => {
    return (
      paddingLeft + (index / Math.max(data.length - 1, 1)) * chartAreaWidth
    );
  };

  // Create points
  const incomePoints = data.map((d, i) => ({
    x: scaleX(i),
    y: scaleY(d.income),
    value: d.income,
  }));

  const expensePoints = data.map((d, i) => ({
    x: scaleX(i),
    y: scaleY(d.expense),
    value: d.expense,
  }));

  // Create line paths
  const createLinePath = (points: { x: number; y: number }[]) => {
    const segments = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      segments.push({
        x: p1.x,
        y: p1.y,
        length,
        angle,
      });
    }
    return segments;
  };

  const incomeSegments = createLinePath(incomePoints);
  const expenseSegments = createLinePath(expensePoints);

  return (
    <View style={[styles.container, { height, width: chartWidth }]}>
      {/* Y-axis with labels */}
      <View style={styles.chartWrapper}>
        <View style={styles.yAxisLabels}>
          {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => {
            const value = Math.round(maxValue * ratio);
            return (
              <Text key={i} style={styles.yLabel}>
                {value > 0 ? `${(value / 1000).toFixed(0)}k` : "0"}
              </Text>
            );
          })}
        </View>

        {/* Chart area */}
        <View
          style={[
            styles.chartArea,
            { height, width: chartWidth - paddingLeft },
          ]}
        >
          {/* Grid background */}
          <View style={styles.gridLines}>
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
              <View
                key={`grid-${i}`}
                style={[
                  styles.gridLine,
                  {
                    top: paddingTop + (1 - ratio) * chartHeight,
                  },
                ]}
              />
            ))}
          </View>

          {/* Income line segments */}
          {incomeSegments.map((segment, i) => (
            <View
              key={`income-line-${i}`}
              style={[
                styles.lineSegment,
                {
                  left: segment.x,
                  top: segment.y,
                  width: segment.length,
                  transform: [{ rotate: `${segment.angle}deg` }],
                  borderColor: "#10B981",
                  borderTopWidth: 2,
                },
              ]}
            />
          ))}

          {/* Expense line segments */}
          {expenseSegments.map((segment, i) => (
            <View
              key={`expense-line-${i}`}
              style={[
                styles.lineSegment,
                {
                  left: segment.x,
                  top: segment.y,
                  width: segment.length,
                  transform: [{ rotate: `${segment.angle}deg` }],
                  borderColor: "#EF4444",
                  borderTopWidth: 2,
                },
              ]}
            />
          ))}

          {/* Income dots */}
          {incomePoints.map((point, i) => (
            <View
              key={`income-dot-${i}`}
              style={[
                styles.dot,
                {
                  left: point.x - 4,
                  top: point.y - 4,
                  backgroundColor: "#10B981",
                },
              ]}
            />
          ))}

          {/* Expense dots */}
          {expensePoints.map((point, i) => (
            <View
              key={`expense-dot-${i}`}
              style={[
                styles.dot,
                {
                  left: point.x - 4,
                  top: point.y - 4,
                  backgroundColor: "#EF4444",
                },
              ]}
            />
          ))}

          {/* X-axis labels */}
          <View style={[styles.xAxisLabels, { left: paddingLeft }]}>
            {data.map((d, i) => (
              <Text
                key={`label-${i}`}
                style={[
                  styles.xLabel,
                  {
                    left: scaleX(i) - paddingLeft - 12,
                  },
                ]}
              >
                {d.date.split("/")[0]}
              </Text>
            ))}
          </View>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#10B981" }]} />
          <Text style={styles.legendText}>Pemasukan</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#EF4444" }]} />
          <Text style={styles.legendText}>Pengeluaran</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
  },
  chartWrapper: {
    flex: 1,
    flexDirection: "row",
  },
  yAxisLabels: {
    justifyContent: "space-between",
    width: 35,
    paddingRight: 8,
  },
  yLabel: {
    fontSize: 10,
    color: "#9CA3AF",
    textAlign: "right",
    height: 20,
  },
  chartArea: {
    flex: 1,
    position: "relative",
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "#F3F4F6",
  },
  lineSegment: {
    position: "absolute",
    height: 0,
  },
  dot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 10,
  },
  xAxisLabels: {
    position: "absolute",
    bottom: -25,
    height: 25,
    flexDirection: "row",
  },
  xLabel: {
    fontSize: 10,
    color: "#9CA3AF",
    width: 24,
    textAlign: "center",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: "#6B7280",
  },
  emptyText: {
    textAlign: "center",
    color: "#9CA3AF",
  },
});
