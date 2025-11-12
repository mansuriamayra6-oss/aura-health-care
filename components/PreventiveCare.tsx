
import React, { useState } from 'react';
import { Reminder } from '../types';
import { CalendarIcon } from './icons';

const PreventiveCare: React.FC = () => {
    const [reminders, setReminders] = useState<Reminder[]>([
        { id: 1, title: 'Annual Physical Check-up', date: '2024-08-15', completed: false },
        { id: 2, title: 'Dentist Appointment', date: '2024-09-05', completed: false },
        { id: 3, title: 'Eye Exam', date: '2024-11-20', completed: true },
    ]);

    const toggleCompletion = (id: number) => {
        setReminders(reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
    };

    const upcomingReminders = reminders.filter(r => !r.completed).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const completedReminders = reminders.filter(r => r.completed);

    const ReminderItem = ({ reminder }: { reminder: Reminder }) => (
        <li className="flex items-center justify-between p-4 bg-base-200 rounded-lg">
            <div className="flex items-center">
                <input
                    type="checkbox"
                    checked={reminder.completed}
                    onChange={() => toggleCompletion(reminder.id)}
                    className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                />
                <div className="ml-4">
                    <p className={`font-medium ${reminder.completed ? 'line-through text-gray-500' : 'text-neutral'}`}>
                        {reminder.title}
                    </p>
                    <p className={`text-sm ${reminder.completed ? 'text-gray-400' : 'text-gray-500'}`}>
                        {new Date(reminder.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>
        </li>
    );

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Preventive Care</h1>
                <p className="text-gray-500 mt-1">Stay ahead of your health with important reminders.</p>
            </header>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                 <h2 className="text-xl font-bold text-neutral">Add New Reminder</h2>
                 <form className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="text" placeholder="Appointment title" className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none col-span-1 md:col-span-2"/>
                    <input type="date" className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"/>
                    <button type="submit" className="w-full md:col-span-3 py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                        Add Reminder
                    </button>
                 </form>
            </div>
            
            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-center">
                    <CalendarIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-neutral ml-2">Upcoming</h2>
                </div>
                <ul className="space-y-3">
                    {upcomingReminders.length > 0 ? (
                        upcomingReminders.map(r => <ReminderItem key={r.id} reminder={r} />)
                    ) : (
                        <p className="text-gray-500 text-center py-4">No upcoming appointments. You're all caught up!</p>
                    )}
                </ul>
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                <h2 className="text-xl font-bold text-neutral">Completed</h2>
                <ul className="space-y-3">
                    {completedReminders.map(r => <ReminderItem key={r.id} reminder={r} />)}
                </ul>
            </div>
        </div>
    );
};

export default PreventiveCare;
