import React from 'react';
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer, Sector } from 'recharts';
import { FaChartPie, FaUsers, FaUserSlash } from 'react-icons/fa';

function ChurnChart({ customers }) {
  const churned = customers.filter(c => c.churn).length;
  const active = customers.filter(c => !c.churn).length;
  
  const data = [
    { name: 'Churned', value: churned, icon: FaUserSlash },
    { name: 'Active', value: active, icon: FaUsers }
  ];

  // Black, Blue, Green theme colors - solid
  const COLORS = ['#FF4444', '#00CC66'];

  const renderActiveShape = (props) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload } = props;
  
    return (
      <g>
        <text x={cx} y={cy - 10} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">
          {payload.name}
        </text>
        <text x={cx} y={cy + 20} textAnchor="middle" fill="#b0b0b0" fontSize="14">
          {payload.value} customers
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 6}
          outerRadius={innerRadius - 2}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  return (
    <div className="chart">
      <div className="chart-header">
        <h3><FaChartPie /> Churn Distribution</h3>
        <div className="chart-legend-custom">
          <span className="legend-item"><span className="dot active"></span> Active</span>
          <span className="legend-item"><span className="dot churned"></span> Churned</span>
        </div>
      </div>
      {customers.length === 0 ? (
        <div className="chart-empty">
          <FaChartPie className="empty-icon" />
          <p>No data available</p>
          <span>Add customers to see churn distribution</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <PieChart>
            <Pie 
              data={data} 
              cx="50%" 
              cy="50%" 
              innerRadius={70}
              outerRadius={110}
              paddingAngle={4}
              dataKey="value"
              activeIndex={0}
              activeShape={renderActiveShape}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{
                backgroundColor: '#1e1e1e',
                border: '1px solid #323232',
                borderRadius: '8px',
                color: '#fff'
              }}
              itemStyle={{ color: '#00AAFF' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
            />
          </PieChart>
        </ResponsiveContainer>
      )}
      {customers.length > 0 && (
        <div className="chart-stats">
          <div className="stat">
            <span className="stat-label">Churn Rate</span>
            <span className="stat-value">{(churned / customers.length * 100).toFixed(1)}%</span>
          </div>
          <div className="stat">
            <span className="stat-label">Active Rate</span>
            <span className="stat-value">{(active / customers.length * 100).toFixed(1)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChurnChart;

