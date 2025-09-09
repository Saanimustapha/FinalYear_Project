"use client";

import {
    BarChart,
    Bar,
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts";

const data = [
    { name: "Sunday", engagement: 100, attendance: 50 },
    { name: "Monday", engagement: 50, attendance: 200 },
    { name: "Tuesday", engagement: 30, attendance: 80 },
    { name: "Wednesday", engagement: 60, attendance: 220 },
    { name: "Thursday", engagement: 110, attendance: 150 },
    { name: "Friday", engagement: 180, attendance: 90 },
    { name: "Saturday", engagement: 10, attendance: 100 },
];

const colors = {
    engagement: "#009506", // theme green
    attendance: "#4E878C", // theme alt color
};

const formatKey = (key: string) => {
    return key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
};

const customTooltip = ({ payload, label }: any) => {
    if (!payload || payload.length === 0) return null;

    return (
        <div className="custom-tooltip bg-white border border-outline rounded-lg shadow-lg p-4" style={{ fontFamily: "Inter, inherit" }}>
            <div className="font-semibold text-sm pb-2 mb-2 text-headertext border-b border-outline">
                {label}
            </div>
            {payload.map((entry: any) => {
                const formattedKey = formatKey(entry.dataKey);
                return (
                    <div className="text-sm flex items-center gap-2 mb-1" key={entry.dataKey}>
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: entry.color }}
                        ></div>
                        <span className="text-subtext">{formattedKey}:</span>
                        <span className="font-semibold text-headertext">{entry.value}</span>
                    </div>
                );
            })}
        </div>
    );
};

const BarXLineXArea = ({
    showLegend,
    type,
    data: d,
    colors: c,
    keepKey,
}: {
    keepKey?: boolean;
    showLegend: boolean;
    type: string;
    data?: any[];
    colors?: Record<string, any>;
}) => {
    return (
        <div className="flex-1 flex flex-col gap-[1.5rem]">
            <div className="flex-1">
                <ResponsiveContainer width="100%" height={"100%"}>
                    {type === "bar" ? (
                        <BarChart data={d || data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="name"
                                tick={{ fontFamily: "Roboto, inherit", fontSize: "0.75rem", color: "#333" }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                tick={{ fontFamily: "Roboto, inherit", fontSize: "0.75rem", color: "#333" }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip content={customTooltip} wrapperStyle={{ fontFamily: "Roboto, inherit" }} />
                            <Legend wrapperStyle={{ display: "none", fontFamily: "Roboto, inherit" }} />
                            {Object.entries(c || colors).map(([key, value], index) => (
                                <Bar key={index} dataKey={key} fill={value} radius={[10, 10, 0, 0]} />
                            ))}
                        </BarChart>
                    ) : type === "line" ? (
                        <LineChart data={d || data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="name"
                                tick={{ fontFamily: "Roboto, inherit", fontSize: "0.75rem", color: "#333" }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                tick={{ fontFamily: "Roboto, inherit", fontSize: "0.75rem", color: "#333" }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip content={customTooltip} wrapperStyle={{ fontFamily: "Roboto, inherit" }} />
                            <Legend wrapperStyle={{ display: "none", fontFamily: "Roboto, inherit" }} />
                            {Object.entries(c || colors).map(([key, value], index) => (
                                <Line
                                    key={index}
                                    type="monotone"
                                    dataKey={key}
                                    stroke={value}
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                />
                            ))}
                        </LineChart>
                    ) : type === "area" ? (
                        <AreaChart data={d || data}>
                            {/* Enhanced gradient definitions for each data key */}
                            <defs>
                                {Object.entries(c || colors).map(([key, value], index) => (
                                    <linearGradient key={index} id={`gradient${key}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={value} stopOpacity={0.6} />
                                        <stop offset="95%" stopColor={value} stopOpacity={0.05} />
                                    </linearGradient>
                                ))}
                            </defs>

                            <CartesianGrid strokeDasharray="2 2" stroke="#EDEDED" strokeOpacity={0.7} />
                            <XAxis
                                dataKey="name"
                                tick={{ fontFamily: "Inter, inherit", fontSize: "0.75rem", color: "#7C7C7C" }}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                            />
                            <YAxis
                                tick={{ fontFamily: "Inter, inherit", fontSize: "0.75rem", color: "#7C7C7C" }}
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                            />
                            <Tooltip content={customTooltip} wrapperStyle={{ fontFamily: "Inter, inherit" }} />
                            <Legend wrapperStyle={{ display: "none", fontFamily: "Inter, inherit" }} />
                            {Object.entries(c || colors).map(([key, value], index) => (
                                <Area
                                    key={index}
                                    type="monotone"
                                    dataKey={key}
                                    stroke={value}
                                    strokeWidth={1}
                                    fill={`url(#gradient${key})`}
                                />
                            ))}
                        </AreaChart>
                    ) : <div>Unsupported Chart</div>}
                </ResponsiveContainer>
            </div>

            {showLegend && (
                <div className="flex flex-wrap gap-6 items-center justify-center bg-grey/50 rounded-lg p-4">
                    {Object.entries(c || colors).map(([key, color]) => (
                        <div key={key} className="flex gap-2 items-center">
                            <div
                                style={{ backgroundColor: color }}
                                className="w-3 h-3 rounded-full shadow-sm"
                            />
                            <div className="text-sm font-medium text-headertext capitalize">
                                {keepKey ? key : key.replace(/([A-Z])/g, " $1")}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BarXLineXArea;
