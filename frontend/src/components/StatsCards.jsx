  import React from 'react';
import { 
  FaUsers, FaExclamationTriangle, FaBullseye, FaMoneyBillWave, 
  FaClock, FaChartLine, FaCheckCircle, FaTimesCircle, FaUserSlash,
  FaArrowUp, FaArrowDown, FaMinus
} from 'react-icons/fa';

function StatsCards({ customers, analytics }) {
  const { total, churned, active, churnRate, highRisk, mediumRisk, lowRisk, avgChurnProbability, totalRevenue, revenueAtRisk, avgTenure, avgCharges } = analytics || {};

  const cards = [
    {
      title: 'Total Customers',
      value: total || 0,
      icon: FaUsers,
      trend: 'All accounts',
      trendType: 'neutral',
      color: 'blue',
      subtitle: `${active || 0} active`
    },
    {
      title: 'Active Customers',
      value: active || 0,
      icon: FaCheckCircle,
      trend: 'Non-churned',
      trendType: 'up',
      color: 'green',
      subtitle: `${((active || 0) / (total || 1) * 100).toFixed(1)}% of total`
    },
    {
      title: 'Churned',
      value: churned || 0,
      icon: FaUserSlash,
      trend: 'Left customers',
      trendType: 'down',
      color: 'red',
      subtitle: `${((churned || 0) / (total || 1) * 100).toFixed(1)}% of total`
    },
    {
      title: 'Churn Rate',
      value: `${(churnRate || 0).toFixed(1)}%`,
      icon: FaChartLine,
      trend: churnRate > 20 ? 'Above target' : 'Within target',
      trendType: churnRate > 20 ? 'down' : 'up',
      color: churnRate > 20 ? 'red' : 'green',
      subtitle: 'Monthly churn'
    },
    {
      title: 'High Risk',
      value: highRisk || 0,
      icon: FaExclamationTriangle,
      trend: 'Needs attention',
      trendType: 'down',
      color: 'red',
      subtitle: `${((highRisk || 0) / (total || 1) * 100).toFixed(1)}% of total`
    },
    {
      title: 'Medium Risk',
      value: mediumRisk || 0,
      icon: FaBullseye,
      trend: 'Monitor closely',
      trendType: 'neutral',
      color: 'yellow',
      subtitle: 'Pending action'
    },
    {
      title: 'Low Risk',
      value: lowRisk || 0,
      icon: FaCheckCircle,
      trend: 'Stable',
      trendType: 'up',
      color: 'green',
      subtitle: 'No action needed'
    },
    {
      title: 'Avg Risk Score',
      value: `${(avgChurnProbability || 0).toFixed(1)}%`,
      icon: FaBullseye,
      trend: 'Prediction confidence',
      trendType: 'neutral',
      color: 'blue',
      subtitle: 'Churn probability'
    },
    {
      title: 'Total Revenue',
      value: `$${(totalRevenue || 0).toLocaleString()}`,
      icon: FaMoneyBillWave,
      trend: 'Total MRR',
      trendType: 'up',
      color: 'green',
      subtitle: 'Monthly recurring'
    },
    {
      title: 'Revenue at Risk',
      value: `$${(revenueAtRisk || 0).toLocaleString()}`,
      icon: FaExclamationTriangle,
      trend: 'From high risk',
      trendType: 'down',
      color: 'red',
      subtitle: 'Potential loss'
    },
    {
      title: 'Avg Tenure',
      value: `${(avgTenure || 0).toFixed(1)} mo`,
      icon: FaClock,
      trend: 'Average months',
      trendType: 'neutral',
      color: 'blue',
      subtitle: 'Customer lifetime'
    },
    {
      title: 'Avg Charges',
      value: `$${(avgCharges || 0).toFixed(2)}`,
      icon: FaMoneyBillWave,
      trend: 'Per customer',
      trendType: 'neutral',
      color: 'green',
      subtitle: 'Monthly average'
    }
  ];

  const getTrendIcon = (trendType) => {
    switch(trendType) {
      case 'up': return <FaArrowUp />;
      case 'down': return <FaArrowDown />;
      default: return <FaMinus />;
    }
  };

  return (
    <div className="stats-cards">
      {cards.map((card, index) => (
        <div className={`card card-${card.color}`} key={index}>
          <div className="card-header">
            <h3><card.icon className="card-icon" />{card.title}</h3>
            <span className="card-subtitle">{card.subtitle}</span>
          </div>
          <div className="card-value">{card.value}</div>
          <div className={`card-trend ${card.trendType}`}>
            {getTrendIcon(card.trendType)}
            {card.trend}
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;

