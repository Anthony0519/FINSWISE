import ExcelJS from 'exceljs';
import { ITransaction } from '../models/transaction.model';

// Generate Excel file from transactions
export const generateExcel = async (transactions: ITransaction[]): Promise<Buffer> => {
  // Create a new workbook
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Transactions');

  // Set up columns
  worksheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Type', key: 'type', width: 10 },
    { header: 'Category', key: 'category', width: 15 },
    { header: 'Amount', key: 'amount', width: 12 },
    { header: 'Description', key: 'description', width: 40 },
    { header: 'Created At', key: 'createdAt', width: 20 }
  ];

  // Style the header
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD3D3D3' }
  };

  // Add data rows
  transactions.forEach(transaction => {
    worksheet.addRow({
      date: formatDate(transaction.date),
      type: capitalizeFirstLetter(transaction.type),
      category: transaction.category,
      amount: transaction.amount,
      description: transaction.description || '',
      createdAt: formatDate(transaction.createdAt)
    });
  });

  // Format amount column
  worksheet.getColumn('amount').numFmt = '"$"#,##0.00;[Red]"$"#,##0.00';

  // Apply conditional formatting for the type column
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) {
      const typeCell = row.getCell('type');
      if (typeCell.value === 'Income') {
        typeCell.font = { color: { argb: 'FF008000' } }; // Green
      } else if (typeCell.value === 'Expense') {
        typeCell.font = { color: { argb: 'FFFF0000' } }; // Red
      }
    }
  });

  // Add a summary section
  const incomeTotal = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenseTotal = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = incomeTotal - expenseTotal;

  // Add some space before summary
  worksheet.addRow([]);
  worksheet.addRow([]);

  // Add summary rows
  const summaryRow = worksheet.addRow(['Summary']);
  summaryRow.font = { bold: true, size: 12 };

  worksheet.addRow(['Total Income', '', '', incomeTotal]);
  worksheet.addRow(['Total Expenses', '', '', expenseTotal]);

  const balanceRow = worksheet.addRow(['Balance', '', '', balance]);
  balanceRow.font = { bold: true };

  // Format summary amounts
  worksheet.getCell(`D${worksheet.rowCount - 2}`).numFmt = '"$"#,##0.00;[Red]"$"#,##0.00';
  worksheet.getCell(`D${worksheet.rowCount - 1}`).numFmt = '"$"#,##0.00;[Red]"$"#,##0.00';
  worksheet.getCell(`D${worksheet.rowCount}`).numFmt = '"$"#,##0.00;[Red]"$"#,##0.00';

  // Set balance color based on value
  if (balance < 0) {
    worksheet.getCell(`D${worksheet.rowCount}`).font = { color: { argb: 'FFFF0000' }, bold: true };
  } else {
    worksheet.getCell(`D${worksheet.rowCount}`).font = { color: { argb: 'FF008000' }, bold: true };
  }

  // Generate buffer
  const buffer =  await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};

// Helper functions
const formatDate = (date: Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const capitalizeFirstLetter = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};