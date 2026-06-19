import PropTypes from 'prop-types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const ExceptionTrendsBarChart = ({ data }) => {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-neutral-400 text-sm">
        No exception trend data available
      </div>
    );
  }

  return (
    <div className="w-full h-64" role="img" aria-label="Exception trends bar chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#737373' }}
            tickLine={false}
            axisLine={{ stroke: '#d4d4d4' }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#737373' }}
            tickLine={false}
            axisLine={{ stroke: '#d4d4d4' }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '0.5rem',
              border: 'none',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
            formatter={(value) => [`${value}`, 'Exceptions']}
            labelStyle={{ fontWeight: 600, color: '#262626' }}
          />
          <Bar
            dataKey="count"
            fill="var(--color-primary-500, #6366f1)"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

ExceptionTrendsBarChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
    })
  ).isRequired,
};
