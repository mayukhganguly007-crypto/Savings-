
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  TrendingUp, 
  Wallet, 
  PieChart as PieIcon, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  History,
  AlertCircle
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Expense, Category, Budget, SavingsGoal, FinancialProfile } from './types';
import { DashboardCard } from './components/DashboardCard';
import { getBudgetHealth, suggestSavingsAllocation, calculateCategoryTotals } from './utils/financeAlgorithms';
import { getFinancialAdvice } from './services/geminiService';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

const App: React.FC = () => {
  // State
  const [income, setIncome] = useState<number>(5000);
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', amount: 120, category: 'Food', description: 'Grocery shopping', date: '2023-10-01' },
    { id: '2', amount: 50, category: 'Transport', description: 'Uber ride', date: '2023-10-02' },
    { id: '3', amount: 800, category: 'Utilities', description: 'Monthly Rent', date: '2023-10-01' },
    { id: '4', amount: 60, category: 'Entertainment', description: 'Netflix & Spotify', date: '2023-10-03' },
  ]);
  const [budgets, setBudgets] = useState<Budget[]>([
    { category: 'Food', limit: 500 },
    { category: 'Transport', limit: 200 },
    { category: 'Entertainment', limit: 300 },
    { category: 'Utilities', limit: 1000 },
    { category: 'Shopping', limit: 400 },
  ]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([
    { id: 'g1', name: 'New Laptop', target: 2000, current: 1200, deadline: '2024-03-01' },
    { id: 'g2', name: 'Emergency Fund', target: 10000, current: 3500, deadline: '2024-12-31' },
  ]);
  
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [newExpense, setNewExpense] = useState({ amount: '', category: 'Food' as Category, description: '' });
  const [aiAdvice, setAiAdvice] = useState<any>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  // Derived Data
  const totalExpenses = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  const budgetHealth = useMemo(() => getBudgetHealth(expenses, budgets), [expenses, budgets]);
  const savingsPlan = useMemo(() => suggestSavingsAllocation(income, expenses), [income, expenses]);
  const chartData = useMemo(() => {
    const totals = calculateCategoryTotals(expenses);
    return Object.keys(totals).map(cat => ({ name: cat, value: totals[cat as Category] }));
  }, [expenses]);

  // AI Logic
  const fetchAdvice = async () => {
    setIsLoadingAdvice(true);
    const profile: FinancialProfile = { monthlyIncome: income, expenses, budgets, savingsGoals };
    const advice = await getFinancialAdvice(profile);
    setAiAdvice(advice);
    setIsLoadingAdvice(false);
  };

  useEffect(() => {
    fetchAdvice();
  }, []);

  // Handlers
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.amount || !newExpense.description) return;
    
    const expense: Expense = {
      id: Date.now().toString(),
      amount: parseFloat(newExpense.amount),
      category: newExpense.category,
      description: newExpense.description,
      date: new Date().toISOString().split('T')[0]
    };
    
    setExpenses([expense, ...expenses]);
    setIsAddingExpense(false);
    setNewExpense({ amount: '', category: 'Food', description: '' });
  };

  const simulatePaymentSync = () => {
    // Simulated "Gateway" response
    const mockTx = {
      id: Math.random().toString(),
      amount: 45.99,
      category: 'Food' as Category,
      description: 'Starbucks (Auto-Sync)',
      date: new Date().toISOString().split('T')[0],
      isAutomated: true
    };
    setExpenses([mockTx, ...expenses]);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 py-4 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Wallet className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">WealthWisdom <span className="text-indigo-600">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={simulatePaymentSync}
            className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Sync Bank
          </button>
          <button 
            onClick={() => setIsAddingExpense(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            <PlusCircle className="w-5 h-5" />
            Add Expense
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8 space-y-8">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard 
            title="Monthly Income" 
            value={`$${income.toLocaleString()}`} 
            icon={<TrendingUp className="text-indigo-600" />} 
            colorClass="bg-indigo-50"
          />
          <DashboardCard 
            title="Total Expenses" 
            value={`$${totalExpenses.toLocaleString()}`} 
            subtext={`${Math.round((totalExpenses/income)*100)}% of income`}
            icon={<LayoutDashboard className="text-rose-600" />} 
            colorClass="bg-rose-50"
          />
          <DashboardCard 
            title="Total Savings" 
            value={`$${(income - totalExpenses).toLocaleString()}`} 
            icon={<Wallet className="text-emerald-600" />} 
            colorClass="bg-emerald-50"
          />
          <DashboardCard 
            title="Savings Progress" 
            value={`$${savingsGoals.reduce((a, b) => a + b.current, 0).toLocaleString()}`} 
            subtext={`${savingsGoals.length} Active Goals`}
            icon={<Sparkles className="text-amber-600" />} 
            colorClass="bg-amber-50"
          />
        </div>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Chart and Budget Health */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <PieIcon className="w-5 h-5 text-indigo-600" />
                Spending Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  {chartData.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        <span className="text-sm font-medium text-slate-600">{item.name}</span>
                      </div>
                      <span className="text-sm font-bold text-slate-800">${item.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Budget Limits</h2>
              <div className="space-y-6">
                {budgetHealth.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-slate-700">{item.category}</span>
                      <span className="text-xs text-slate-500 font-medium">
                        ${item.spent.toLocaleString()} / ${item.limit.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${item.percent > 90 ? 'bg-rose-500' : item.percent > 70 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                        style={{ width: `${item.percent}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Advisor & Activity */}
          <div className="space-y-8">
            {/* AI Advisor Card */}
            <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-xl shadow-indigo-100 relative overflow-hidden">
              <div className="absolute -right-4 -top-4 bg-indigo-800 w-24 h-24 rounded-full blur-2xl opacity-50"></div>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
                <Sparkles className="w-5 h-5 text-indigo-300" />
                AI Smart Advisor
              </h2>
              
              {isLoadingAdvice ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-4 bg-indigo-800 rounded w-3/4"></div>
                  <div className="h-4 bg-indigo-800 rounded w-1/2"></div>
                </div>
              ) : aiAdvice ? (
                <div className="space-y-4">
                  {aiAdvice.insights.slice(0, 2).map((insight: any, i: number) => (
                    <div key={i} className="bg-indigo-800/50 p-3 rounded-xl border border-indigo-700">
                      <p className="text-xs font-bold uppercase text-indigo-300 mb-1">{insight.impact} IMPACT</p>
                      <h4 className="text-sm font-bold mb-1">{insight.title}</h4>
                      <p className="text-xs text-indigo-100 leading-relaxed">{insight.description}</p>
                    </div>
                  ))}
                  <button 
                    onClick={fetchAdvice}
                    className="w-full py-2 bg-indigo-500 hover:bg-indigo-400 rounded-lg text-xs font-bold transition-colors"
                  >
                    Refresh Insights
                  </button>
                </div>
              ) : (
                <p className="text-sm text-indigo-200">Connect to Gemini to get personalized advice.</p>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  Recent Activity
                </h2>
              </div>
              <div className="space-y-4">
                {expenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-xl transition-colors group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                        {expense.category.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{expense.description}</p>
                        <p className="text-xs text-slate-500">{expense.category} • {expense.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-800">-${expense.amount.toFixed(2)}</p>
                      {expense.isAutomated && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-md font-bold">AUTO</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center justify-center gap-1 group">
                View All Activity
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      {isAddingExpense && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Add New Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Description</label>
                <input 
                  autoFocus
                  required
                  type="text" 
                  value={newExpense.description}
                  onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Grocery shopping"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Amount ($)</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    value={newExpense.amount}
                    onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
                  <select 
                    value={newExpense.category}
                    onChange={e => setNewExpense({...newExpense, category: e.target.value as Category})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Food</option>
                    <option>Transport</option>
                    <option>Entertainment</option>
                    <option>Utilities</option>
                    <option>Shopping</option>
                    <option>Health</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsAddingExpense(false)}
                  className="flex-1 py-3 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Alert for Budget Overages */}
      {budgetHealth.some(b => b.percent >= 100) && (
        <div className="fixed bottom-6 right-6 z-40 bg-rose-600 text-white px-6 py-4 rounded-2xl shadow-2xl shadow-rose-200 flex items-center gap-4 animate-bounce">
          <AlertCircle className="w-6 h-6" />
          <div>
            <p className="text-sm font-bold">Budget Alert!</p>
            <p className="text-xs opacity-90">You have exceeded a budget limit.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
