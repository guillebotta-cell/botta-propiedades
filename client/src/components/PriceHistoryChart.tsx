import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingDown,
  TrendingUp,
  Minus,
  Calendar,
  DollarSign,
  History,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface PriceHistoryEntry {
  id: number;
  uniqueId?: string;
  propertyId: number;
  oldPrice: number | null;
  newPrice: number;
  changePercentage: string | null;
  createdAt: Date | string;
  changedAt?: Date | string;
  changedBy?: number | null;
}

interface PriceHistoryChartProps {
  priceHistory: PriceHistoryEntry[];
  currentPrice: number;
  currency: string;
}

export function PriceHistoryChart({
  priceHistory,
  currentPrice,
  currency,
}: PriceHistoryChartProps) {
  // Helper to get date from entry
  const getEntryDate = (entry: PriceHistoryEntry): Date => {
    const dateValue = entry.createdAt || entry.changedAt;
    if (dateValue) {
      return new Date(dateValue);
    }
    return new Date();
  };

  // Sort by date descending (most recent first)
  const sortedHistory = useMemo(() => {
    return [...priceHistory].sort(
      (a, b) => getEntryDate(b).getTime() - getEntryDate(a).getTime()
    );
  }, [priceHistory]);

  // Calculate overall change from first to current price
  const overallStats = useMemo(() => {
    if (priceHistory.length === 0) return null;

    const oldestEntry = [...priceHistory].sort(
      (a, b) => getEntryDate(a).getTime() - getEntryDate(b).getTime()
    )[0];

    const initialPrice = oldestEntry.oldPrice || 0;
    const totalChange = currentPrice - initialPrice;
    const totalChangePercent = ((totalChange / initialPrice) * 100).toFixed(1);

    // Find min and max prices
    const allPrices = [
      ...priceHistory.map((h) => h.oldPrice || 0).filter(p => p > 0),
      ...priceHistory.map((h) => h.newPrice),
      currentPrice,
    ];
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);

    return {
      initialPrice,
      totalChange,
      totalChangePercent: parseFloat(totalChangePercent),
      minPrice,
      maxPrice,
      changeCount: priceHistory.length,
    };
  }, [priceHistory, currentPrice]);

  // Build data points for the chart
  const chartData = useMemo(() => {
    if (priceHistory.length === 0) return [];

    // Sort by date ascending for chart
    const sorted = [...priceHistory].sort(
      (a, b) => getEntryDate(a).getTime() - getEntryDate(b).getTime()
    );

    const points: { date: Date; price: number; label: string }[] = [];

    // Add initial price point
    if (sorted.length > 0 && sorted[0].oldPrice) {
      points.push({
        date: getEntryDate(sorted[0]),
        price: sorted[0].oldPrice,
        label: "Precio inicial",
      });
    }

    // Add each change point
    sorted.forEach((entry) => {
      points.push({
        date: getEntryDate(entry),
        price: entry.newPrice,
        label: `Cambio a ${formatPrice(entry.newPrice, currency)}`,
      });
    });

    return points;
  }, [priceHistory, currency]);

  const formatPrice = (price: number, curr: string) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: curr === "USD" ? "USD" : "UYU",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (priceHistory.length === 0) {
    return null;
  }

  // Calculate chart dimensions
  const chartHeight = 120;
  const chartWidth = 100; // percentage
  const padding = 10;

  // Generate SVG path for the price line
  const generatePath = () => {
    if (chartData.length < 2 || !overallStats) return "";

    const { minPrice, maxPrice } = overallStats;
    const priceRange = maxPrice - minPrice || 1;
    const timeRange =
      chartData[chartData.length - 1].date.getTime() -
        chartData[0].date.getTime() || 1;

    const points = chartData.map((point, index) => {
      const x =
        padding +
        ((point.date.getTime() - chartData[0].date.getTime()) / timeRange) *
          (100 - padding * 2);
      const y =
        chartHeight -
        padding -
        ((point.price - minPrice) / priceRange) * (chartHeight - padding * 2);
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    });

    return points.join(" ");
  };

  // Generate area fill path
  const generateAreaPath = () => {
    if (chartData.length < 2 || !overallStats) return "";

    const { minPrice, maxPrice } = overallStats;
    const priceRange = maxPrice - minPrice || 1;
    const timeRange =
      chartData[chartData.length - 1].date.getTime() -
        chartData[0].date.getTime() || 1;

    const points = chartData.map((point) => {
      const x =
        padding +
        ((point.date.getTime() - chartData[0].date.getTime()) / timeRange) *
          (100 - padding * 2);
      const y =
        chartHeight -
        padding -
        ((point.price - minPrice) / priceRange) * (chartHeight - padding * 2);
      return { x, y };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

    return areaPath;
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <History className="h-5 w-5" />
          Historial de Precios
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Stats */}
        {overallStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Precio Inicial</p>
              <p className="font-semibold text-sm">
                {formatPrice(overallStats.initialPrice, currency)}
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Precio Actual</p>
              <p className="font-semibold text-sm">
                {formatPrice(currentPrice, currency)}
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Cambio Total</p>
              <div className="flex items-center justify-center gap-1">
                {overallStats.totalChangePercent < 0 ? (
                  <TrendingDown className="h-4 w-4 text-green-600" />
                ) : overallStats.totalChangePercent > 0 ? (
                  <TrendingUp className="h-4 w-4 text-red-600" />
                ) : (
                  <Minus className="h-4 w-4 text-muted-foreground" />
                )}
                <span
                  className={`font-semibold text-sm ${
                    overallStats.totalChangePercent < 0
                      ? "text-green-600"
                      : overallStats.totalChangePercent > 0
                      ? "text-red-600"
                      : ""
                  }`}
                >
                  {overallStats.totalChangePercent > 0 ? "+" : ""}
                  {overallStats.totalChangePercent}%
                </span>
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Cambios</p>
              <p className="font-semibold text-sm">{overallStats.changeCount}</p>
            </div>
          </div>
        )}

        {/* Chart */}
        {chartData.length >= 2 && (
          <div className="relative">
            <svg
              viewBox={`0 0 100 ${chartHeight}`}
              className="w-full h-32"
              preserveAspectRatio="none"
            >
              {/* Area fill */}
              <path
                d={generateAreaPath()}
                fill="url(#priceGradient)"
                opacity="0.3"
              />
              {/* Line */}
              <path
                d={generatePath()}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
                vectorEffect="non-scaling-stroke"
              />
              {/* Points */}
              {chartData.map((point, index) => {
                if (!overallStats) return null;
                const { minPrice, maxPrice } = overallStats;
                const priceRange = maxPrice - minPrice || 1;
                const timeRange =
                  chartData[chartData.length - 1].date.getTime() -
                    chartData[0].date.getTime() || 1;
                const x =
                  padding +
                  ((point.date.getTime() - chartData[0].date.getTime()) /
                    timeRange) *
                    (100 - padding * 2);
                const y =
                  chartHeight -
                  padding -
                  ((point.price - minPrice) / priceRange) *
                    (chartHeight - padding * 2);
                return (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="3"
                    className="fill-primary"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
              {/* Gradient definition */}
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" className="text-primary" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" className="text-primary" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}

        {/* History List */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            Detalle de cambios
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {sortedHistory.map((entry, index) => {
              const changePercent = parseFloat(entry.changePercentage || "0");
              const isDecrease = changePercent < 0;

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${
                        isDecrease
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {isDecrease ? (
                        <TrendingDown className="h-4 w-4" />
                      ) : (
                        <TrendingUp className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground line-through">
                          {formatPrice(entry.oldPrice || 0, currency)}
                        </span>
                        <span className="text-sm">→</span>
                        <span className="text-sm font-medium">
                          {formatPrice(entry.newPrice, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(getEntryDate(entry), "d MMM yyyy", {
                          locale: es,
                        })}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={isDecrease ? "default" : "destructive"}
                    className={
                      isDecrease
                        ? "bg-green-100 text-green-700 hover:bg-green-100"
                        : ""
                    }
                  >
                    {changePercent > 0 ? "+" : ""}
                    {changePercent.toFixed(1)}%
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
