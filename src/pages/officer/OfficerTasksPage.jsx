import React, { useState } from 'react';
import { CheckSquare, Clock, Plus, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const OfficerTasksPage = () => {
  const { addToast } = useToast();
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Subpoena Bank Wire Logs for CR-2026-08192', caseRef: 'CR-2026-08192', due_date: '2026-10-22', status: 'in_progress' },
    { id: 2, title: 'Analyze Host IP DNS history for fraudulent domain', caseRef: 'CR-2026-08192', due_date: '2026-10-24', status: 'pending' },
    { id: 3, title: 'Canvass 742 Evergreen neighborhood CCTV cameras', caseRef: 'CR-2026-04918', due_date: '2026-10-20', status: 'completed' },
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');

  const toggleTask = (taskId) => {
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t)));
    addToast('Task status updated.', 'info');
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask = {
      id: Date.now(),
      title: newTaskTitle,
      caseRef: 'General Investigation',
      due_date: newDueDate || 'No deadline',
      status: 'pending',
    };
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewDueDate('');
    addToast('Task added.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Investigation Tasks Roster
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Actionable follow-ups, court dates, and witness subpoena milestones.
        </p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Add Follow-Up Task</h3>
        <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
          <input
            aria-label="New investigation task title"
            type="text"
            required
            placeholder="Actionable task title..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
          />
          <input
            aria-label="New investigation task due date"
            type="date"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
          >
            Add Task
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {tasks.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50">
            <div className="flex items-start gap-3">
              <input
                aria-label={`${t.status === 'completed' ? 'Reopen' : 'Complete'} task: ${t.title}`}
                type="checkbox"
                checked={t.status === 'completed'}
                onChange={() => toggleTask(t.id)}
                className="mt-1 w-4 h-4 text-sky-600 rounded focus:ring-sky-500 cursor-pointer"
              />
              <div>
                <span className={`text-xs font-semibold block ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                  {t.title}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {t.caseRef} • Due: {t.due_date}
                </span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${t.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {t.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

