'use client';

import { useMemo, useState } from 'react';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ReferenceLine,
    CartesianGrid,
} from 'recharts';

export interface ForecastDay {
    date: string;
    maxTemp: number;
    minTemp: number;
}

export interface HourlyData {
    time: string; // ISO string: "YYYY-MM-DDTHH:MM"
    temp: number;
}

export type WeatherGraphProps = {
    location: string;
    forecast: ForecastDay[];
    hourly: HourlyData[];
};

// Palettes across days
const DAY_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#6543eb'];

export const WeatherGraph = ({ location, forecast, hourly }: WeatherGraphProps) => {
    // Multi-select days
    const [selectedDates, setSelectedDates] = useState<string[]>(
        forecast?.[0]?.date ? [forecast[0].date] : []
    );

    const toggleDate = (date: string) => {
        setSelectedDates((prev) => {
            if (prev.includes(date)) {
                // Keep at least one date selected so the chart never goes empty
                if (prev.length === 1) return prev;
                return prev.filter((d) => d !== date);
            }
            return [...prev, date].sort();
        });
    };

    const colorForDate = (date: string) => {
        const idx = forecast.findIndex((d) => d.date === date);
        return DAY_COLORS[(idx >= 0 ? idx : 0) % DAY_COLORS.length];
    };

    // Merge hourly data for all selected dates into a single array of rows keyed by hour,
    // e.g. { hour: "14:00", "2026-07-27": 22, "2026-07-28": 19 }
    const chartData = useMemo(() => {
        const byDateHour: Record<string, Record<string, number>> = {};
        const hourSet = new Set<string>();

        selectedDates.forEach((date) => {
            byDateHour[date] = {};
        });

        hourly.forEach((item) => {
            const [datePart, timePart] = item.time.split('T');
            if (selectedDates.includes(datePart)) {
                byDateHour[datePart][timePart] = item.temp;
                hourSet.add(timePart);
            }
        });

        const sortedHours = Array.from(hourSet).sort();

        return sortedHours.map((hour) => {
            const row: Record<string, number | string> = { hour };
            selectedDates.forEach((date) => {
                row[date] = byDateHour[date][hour];
            });
            return row;
        });
    }, [hourly, selectedDates]);

    // Determine current hour string (e.g., "14:00") if today is one of the selected days
    const todayStr = new Date().toISOString().split('T')[0];
    const isTodaySelected = selectedDates.includes(todayStr);
    const currentHourStr = `${String(new Date().getHours()).padStart(2, '0')}:00`;

    if (selectedDates.length === 0) {
        return null;
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">{location}</h2>

            {/* Interactive Daily Forecast Toggle Buttons (multi-select) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {forecast.map((day) => {
                    const isSelected = selectedDates.includes(day.date);
                    const color = colorForDate(day.date);
                    return (
                        <button
                            key={day.date}
                            type="button"
                            onClick={() => toggleDate(day.date)}
                            aria-pressed={isSelected}
                            style={isSelected ? { backgroundColor: color, borderColor: color } : undefined}
                            className={`p-3 rounded text-center border transition-all ${
                                isSelected
                                    ? 'text-white shadow-md ring-2 ring-offset-1 ring-gray-300'
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-800 border-gray-200'
                            }`}
                        >
                            <p className={`text-xs font-semibold ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                                {day.date}
                            </p>
                            <p className={`text-lg font-bold mt-1 ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                {day.maxTemp}°C
                            </p>
                            <p className={`text-sm ${isSelected ? 'text-white/90' : 'text-blue-600'}`}>
                                {day.minTemp}°C
                            </p>
                        </button>
                    );
                })}
            </div>

            {/* Hourly Temperature Chart, one line per selected day */}
            <div className="p-4 bg-white border rounded-lg shadow-sm">
                <h3 className="text-md font-semibold text-gray-700 mb-4 text-center">
                    Hourly Temperature Breakdown
                    {selectedDates.length > 1
                        ? ` (comparing ${selectedDates.length} days)`
                        : ` (${selectedDates[0]})`}
                </h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} animationDuration={400}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="hour" tick={{ fontSize: 12 }} interval={3} />
                            <YAxis unit="°C" tick={{ fontSize: 12 }} />
                            <Tooltip
                                formatter={(value: number, name: string) => [`${value}°C`, name]}
                                labelFormatter={(label) => `Time: ${label}`}
                            />
                            <>
                                {selectedDates.length > 1 && <Legend />}
                                {selectedDates.map((date) => (
                                    <Line
                                        key={date}
                                        type="monotone"
                                        dataKey={date}
                                        name={date}
                                        stroke={colorForDate(date)}
                                        strokeWidth={2}
                                        dot={false}
                                        connectNulls
                                    />
                                ))}

                                {/* Marker for current time if today is among the selected days */}
                                {isTodaySelected && (
                                <ReferenceLine
                                    x={currentHourStr}
                                    stroke="#ef4444"
                                    strokeWidth={2}
                                    strokeDasharray="4 4"
                                    label={{
                                        value: 'Now',
                                        position: 'top',
                                        fill: '#ef4444',
                                        fontSize: 12,
                                        fontWeight: 'bold',
                                    }}
                                />
                            )}
                            </>
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};