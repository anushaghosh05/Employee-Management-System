import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Users,
  Building2,
  Wallet,
  TrendingUp,
  RefreshCw,
  UsersRound,
  Lightbulb,
  IndianRupee,
  UserPlus,
  ArrowRight,
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const CHART_COLORS = [
  '#315b91',
  '#16a085',
  '#e5a443',
  '#8b78c6',
  '#d16c79',
  '#4c9da8',
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);

function Dashboard() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [employeeResponse, departmentResponse] =
        await Promise.all([
          api.get('/employees'),
          api.get('/departments'),
        ]);

      setEmployees(employeeResponse.data);
      setDepartments(departmentResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Check your backend connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Calculate workforce analytics from existing API data.
  const analytics = useMemo(() => {
    const totalSalary = employees.reduce(
      (sum, employee) => sum + Number(employee.salary || 0),
      0
    );

    const departmentStats = departments.map((department) => {
      const departmentEmployees = employees.filter(
        (employee) =>
          Number(employee.departmentId) === Number(department.id)
      );

      const departmentSalary = departmentEmployees.reduce(
        (sum, employee) => sum + Number(employee.salary || 0),
        0
      );

      return {
        id: department.id,
        name: department.departmentName,
        count: departmentEmployees.length,
        averageSalary: departmentEmployees.length
          ? departmentSalary / departmentEmployees.length
          : 0,
        totalSalary: departmentSalary,
      };
    });

    const largestDepartment = [...departmentStats].sort(
      (a, b) => b.count - a.count
    )[0];

    const highestAverageSalaryDepartment = departmentStats
      .filter((department) => department.count > 0)
      .sort((a, b) => b.averageSalary - a.averageSalary)[0];

    return {
      totalSalary,
      averageSalary: employees.length
        ? totalSalary / employees.length
        : 0,
      departmentStats,
      largestDepartment,
      highestAverageSalaryDepartment,
    };
  }, [employees, departments]);

  // Higher employee IDs are treated as more recently added.
  const recentEmployees = [...employees]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5);

  const pieData = analytics.departmentStats.filter(
    (department) => department.count > 0
  );

  const insightMessages = [];

  if (analytics.largestDepartment?.count > 0) {
    insightMessages.push({
      title: 'Largest department',
      description: `${analytics.largestDepartment.name} has ${analytics.largestDepartment.count} employee(s).`,
    });
  }

  if (analytics.highestAverageSalaryDepartment) {
    insightMessages.push({
      title: 'Highest average salary',
      description: `${analytics.highestAverageSalaryDepartment.name} has an average salary of ${formatCurrency(analytics.highestAverageSalaryDepartment.averageSalary)}.`,
    });
  }

  if (employees.length > 0) {
    insightMessages.push({
      title: 'Monthly salary expenditure',
      description: `The combined recorded monthly salaries total ${formatCurrency(analytics.totalSalary)}.`,
    });
  }

  return (
    <main className="page-container intelligence-dashboard">

      <div className="page-header intelligence-header">
        <div>
          <span className="dashboard-eyebrow">
            WORKFORCE MANAGEMENT
          </span>
          <h2>Dashboard</h2>
          <p>Workforce performance and organizational insights.</p>
        </div>

        <button
          className="btn btn-outline-primary intelligence-refresh"
          onClick={loadDashboardData}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'refresh-spin' : ''} />
          {loading ? 'Refreshing' : 'Refresh data'}
        </button>
      </div>

      <section className="quick-actions-section">
        <div className="quick-actions-heading">
          <div>
            <h5>Quick Actions</h5>
            <p>Common workforce management tasks</p>
          </div>
        </div>

        <div className="quick-actions-grid">
          <button
            className="quick-action-card"
            onClick={() => navigate('/employees', {
              state: { openAddForm: true }
            })}
          >
            <span className="quick-action-icon blue">
              <UserPlus size={20} />
            </span>
            <span className="quick-action-content">
              <strong>Add Employee</strong>
              <small>Create a new employee record</small>
            </span>
            <ArrowRight size={17} className="quick-action-arrow" />
          </button>

          <button
            className="quick-action-card"
            onClick={() => navigate('/departments', {
              state: { openAddForm: true }
            })}
          >
            <span className="quick-action-icon purple">
              <Building2 size={20} />
            </span>
            <span className="quick-action-content">
              <strong>Add Department</strong>
              <small>Create a new department</small>
            </span>
            <ArrowRight size={17} className="quick-action-arrow" />
          </button>

          <button
            className="quick-action-card"
            onClick={() => navigate('/employees')}
          >
            <span className="quick-action-icon teal">
              <Users size={20} />
            </span>
            <span className="quick-action-content">
              <strong>Employee Directory</strong>
              <small>Browse and manage employees</small>
            </span>
            <ArrowRight size={17} className="quick-action-arrow" />
          </button>

          <button
            className="quick-action-card"
            onClick={() => navigate('/departments')}
          >
            <span className="quick-action-icon orange">
              <Building2 size={20} />
            </span>
            <span className="quick-action-content">
              <strong>Departments</strong>
              <small>View department information</small>
            </span>
            <ArrowRight size={17} className="quick-action-arrow" />
          </button>
        </div>
      </section>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* KPI cards */}
      <section className="intelligence-kpis">

        <div className="intelligence-kpi">
          <div className="intelligence-kpi-icon blue">
            <Users size={20} />
          </div>
          <span>Total employees</span>
          <h3>{loading ? '—' : employees.length}</h3>
          <small>Registered workforce</small>
        </div>

        <div className="intelligence-kpi">
          <div className="intelligence-kpi-icon teal">
            <Building2 size={20} />
          </div>
          <span>Departments</span>
          <h3>{loading ? '—' : departments.length}</h3>
          <small>Organizational units</small>
        </div>

        <div className="intelligence-kpi">
          <div className="intelligence-kpi-icon purple">
            <Wallet size={20} />
          </div>
          <span>Average salary</span>
          <h3 className="currency-value">
            {loading ? '—' : formatCurrency(analytics.averageSalary)}
          </h3>
          <small>Per employee / month</small>
        </div>

        <div className="intelligence-kpi">
          <div className="intelligence-kpi-icon orange">
            <IndianRupee size={20} />
          </div>
          <span>Salary expenditure</span>
          <h3 className="currency-value">
            {loading ? '—' : formatCurrency(analytics.totalSalary)}
          </h3>
          <small>Combined monthly salaries</small>
        </div>

      </section>

      {/* Analytics charts */}
      <section className="intelligence-chart-grid">

        <div className="intelligence-panel">
          <div className="intelligence-panel-heading">
            <div>
              <h5>Department workforce</h5>
              <p>Employee count by department</p>
            </div>
            <UsersRound size={19} />
          </div>

          <div className="intelligence-chart">
            {loading ? (
              <p className="chart-message">Loading chart...</p>
            ) : analytics.departmentStats.length === 0 ? (
              <p className="chart-message">No department data available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.departmentStats}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Employees"
                    fill="#315b91"
                    radius={[5, 5, 0, 0]}
                    barSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="intelligence-panel">
          <div className="intelligence-panel-heading">
            <div>
              <h5>Workforce composition</h5>
              <p>Share of employees by department</p>
            </div>
            <TrendingUp size={19} />
          </div>

          <div className="intelligence-chart">
            {loading ? (
              <p className="chart-message">Loading chart...</p>
            ) : pieData.length === 0 ? (
              <p className="chart-message">No employee distribution available.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.id}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </section>

      {/* Smart workforce insights */}
      <section className="intelligence-panel insights-panel">
        <div className="intelligence-panel-heading">
          <div>
            <h5>Workforce insights</h5>
            <p>Automatically generated from employee records</p>
          </div>
          <Lightbulb size={20} />
        </div>

        {loading ? (
          <p className="chart-message">Calculating insights...</p>
        ) : insightMessages.length === 0 ? (
          <p className="chart-message">
            Add employees to generate workforce insights.
          </p>
        ) : (
          <div className="insight-grid">
            {insightMessages.map((insight) => (
              <div className="insight-card" key={insight.title}>
                <span>{insight.title}</span>
                <p>{insight.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent employees */}
      <section className="intelligence-panel recent-panel">
        <div className="intelligence-panel-heading">
          <div>
            <h5>Recently added employees</h5>
            <p>Latest employee records by ID</p>
          </div>
        </div>

        {loading ? (
          <p className="chart-message">Loading employees...</p>
        ) : recentEmployees.length === 0 ? (
          <p className="chart-message">No employee records found.</p>
        ) : (
          <div className="recent-employee-list">
            {recentEmployees.map((employee) => (
              <div className="recent-employee-row" key={employee.id}>
                <div className="recent-avatar">
                  {employee.firstName?.charAt(0)?.toUpperCase()}
                </div>
                <div className="recent-employee-info">
                  <strong>
                    {employee.firstName} {employee.lastName}
                  </strong>
                  <span>{employee.designation}</span>
                </div>
                <div className="recent-employee-department">
                  {employee.departmentName}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}

export default Dashboard;