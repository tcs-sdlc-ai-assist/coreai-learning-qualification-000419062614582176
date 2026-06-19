import PropTypes from 'prop-types';
import clsx from 'clsx';

export function Card({ children, className, padding = true }) {
  return (
    <div
      className={clsx(
        'bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow duration-200',
        padding && 'p-6',
        className
      )}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  padding: PropTypes.bool,
};
