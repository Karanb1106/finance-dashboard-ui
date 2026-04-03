import { create } from 'zustand'

export type TransactionType = 'income' | 'expense'

export type Transaction = {
  id: string
  date: string
  description: string
  category: string
  amount: number
  type: TransactionType
}

export type UserRole = 'Viewer' | 'Admin'

const initialTransactions: Transaction[] = [
  { id: '1', date: '2026-03-30', description: 'Salary', category: 'Income', amount: 4500, type: 'income' },
  { id: '2', date: '2026-03-28', description: 'Rent payment', category: 'Housing', amount: 1300, type: 'expense' },
  { id: '3', date: '2026-03-24', description: 'Groceries', category: 'Food', amount: 240, type: 'expense' },
  { id: '4', date: '2026-03-23', description: 'Internet bill', category: 'Utilities', amount: 65, type: 'expense' },
  { id: '5', date: '2026-03-18', description: 'Freelance project', category: 'Income', amount: 850, type: 'income' },
  { id: '6', date: '2026-03-16', description: 'Gym membership', category: 'Health', amount: 45, type: 'expense' },
  { id: '7', date: '2026-03-12', description: 'Dinner out', category: 'Food', amount: 70, type: 'expense' },
  { id: '8', date: '2026-02-26', description: 'Electricity', category: 'Utilities', amount: 95, type: 'expense' },
  { id: '9', date: '2026-02-22', description: 'Online course', category: 'Education', amount: 120, type: 'expense' },
  { id: '10', date: '2026-02-20', description: 'Stock dividend', category: 'Income', amount: 110, type: 'income' },
  { id: '11', date: '2026-02-15', description: 'Movie and snacks', category: 'Entertainment', amount: 55, type: 'expense' },
  { id: '12', date: '2026-02-10', description: 'Insurance', category: 'Insurance', amount: 190, type: 'expense' },
  { id: '13', date: '2026-01-31', description: 'New laptop bag', category: 'Shopping', amount: 65, type: 'expense' },
  { id: '14', date: '2026-01-28', description: 'Concert ticket', category: 'Entertainment', amount: 120, type: 'expense' },
  { id: '15', date: '2026-01-25', description: 'Tax refund', category: 'Income', amount: 600, type: 'income' },
]

type State = {
  transactions: Transaction[]
  role: UserRole
  search: string
  categoryFilter: string
  typeFilter: TransactionType | 'all'
  darkMode: boolean
  setRole: (role: UserRole) => void
  setSearch: (search: string) => void
  setCategoryFilter: (category: string) => void
  setTypeFilter: (type: TransactionType | 'all') => void
  addTransaction: (tx: Transaction) => void
  updateTransaction: (tx: Transaction) => void
  removeTransaction: (id: string) => void
  toggleDarkMode: () => void
}

export const useFinanceStore = create<State>((set) => ({
  transactions: initialTransactions,
  role: 'Viewer',
  search: '',
  categoryFilter: 'All',
  typeFilter: 'all',
  darkMode: false,
  setRole: (role) => set({ role }),
  setSearch: (search) => set({ search }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  setTypeFilter: (type) => set({ typeFilter: type }),
  addTransaction: (tx) => set((state) => ({ transactions: [tx, ...state.transactions] })),
  updateTransaction: (tx) => set((state) => ({ transactions: state.transactions.map((item) => (item.id === tx.id ? tx : item)) })),
  removeTransaction: (id) => set((state) => ({ transactions: state.transactions.filter((item) => item.id !== id) })),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}))

export const categories = [
  'All',
  'Housing',
  'Food',
  'Utilities',
  'Health',
  'Entertainment',
  'Education',
  'Shopping',
  'Insurance',
  'Income',
]
