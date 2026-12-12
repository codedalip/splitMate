export const formatCurrency = (amount, currency = 'INR', symbol = '₹') => {
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  
  if (currency === 'INR' || !currency) {
    // Format using Indian Numbering Format (lakhs & crores)
    return `${symbol}${num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  return `${symbol}${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const getCategoryColor = (category) => {
  switch (category) {
    case 'Food':
    case 'Hotel':
    case 'Transport':
      return { bg: 'bg-[#1E6EF3]/15', text: 'text-[#7EBDF7]', border: 'border-[#1E6EF3]/30' };
    case 'Shopping':
    case 'Entertainment':
    case 'Fuel':
    case 'Groceries':
      return { bg: 'bg-white/[0.06]', text: 'text-slate-200', border: 'border-white/[0.12]' };
    default:
      return { bg: 'bg-white/[0.04]', text: 'text-slate-300', border: 'border-white/[0.08]' };
  }
};

export const exportToCsv = (filename, rows) => {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
  
  const csvContent = [
    keys.join(separator),
    ...rows.map((row) =>
      keys
        .map((k) => {
          let cell = row[k] === null || row[k] === undefined ? '' : row[k];
          cell = cell instanceof Date ? cell.toLocaleString() : cell.toString();
          cell = cell.replace(/"/g, '""');
          if (cell.search(/("|,|\n)/g) >= 0) {
            cell = `"${cell}"`;
          }
          return cell;
        })
        .join(separator)
    ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
