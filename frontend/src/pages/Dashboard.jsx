import React, { useState, useEffect, useMemo } from 'react';
import StatsCards from '../components/StatsCards';
import ChurnChart from '../components/ChurnChart';
import RiskChart from '../components/RiskChart';
import CustomerTable from '../components/CustomerTable';
import '../styles/dashboard.css';
import { 
  FaChartPie, FaUsers, FaLightbulb, FaSearch, FaDownload, 
  FaTrashAlt, FaBars, FaTimes, FaBell, FaMoon, FaSun,
  FaExclamationTriangle, FaMoneyBillWave, FaClock, FaBullseye,
  FaChartLine, FaGift, FaFilter, FaThLarge, FaList, FaTh,
  FaEnvelope, FaPhone, FaGlobe, FaCreditCard, FaCalendar,
  FaChartBar, FaArrowUp, FaArrowDown, FaUserPlus, FaFileExport,
  FaCog, FaQuestionCircle, FaBellSlash, FaExpand, FaCompress,
  FaChevronDown, FaChevronUp, FaStar, FaAsterisk, FaSort,
  FaLongArrowAltUp, FaLongArrowAltDown
} from 'react-icons/fa';

function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('tenure');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showQuickStats, setShowQuickStats] = useState(true);
  const [selectedCustomerCount, setSelectedCustomerCount] = useState(0);

  // Apply theme class to body
  useEffect(() => {
    document.body.className = darkMode ? 'dark-mode' : 'light-mode';
  }, [darkMode]);

  // Calculate analytics
  const analytics = useMemo(() => {
    const total = customers.length;
    const churned = customers.filter(c => c.churn).length;
    const highRisk = customers.filter(c => c.risk === 'High').length;
    const mediumRisk = customers.filter(c => c.risk === 'Medium').length;
    const lowRisk = customers.filter(c => c.risk === 'Low').length;
    const avgTenure = total ? customers.reduce((sum, c) => sum + parseFloat(c.tenure || 0), 0) / total : 0;
    const avgCharges = total ? customers.reduce((sum, c) => sum + parseFloat(c.MonthlyCharges || 0), 0) / total : 0;
    const totalRevenue = customers.reduce((sum, c) => sum + parseFloat(c.MonthlyCharges || 0), 0);
    const revenueAtRisk = customers.filter(c => c.risk === 'High').reduce((sum, c) => sum + parseFloat(c.MonthlyCharges || 0), 0);
    const avgChurnProbability = total ? customers.reduce((sum, c) => sum + (c.probability || 0), 0) / total * 100 : 0;
    
    // Contract type breakdown
    const contractBreakdown = {
      'Month-to-month': customers.filter(c => c.Contract === 'Month-to-month').length,
      'One year': customers.filter(c => c.Contract === 'One year').length,
      'Two year': customers.filter(c => c.Contract === 'Two year').length,
    };
    
    // Payment method breakdown
    const paymentBreakdown = {};
    customers.forEach(c => {
      paymentBreakdown[c.PaymentMethod] = (paymentBreakdown[c.PaymentMethod] || 0) + 1;
    });
    
    // Service analysis
    const internetService = {
      'DSL': customers.filter(c => c.InternetService === 'DSL').length,
      'Fiber optic': customers.filter(c => c.InternetService === 'Fiber optic').length,
      'No': customers.filter(c => c.InternetService === 'No').length,
    };
    
    return {
      total,
      churned,
      active: total - churned,
      churnRate: total ? (churned / total) * 100 : 0,
      highRisk,
      mediumRisk,
      lowRisk,
      avgTenure,
      avgCharges,
      totalRevenue,
      revenueAtRisk,
      avgChurnProbability,
      contractBreakdown,
      paymentBreakdown,
      internetService
    };
  }, [customers]);

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.customerID?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = filterRisk === 'all' || c.risk === filterRisk;
    return matchesSearch && matchesRisk;
  }).sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    if (sortBy === 'probability') {
      aVal = a.probability || 0;
      bVal = b.probability || 0;
    }
    if (typeof aVal === 'string') {
      return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
  });

  // Calculate notifications
  useEffect(() => {
    const newNotifications = [];
    
    if (analytics.highRisk > 0) {
      newNotifications.push({
        id: 1,
        type: 'warning',
        title: 'High Risk Alert',
        message: `${analytics.highRisk} customers at high risk of churning`,
        time: new Date()
      });
    }
    
    if (analytics.churnRate > 25) {
      newNotifications.push({
        id: 2,
        type: 'danger',
        title: 'Critical Alert',
        message: `Churn rate is above 25% - immediate action required`,
        time: new Date()
      });
    }
    
    if (analytics.revenueAtRisk > 1000) {
      newNotifications.push({
        id: 3,
        type: 'info',
        title: 'Revenue Alert',
        message: `$${analytics.revenueAtRisk.toFixed(2)} monthly revenue at risk`,
        time: new Date()
      });
    }
    
    setNotifications(newNotifications);
  }, [analytics]);

  const exportToCSV = () => {
    const headers = ['Customer ID', 'Gender', 'Tenure', 'Monthly Charges', 'Contract', 'Risk', 'Probability'];
    const rows = customers.map(c => [c.customerID, c.gender, c.tenure, c.MonthlyCharges, c.Contract, c.risk, (c.probability * 100).toFixed(2) + '%']);
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'churn_predictions.csv';
    a.click();
  };

  const clearAll = () => {
    if (window.confirm('Clear all customer data?')) {
      setCustomers([]);
    }
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const menuItems = [
    { id: 'overview', icon: FaThLarge, label: 'Overview' },
    { id: 'customers', icon: FaUsers, label: 'Customers' },
    { id: 'analytics', icon: FaChartBar, label: 'Analytics' },
    { id: 'insights', icon: FaLightbulb, label: 'Insights' },
  ];

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          {sidebarOpen && <h2><FaChartLine /> Churn Analytics Pro</h2>}
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="sidebar-stats">
            <div className="sidebar-section-title">Quick Stats</div>
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{analytics.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">High Risk</span>
              <span className="stat-value risk-high-count">{analytics.highRisk}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Churn Rate</span>
              <span className={`stat-value ${analytics.churnRate > 20 ? 'text-danger' : 'text-success'}`}>
                {analytics.churnRate.toFixed(1)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="dashboard-header">
          <div className="header-left">
            <h1><FaBullseye /> Customer Churn Analytics</h1>
            <div className="header-badge">Live Data</div>
          </div>
          <div className="header-actions">
            <div className="search-box">
              <FaSearch />
              <input 
                type="text" 
                placeholder="Search customers..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="search-clear" onClick={() => setSearchTerm('')}>
                  <FaTimes />
                </button>
              )}
            </div>
            <button 
              className="btn btn-icon-header notification-btn"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <FaBell />
              {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
            </button>
            <button className="btn btn-theme" onClick={toggleTheme} title={darkMode ? 'Light Mode' : 'Dark Mode'}>
              {darkMode ? <FaSun /> : <FaMoon />}
            </button>
            <button className="btn btn-secondary" onClick={exportToCSV}>
              <FaFileExport /> Export
            </button>
            <button className="btn btn-danger" onClick={clearAll}>
              <FaTrashAlt /> Clear
            </button>
          </div>
        </div>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="notifications-dropdown">
            <div className="notifications-header">
              <h4>Notifications</h4>
              <span className="notification-count">{notifications.length} new</span>
            </div>
            {notifications.length === 0 ? (
              <div className="no-notifications">
                <FaBellSlash />
                <p>No new notifications</p>
              </div>
            ) : (
              <div className="notifications-list">
                {notifications.map(notif => (
                  <div key={notif.id} className={`notification-item ${notif.type}`}>
                    <div className="notification-icon">
                      {notif.type === 'warning' && <FaExclamationTriangle />}
                      {notif.type === 'danger' && <FaExclamationTriangle />}
                      {notif.type === 'info' && <FaChartBar />}
                    </div>
                    <div className="notification-content">
                      <span className="notification-title">{notif.title}</span>
                      <span className="notification-message">{notif.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="dashboard-content">
          <StatsCards customers={customers} analytics={analytics} />

          <div className="toolbar">
            <div className="tabs">
              <button 
                className={`tab ${activeTab === 'overview' ? 'active' : ''}`} 
                onClick={() => setActiveTab('overview')}
              >
                <FaThLarge /> Overview
              </button>
              <button 
                className={`tab ${activeTab === 'customers' ? 'active' : ''}`} 
                onClick={() => setActiveTab('customers')}
              >
                <FaUsers /> Customers
              </button>
              <button 
                className={`tab ${activeTab === 'analytics' ? 'active' : ''}`} 
                onClick={() => setActiveTab('analytics')}
              >
                <FaChartBar /> Analytics
              </button>
              <button 
                className={`tab ${activeTab === 'insights' ? 'active' : ''}`} 
                onClick={() => setActiveTab('insights')}
              >
                <FaLightbulb /> Insights
              </button>
            </div>
            
            <div className="toolbar-actions">
              <div className="view-toggle">
                <button 
                  className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                >
                  <FaThLarge />
                </button>
                <button 
                  className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List View"
                >
                  <FaList />
                </button>
              </div>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="overview-section">
              <div className="charts-grid">
                <ChurnChart customers={customers} />
                <RiskChart customers={customers} />
              </div>
              
              {showQuickStats && (
                <div className="quick-stats-section">
                  <div className="section-header">
                    <h3><FaChartBar /> Quick Analytics</h3>
                    <button className="btn-collapse" onClick={() => setShowQuickStats(false)}>
                      <FaCompress />
                    </button>
                  </div>
                  <div className="quick-stats-row">
                    <div className="quick-stat-card">
                      <div className="quick-stat-icon blue"><FaMoneyBillWave /></div>
                      <div className="quick-stat-info">
                        <span className="quick-stat-label">Revenue at Risk</span>
                        <span className="quick-stat-value">${analytics.revenueAtRisk.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="quick-stat-card">
                      <div className="quick-stat-icon green"><FaClock /></div>
                      <div className="quick-stat-info">
                        <span className="quick-stat-label">Avg Tenure</span>
                        <span className="quick-stat-value">{analytics.avgTenure.toFixed(1)} mo</span>
                      </div>
                    </div>
                    <div className="quick-stat-card">
                      <div className="quick-stat-icon yellow"><FaExclamationTriangle /></div>
                      <div className="quick-stat-info">
                        <span className="quick-stat-label">Critical Alerts</span>
                        <span className="quick-stat-value">{analytics.highRisk}</span>
                      </div>
                    </div>
                    <div className="quick-stat-card">
                      <div className="quick-stat-icon purple"><FaLongArrowAltUp /></div>
                      <div className="quick-stat-info">
                        <span className="quick-stat-label">Churn Probability</span>
                        <span className="quick-stat-value">{analytics.avgChurnProbability.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'customers' && (
            <>
              <div className="customer-toolbar">
                <div className="search-filter">
                  <div className="search-box-large">
                    <FaSearch />
                    <input 
                      type="text" 
                      placeholder="Search by Customer ID..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="filter-group">
                    <FaFilter />
                    <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}>
                      <option value="all">All Risk Levels</option>
                      <option value="High">High Risk</option>
                      <option value="Medium">Medium Risk</option>
                      <option value="Low">Low Risk</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <FaSort />
                    <select value={`${sortBy}-${sortOrder}`} onChange={(e) => {
                      const [sort, order] = e.target.value.split('-');
                      setSortBy(sort);
                      setSortOrder(order);
                    }}>
                      <option value="tenure-desc">Tenure (High to Low)</option>
                      <option value="tenure-asc">Tenure (Low to High)</option>
                      <option value="MonthlyCharges-desc">Charges (High to Low)</option>
                      <option value="MonthlyCharges-asc">Charges (Low to High)</option>
                      <option value="probability-desc">Risk (High to Low)</option>
                      <option value="probability-asc">Risk (Low to High)</option>
                    </select>
                  </div>
                </div>
                <div className="customer-count">
                  Showing {filteredCustomers.length} of {customers.length} customers
                </div>
              </div>
              <CustomerTable 
                customers={filteredCustomers} 
                setCustomers={setCustomers} 
                allCustomers={customers}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
            </>
          )}

          {activeTab === 'analytics' && (
            <div className="analytics-section">
              <div className="analytics-grid">
                <div className="analytics-card">
                  <div className="analytics-header">
                    <h4><FaChartPie /> Contract Distribution</h4>
                  </div>
                  <div className="analytics-content">
                    <div className="breakdown-list">
                      {Object.entries(analytics.contractBreakdown).map(([type, count]) => (
                        <div key={type} className="breakdown-item">
                          <span className="breakdown-label">{type}</span>
                          <div className="breakdown-bar">
                            <div 
                              className="breakdown-fill" 
                              style={{width: `${(count / analytics.total) * 100}%`}}
                            ></div>
                          </div>
                          <span className="breakdown-value">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="analytics-card">
                  <div className="analytics-header">
                    <h4><FaGlobe /> Internet Service</h4>
                  </div>
                  <div className="analytics-content">
                    <div className="breakdown-list">
                      {Object.entries(analytics.internetService).map(([type, count]) => (
                        <div key={type} className="breakdown-item">
                          <span className="breakdown-label">{type}</span>
                          <div className="breakdown-bar">
                            <div 
                              className="breakdown-fill blue" 
                              style={{width: `${(count / analytics.total) * 100}%`}}
                            ></div>
                          </div>
                          <span className="breakdown-value">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="analytics-card">
                  <div className="analytics-header">
                    <h4><FaCreditCard /> Payment Methods</h4>
                  </div>
                  <div className="analytics-content">
                    <div className="breakdown-list">
                      {Object.entries(analytics.paymentBreakdown).map(([method, count]) => (
                        <div key={method} className="breakdown-item">
                          <span className="breakdown-label">{method}</span>
                          <div className="breakdown-bar">
                            <div 
                              className="breakdown-fill green" 
                              style={{width: `${(count / analytics.total) * 100}%`}}
                            ></div>
                          </div>
                          <span className="breakdown-value">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="analytics-card highlight">
                  <div className="analytics-header">
                    <h4><FaStar /> Key Metrics</h4>
                  </div>
                  <div className="analytics-content">
                    <div className="metrics-grid">
                      <div className="metric-item">
                        <span className="metric-label">Total Revenue</span>
                        <span className="metric-value">${analytics.totalRevenue.toFixed(2)}</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Avg Monthly Charges</span>
                        <span className="metric-value">${analytics.avgCharges.toFixed(2)}</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Active Customers</span>
                        <span className="metric-value">{analytics.active}</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Churned Customers</span>
                        <span className="metric-value">{analytics.churned}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="insights-grid">
              <div className="insight-card warning">
                <div className="insight-icon"><FaExclamationTriangle /></div>
                <h4>High Risk Alert</h4>
                <p>{analytics.highRisk} customers are at high risk of churning. Consider targeted retention campaigns.</p>
                <div className="insight-metric">
                  <span className="metric-value">{analytics.highRisk}</span>
                  <span className="metric-label">customers</span>
                </div>
                <button className="insight-action" onClick={() => {
                  setActiveTab('customers');
                  setFilterRisk('High');
                }}>View Customers</button>
              </div>
              <div className="insight-card info">
                <div className="insight-icon"><FaLongArrowAltDown /></div>
                <h4>Churn Trend</h4>
                <p>Current churn rate is {analytics.churnRate.toFixed(1)}%. Monitor closely for changes.</p>
                <div className="insight-metric">
                  <span className="metric-value">{analytics.churnRate.toFixed(1)}%</span>
                  <span className="metric-label">churn rate</span>
                </div>
                <button className="insight-action" onClick={() => setActiveTab('analytics')}>View Trends</button>
              </div>
              <div className="insight-card success">
                <div className="insight-icon"><FaMoneyBillWave /></div>
                <h4>Revenue Impact</h4>
                <p>Potential monthly revenue at risk: ${analytics.revenueAtRisk.toFixed(2)}</p>
                <div className="insight-metric">
                  <span className="metric-value">${analytics.revenueAtRisk.toFixed(2)}</span>
                  <span className="metric-label">at risk</span>
                </div>
                <button className="insight-action" onClick={() => {
                  setActiveTab('customers');
                  setFilterRisk('High');
                }}>View Details</button>
              </div>
              <div className="insight-card">
                <div className="insight-icon"><FaClock /></div>
                <h4>Tenure Analysis</h4>
                <p>Average tenure: {analytics.avgTenure.toFixed(1)} months</p>
                <div className="insight-metric">
                  <span className="metric-value">{analytics.avgTenure.toFixed(1)}</span>
                  <span className="metric-label">months avg</span>
                </div>
                <button className="insight-action" onClick={() => {
                  setActiveTab('customers');
                  setSortBy('tenure');
                  setSortOrder('asc');
                }}>View Analysis</button>
              </div>
              <div className="insight-card">
                <div className="insight-icon"><FaBullseye /></div>
                <h4>Prediction Accuracy</h4>
                <p>Model confidence: High. Based on RandomForest classifier with 85%+ accuracy on test data.</p>
                <div className="insight-metric">
                  <span className="metric-value">85%+</span>
                  <span className="metric-label">accuracy</span>
                </div>
                <button className="insight-action" onClick={() => setActiveTab('overview')}>View Model</button>
              </div>
              <div className="insight-card">
                <div className="insight-icon"><FaGift /></div>
                <h4>Retention Strategy</h4>
                <p>Focus on customers with tenure less than 12 months and high monthly charges for maximum impact.</p>
                <button className="insight-action" onClick={() => {
                  setActiveTab('customers');
                  setSortBy('tenure');
                  setSortOrder('asc');
                }}>View Strategy</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

