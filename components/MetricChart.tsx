
import React from 'react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from 'recharts';
import { MetricPoint, ChartConfig } from '../types';

interface MetricChartProps {
  data: MetricPoint[];
  config: ChartConfig;
  unit?: string;
}

const MetricChart: React.FC<MetricChartProps> = ({ data, config, unit = '' }) => {
  const gradientId = `color${config.title.replace(/[^a-zA-Z0-9]/g, '')}`;

  // Common Components shared across chart types
  const CommonAxes = () => (
    <>
      {config.showGrid && (
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.3} />
      )}
      <XAxis 
        dataKey="time" 
        stroke="#64748b" 
        fontSize={10} 
        tickLine={false} 
        axisLine={false}
        padding={{ left: 10, right: 10 }}
      />
      <YAxis 
        stroke="#64748b" 
        fontSize={10} 
        tickLine={false} 
        axisLine={false}
        tickFormatter={(val) => `${val}${unit}`}
      />
      <Tooltip 
        contentStyle={{ 
          backgroundColor: 'rgba(15, 23, 42, 0.95)', 
          borderColor: '#334155', 
          color: '#f8fafc', 
          borderRadius: '8px', 
          backdropFilter: 'blur(8px)',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
        }} 
        itemStyle={{ color: config.color }}
        cursor={{ stroke: config.color, strokeWidth: 1, strokeDasharray: '4 4' }}
      />
      {config.thresholdWarning && (
        <ReferenceLine 
          y={config.thresholdWarning} 
          stroke="#f59e0b" 
          strokeDasharray="3 3" 
          label={{ value: 'Alerta', position: 'insideTopRight', fill: '#f59e0b', fontSize: 10 }} 
        />
      )}
      {config.thresholdCritical && (
        <ReferenceLine 
          y={config.thresholdCritical} 
          stroke="#ef4444" 
          strokeDasharray="3 3" 
          label={{ value: 'Crítico', position: 'insideTopRight', fill: '#ef4444', fontSize: 10 }} 
        />
      )}
    </>
  );

  const renderChart = () => {
    switch (config.type) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CommonAxes />
            <Bar 
              dataKey="value" 
              fill={config.color} 
              radius={[4, 4, 0, 0]}
              fillOpacity={config.fillOpacity}
            />
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={data}>
            <CommonAxes />
            <Line 
              type={config.curveType} 
              dataKey="value" 
              stroke={config.color} 
              strokeWidth={config.strokeWidth} 
              dot={false} 
              activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }} 
            />
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
              nameKey="name"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? config.color : '#475569'} />
              ))}
            </Pie>
            <Tooltip 
               contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
               itemStyle={{ color: '#fff' }}
            />
            <Legend verticalAlign="bottom" height={36}/>
          </PieChart>
        );
      case 'gauge':
        const lastValue = data.length > 0 ? data[data.length - 1].value : 0;
        const max = config.max || 100;
        const percent = Math.min((lastValue / max) * 100, 100);
        const gaugeData = [{ name: 'val', value: lastValue, fill: config.color }];
        
        return (
          <div className="flex flex-col items-center justify-center h-full relative">
             <RadialBarChart 
                width={200} 
                height={200} 
                cx="50%" 
                cy="50%" 
                innerRadius="70%" 
                outerRadius="100%" 
                barSize={15} 
                data={gaugeData} 
                startAngle={180} 
                endAngle={0}
             >
                <RadialBar
                   background
                   dataKey="value"
                   cornerRadius={10}
                />
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-white text-2xl font-bold">
                   {lastValue}{unit}
                </text>
                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle" className="fill-slate-500 text-xs">
                   Max: {max}
                </text>
             </RadialBarChart>
          </div>
        );
      case 'bargauge':
        return (
           <div className="h-full overflow-y-auto p-2 space-y-2 custom-scrollbar">
              {data.map((d, i) => (
                 <div key={i} className="flex items-center gap-2">
                    <span className="w-16 text-xs text-slate-400 text-right">{d.time || d.name}</span>
                    <div className="flex-1 h-4 bg-slate-800 rounded-full overflow-hidden">
                       <div 
                          className="h-full rounded-full" 
                          style={{ 
                             width: `${Math.min((d.value / (config.max || 100)) * 100, 100)}%`,
                             backgroundColor: config.color 
                          }}
                       ></div>
                    </div>
                    <span className="w-12 text-xs text-white font-mono text-right">{d.value}</span>
                 </div>
              ))}
           </div>
        );
      case 'table':
        return (
           <div className="h-full overflow-auto custom-scrollbar">
              <table className="w-full text-left text-xs text-slate-400">
                 <thead className="bg-slate-800/50 text-slate-300 sticky top-0">
                    <tr>
                       <th className="p-2">Time / Key</th>
                       <th className="p-2 text-right">Value</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800">
                    {data.map((d, i) => (
                       <tr key={i} className="hover:bg-slate-800/30">
                          <td className="p-2 font-mono">{d.time || d.name}</td>
                          <td className="p-2 text-right text-white">{d.value} {unit}</td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        );
      default: // Area
        return (
          <AreaChart data={data}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={config.color} stopOpacity={config.fillOpacity}/>
                <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CommonAxes />
            <Area 
              type={config.curveType} 
              dataKey="value" 
              stroke={config.color} 
              fillOpacity={1} 
              fill={`url(#${gradientId})`} 
              strokeWidth={config.strokeWidth}
            />
          </AreaChart>
        );
    }
  };

  return (
    <div className="glass-card rounded-xl p-5 h-full flex flex-col relative overflow-hidden group">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 z-10">
        <h3 className="text-gray-300 text-sm font-medium uppercase tracking-wider flex items-center gap-2">
           <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config.color }}></span>
           {config.title}
        </h3>
        {data.length > 0 && config.type !== 'gauge' && config.type !== 'pie' && (
          <span className="text-xs font-mono text-gray-400">
            Último: <span className="text-white font-bold text-lg ml-1">{data[data.length - 1].value}{unit}</span>
          </span>
        )}
      </div>

      {/* Chart Body */}
      <div className="flex-1 w-full min-h-[200px] relative">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricChart;
