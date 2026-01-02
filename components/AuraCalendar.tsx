
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Bell, Trash2 } from 'lucide-react';
import { Reminder } from '../types';

interface AuraCalendarProps {
  reminders: Reminder[];
  onAddReminder: (r: Reminder) => void;
  onRemoveReminder: (id: string) => void;
}

const AuraCalendar: React.FC<AuraCalendarProps> = ({ reminders, onAddReminder, onRemoveReminder }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderNote, setReminderNote] = useState('');

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const days = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDayOfMonth(year, month);

  for (let i = 0; i < offset; i++) {
    days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const hasReminder = reminders.some(r => r.date === dateStr);
    
    days.push(
      <div 
        key={d} 
        onClick={() => {
          setSelectedDateStr(dateStr);
          setShowModal(true);
        }}
        className={`calendar-day group relative ${hasReminder ? 'has-reminder' : 'glass'}`}
      >
        <span className={`text-sm font-medium ${hasReminder ? 'text-purple-400 aura-text-glow' : 'text-gray-400'}`}>{d}</span>
        {hasReminder && <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-purple-500 rounded-full aura-shadow-purple animate-pulse"></div>}
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddReminder({
      id: Math.random().toString(36).substr(2, 9),
      date: selectedDateStr,
      title: reminderTitle,
      note: reminderNote
    });
    setReminderTitle('');
    setReminderNote('');
    setShowModal(false);
  };

  const dayReminders = reminders.filter(r => r.date === selectedDateStr);

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Calendar Grid */}
        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black italic tracking-tighter text-white uppercase">{monthNames[month]} <span className="text-purple-500">{year}</span></h2>
            <div className="flex gap-2">
              <button onClick={handlePrevMonth} className="p-2 glass rounded-xl hover:bg-white/10 transition-colors text-gray-400 hover:text-white"><ChevronLeft size={20}/></button>
              <button onClick={handleNextMonth} className="p-2 glass rounded-xl hover:bg-white/10 transition-colors text-gray-400 hover:text-white"><ChevronRight size={20}/></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 mb-4">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
              <div key={d} className="text-center text-[10px] font-black text-gray-600 uppercase tracking-widest">{d}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-3">
            {days}
          </div>
        </div>

        {/* Reminders List for Sidebar */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass p-8 rounded-3xl border border-white/5 h-full min-h-[400px]">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <Bell className="text-purple-500" />
              Upcoming Reminders
            </h3>
            
            <div className="space-y-4">
              {reminders.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  <p>No reminders set.<br/>Tap a date to add one.</p>
                </div>
              ) : (
                [...reminders].sort((a,b) => a.date.localeCompare(b.date)).map(r => (
                  <div key={r.id} className="p-4 rounded-2xl glass border-l-2 border-purple-500 flex justify-between items-center group transition-all hover:translate-x-1">
                    <div>
                      <div className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1">{r.date}</div>
                      <div className="font-bold text-white">{r.title}</div>
                      {r.note && <div className="text-xs text-gray-500 mt-1">{r.note}</div>}
                    </div>
                    <button 
                      onClick={() => onRemoveReminder(r.id)}
                      className="p-2 text-gray-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Reminder Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass w-full max-w-md p-8 rounded-3xl border border-white/10 relative aura-shadow-purple animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
            
            <h3 className="text-2xl font-bold mb-6">Reminder for <span className="text-purple-500">{selectedDateStr}</span></h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">What's happening?</label>
                <input 
                  autoFocus
                  required
                  value={reminderTitle}
                  onChange={e => setReminderTitle(e.target.value)}
                  placeholder="e.g. Sales Event Start"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-purple-400/50 text-sm"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500 mb-2 block font-bold">Notes</label>
                <textarea 
                  value={reminderNote}
                  onChange={e => setReminderNote(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-purple-400/50 text-sm h-24 resize-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 p-4 rounded-xl font-bold shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Set Reminder
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuraCalendar;
