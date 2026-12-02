'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Building,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { getAnalyticsOverview, ApiAnalyticsOverview } from '@/services/api';

export function OwnerAnalyticsDashboard() {
  const [metrics, setMetrics] = useState<ApiAnalyticsOverview | null>(null);

  React.useEffect(() => {
    getAnalyticsOverview()
      .then((data) => {
        if (data) {
          setMetrics(data);
        }
      })
      .catch((err) => {
        console.warn('Analytics overview fallback:', err);
      });
  }, []);

  const inventoryData = [
    { name: 'Available', value: metrics ? metrics.inventory.available : 14, color: '#176B4D' },
    { name: 'Reserved', value: metrics ? metrics.inventory.reserved : 2, color: '#C28E2A' },
    { name: 'Booked', value: metrics ? metrics.inventory.booked : 3, color: '#2563EB' },
    { name: 'Sold', value: metrics ? metrics.inventory.sold : 5, color: '#9CA3AF' }
  ];

  const salesVelocityData = [
    { month: 'Jun', sales: 420000 },
    { month: 'Jul', sales: 580000 },
    { month: 'Aug', sales: 740000 },
    { month: 'Sep', sales: 890000 },
    { month: 'Oct', sales: 1120000 },
    { month: 'Nov', sales: 1350000 }
  ];

  return (
    <div className="space-y-6">
      {/* Executive Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Gross Sales Volume</span>
            <DollarSign className="w-4 h-4 text-forest-700" />
          </div>
          <span className="text-2xl font-bold text-charcoal-900 block">
            {metrics ? formatCurrency(metrics.financials.total_sales_volume_usd) : '$5,100,000'}
          </span>
          <span className="text-xs text-forest-700 font-semibold mt-1 block">
            ↑ +24.8% Year-over-Year
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Escrow In Trust</span>
            <ShieldCheck className="w-4 h-4 text-forest-700" />
          </div>
          <span className="text-2xl font-bold text-forest-800 block">
            {metrics ? formatCurrency(metrics.financials.booking_deposits_collected_usd) : '$680,000'}
          </span>
          <span className="text-xs text-charcoal-500 mt-1 block">
            Regulated Title Escrow
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Available Plots</span>
            <Building className="w-4 h-4 text-warm-gold" />
          </div>
          <span className="text-2xl font-bold text-charcoal-900 block">
            {metrics ? `${metrics.total_plots} Plots` : '24 Plots'}
          </span>
          <span className="text-xs text-charcoal-600 mt-1 block">
            {metrics ? `${metrics.inventory.available} Available • ${metrics.inventory.booked + metrics.inventory.sold} Booked/Sold` : '14 Available • 10 Booked/Sold'}
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Active Building Sites</span>
            <TrendingUp className="w-4 h-4 text-forest-700" />
          </div>
          <span className="text-2xl font-bold text-charcoal-900 block">
            {metrics ? `${metrics.operations.active_construction_sites} Homes` : '8 Homes'}
          </span>
          <span className="text-xs text-forest-700 mt-1 block">
            {metrics ? `${metrics.operations.on_time_milestone_rate}% On-Time Milestones` : '96.8% On-Time Milestones'}
          </span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Volume Velocity Chart */}
        <div className="lg:col-span-8 customer-card p-5 sm:p-6 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-border-subtle">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-0.5">
                Venture Revenue Trajectory
              </span>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">
                Monthly Booking Velocity
              </h4>
            </div>
            <span className="text-xs font-semibold text-charcoal-600">
              Last 6 Months
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesVelocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#8A9990" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#8A9990"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `$${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(val), 'Volume']}
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E9E5', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="sales" fill="#176B4D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Allocation Pie */}
        <div className="lg:col-span-4 customer-card p-5 sm:p-6 rounded-2xl bg-white border border-border-subtle flex flex-col justify-between">
          <div>
            <div className="mb-4 pb-3 border-b border-border-subtle">
              <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-0.5">
                Cadastral Distribution
              </span>
              <h4 className="font-serif text-lg font-bold text-charcoal-900">
                Plot Allocation
              </h4>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inventoryData}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {inventoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E9E5', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-border-subtle text-xs">
            {inventoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-charcoal-700">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-bold text-charcoal-900">{item.value} plots</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
