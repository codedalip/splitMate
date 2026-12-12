import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ShieldCheck, Database, Sparkles, Check, Globe, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export const SettingsPage = ({ onSeedDemo, seeding }) => {
  const [defaultCurrency, setDefaultCurrency] = useState(
    localStorage.getItem('splitmate_currency') || 'INR'
  );

  const handleCurrencyChange = (curr) => {
    setDefaultCurrency(curr);
    localStorage.setItem('splitmate_currency', curr);
    toast.success(`Default currency preference set to ${curr}`);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Application Settings
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure local preferences, data synchronization, and view privacy architecture
        </p>
      </div>

      {/* Currency Settings */}
      <Card className="p-6">
        <h3 className="text-base font-extrabold text-white mb-1">
          Default Currency Preference
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Choose the default currency for new expense groups and dashboard aggregates.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: 'INR', name: 'INR (₹)', desc: 'Indian Rupee - Lakhs format' },
            { id: 'USD', name: 'USD ($)', desc: 'US Dollar' },
            { id: 'EUR', name: 'EUR (€)', desc: 'Euro' },
          ].map((item) => {
            const isSelected = defaultCurrency === item.id;
            return (
              <div
                key={item.id}
                onClick={() => handleCurrencyChange(item.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#1E6EF3] bg-[#1E6EF3]/15 ring-2 ring-[#1E6EF3]/20'
                    : 'border-white/[0.08] bg-[#0D1320] hover:border-white/[0.2]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-sm text-white">
                    {item.name}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-[#1E6EF3]" />}
                </div>
                <span className="text-xs text-slate-400">{item.desc}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* No-Auth & Data Security Architecture */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#1E6EF3] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white mb-1">
              Zero-Login Architecture
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              SplitMate is designed to eliminate registration barriers so that groups of friends traveling together can start recording bills immediately. Each group has a unique, cryptographically random ID. Anyone with the URL can view and participate.
            </p>
          </div>
        </div>
      </Card>

      {/* Database & Demo Data */}
      <Card className="p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#1E6EF3] flex items-center justify-center shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-extrabold text-white mb-1">
              Database Persistence
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              All groups, expenses, and settlements are persisted to MongoDB or the local persistent file storage layer. You can reset or reload the demo Goa trip and Roommates flat anytime.
            </p>

            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={onSeedDemo}
              loading={seeding}
              className="text-xs"
            >
              Reset / Reload Sample Demo Data
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
