import { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export const ComplianceDonutChart = ({ data }) => {
  const total = useMemo(
    () => data.reduce((sum, entry) => sum + entry.value, 0),
    [data]
  );

  const compliancePercent = useMemo(() => {
    if (!data.length || total === 0) return 0;
    const compliant = data.find(
      (d) => d.name.toLowerCase() === 'compliant' || d.name.toLowerCase() === 'complete'
    );
    return compliant ? Math.round((compliant.value / total) * 100) : 0;
  }, [data, total]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400 text-sm">
        No compliance data available
      </div>
    );
  }

  return (
    <div className="relative w-full h-64" role="img" aria-label={`Compliance donut chart showing ${compliancePercent}% overall compliance`}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: '0.5rem',
              border: 'none',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
            formatter={(value, name) => [`${value}`, name]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-neutral-900">{compliancePercent}%</span>
        <span className="text-xs font-medium text-neutral-500">Compliance</span>
      </div>
    </div>
  );
};

ComplianceDonutChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
      color: PropTypes.string.isRequired,
    })
  ).isRequired,
};
