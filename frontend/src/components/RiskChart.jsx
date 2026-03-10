import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, Cell, LabelList } from 'recharts';
import { FaExclamationTriangle, FaShieldAlt, FaCheckCircle } from 'react-icons/fa';

function RiskChart({ customers }) {
  const lowCount = customers.filter(c => c.risk === 'Low').length;
  const mediumCount = customers.filter(c => c.risk === 'Medium').length;
  const highCount = customers.filter(c => c.risk === 'High').length;
  
  const data = [
    { name: 'Low', count: lowCount, fill: '#48bb78', icon: FaCheckCircle },
    { name: 'Medium', count: mediumCount, fill: '#ed8936', icon: FaShieldAlt },
    { name: 'High', count: highCount, fill: '#f56565', icon: FaExclamationTriangle }
  ];

  const total = customers.length;
  const getPercentage = (count) => total > 0 ? ((count / total) * 100).toFixed(1) : 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{label} Risk</p>
          <p className="value">Count: {payload[0].value}</p>
          <p className="percentage">{getPercentage(payload[0].value)}% of total</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="chart">
      <div className="chart-header">
        <h3><FaExclamationTriangle /> Risk Distribution</h3>
        <div className="chart-legend-custom">
          <span className="legend-item"><span className="dot low"></span> Low</span>
          <span className="legend-item"><span className="dot medium"></span> Medium</span>
          <span className="legend-item"><span className="dot high"></span> High</span>
        </div>
      </div>
      {customers.length === 0 ? (
        <div className="chart-empty">
          <FaExclamationTriangle className="empty-icon" />
          <p>No data available</p>
          <span>Add customers to see risk distribution</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#666', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#666', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
            />
            <Bar 
              dataKey="count" 
              radius={[8, 8, 0, 0]}
              maxBarSize={60}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
              <LabelList 
                dataKey="count" 
                position="top" 
                fill="#333"
                fontSize={14}
                fontWeight="bold"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
      {customers.length > 0 && (
        <div className="risk-summary">
          <div className="risk-item low">
            <FaCheckCircle />
            <span className="risk-count">{lowCount}</span>
            <span className="risk-label">Low Risk</span>
          </div>
          <div className="risk-item medium">
            <FaShieldAlt />
            <span className="risk-count">{mediumCount}</span>
            <span className="risk-label">Medium Risk</span>
          </div>
          <div className="risk-item high">
            <FaExclamationTriangle />
            <span className="risk-count">{highCount}</span>
            <span className="risk-label">High Risk</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default RiskChart;

