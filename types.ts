
export enum Category {
  FOOD = 'Food & Drink',
  TRANSPORT = 'Transport',
  HOUSING = 'Housing/Rent',
  EDUCATION = 'Education & Books',
  ENTERTAINMENT = 'Entertainment',
  SHOPPING = 'Shopping',
  UTILITIES = 'Utilities',
  OTHER = 'Other'
}

export enum PaymentMode {
  CASH = 'Cash',
  UPI = 'UPI',
  CARD = 'Card'
}

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  paymentMode: PaymentMode;
}

export interface Budget {
  monthlyLimit: number;
  startDate: string;
}

export interface AIAnalysis {
  summary: string;
  suggestions: string[];
  healthScore: number;
  unnecessarySpending: string;
  prediction: string;
}

export interface ReceiptData {
  amount: number;
  category: Category;
  description: string;
}
