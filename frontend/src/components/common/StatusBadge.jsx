export default function StatusBadge({ value, label, color, size = 'md' }) {
  console.log('StatusBadge - color:', color, 'value:', value); // Debug
  
  const getColor = () => {
    const colors = {
      success: 'bg-success',
      danger: 'bg-danger',
      warning: 'bg-warning text-dark',
      info: 'bg-info',
      secondary: 'bg-secondary',
    };
    const result = colors[color] || 'bg-secondary';
    console.log('StatusBadge - class:', result); // Debug
    return result;
  };

  const displayLabel = label || value || '-';
  
  return (
    <span className={`badge ${getColor()}`}>
      {displayLabel}
    </span>
  );
}