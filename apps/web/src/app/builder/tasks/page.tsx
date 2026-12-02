'use client';

import React, { useState } from 'react';
import {
  CheckSquare,
  Clock,
  AlertCircle,
  Plus,
  Check,
  Calendar,
  HardHat
} from 'lucide-react';

export default function BuilderTasksPage() {
  const [tasks, setTasks] = useState([
    { id: '1', title: 'Verify Statuario marble veining & slab alignment with architect', milestone: 'Stage 7: Marble', status: 'IN_PROGRESS', due: 'Today, 4:00 PM', priority: 'HIGH' },
    { id: '2', title: 'Run 10-bar hydraulic pressure test on CPVC bathroom lines', milestone: 'Stage 6: Plumbing', status: 'COMPLETED', due: 'Yesterday', priority: 'HIGH' },
    { id: '3', title: 'Inspect moisture percentage in master bedroom subfloor before polishing', milestone: 'Stage 7: Marble', status: 'COMPLETED', due: 'Yesterday', priority: 'MEDIUM' },
    { id: '4', title: 'Deliver 32A EV car charger conduit pipes to parking bay', milestone: 'Stage 3: Electrical', status: 'UPCOMING', due: 'Dec 18, 2026', priority: 'LOW' },
    { id: '5', title: 'Install galvanized ceiling channels for living room cove lighting', milestone: 'Stage 8: Ceilings', status: 'IN_PROGRESS', due: 'Jan 05, 2027', priority: 'MEDIUM' }
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED' } : t
      )
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Site Task Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Daily Construction Task Queue
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Track crew activities, inspections, and material deliveries for Lot #01 duplex.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => toggleTask(task.id)}
            className="customer-card rounded-2xl p-4 sm:p-5 bg-white border border-border-subtle flex items-center justify-between gap-4 cursor-pointer hover:border-forest-700 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  task.status === 'COMPLETED'
                    ? 'bg-forest-700 text-white'
                    : 'border border-border-medium bg-ivory-100'
                }`}
              >
                {task.status === 'COMPLETED' && <Check className="w-4 h-4 stroke-[3]" />}
              </div>

              <div>
                <strong className={`text-xs sm:text-sm block ${task.status === 'COMPLETED' ? 'line-through text-charcoal-400' : 'text-charcoal-900'}`}>
                  {task.title}
                </strong>
                <div className="flex items-center gap-3 text-[11px] text-charcoal-500 mt-0.5">
                  <span>{task.milestone}</span>
                  <span>Due: {task.due}</span>
                </div>
              </div>
            </div>

            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              task.priority === 'HIGH' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-ivory-100 text-charcoal-700'
            }`}>
              {task.priority} Priority
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
