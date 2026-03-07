
import React, { useState, useEffect } from 'react';
import { Reminder, HealthRecord, BloodPressureReading } from '../types';
import { CalendarIcon, FileTextIcon, HeartIcon, TrashIcon } from './icons';

// FIX: Moved ReminderItem component outside of PreventiveCare component to avoid re-definition on every render and fix key prop error.
interface ReminderItemProps {
    reminder: Reminder;
    toggleCompletion: (id: number) => void;
}

const ReminderItem: React.FC<ReminderItemProps> = ({ reminder, toggleCompletion }) => (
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
                    {new Date(reminder.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                </p>
            </div>
        </div>
    </li>
);

const mockHealthRecords: HealthRecord[] = [
    { id: 1, diagnosis: 'Hypertension', date: '2023-05-20', doctor: 'Dr. Evelyn Reed', status: 'Active' },
    { id: 2, diagnosis: 'Seasonal Allergies', date: '2024-04-10', doctor: 'Dr. Anya Sharma', status: 'Active' },
    { id: 3, diagnosis: 'Sprained Ankle', date: '2022-11-15', doctor: 'Dr. Ben Carter', status: 'Resolved' },
];

const getBPCategory = (systolic: number, diastolic: number): { category: string; className: string } => {
    if (systolic > 180 || diastolic > 120) {
        return { category: 'Hypertensive Crisis', className: 'bg-red-200 text-red-800 border-red-500' };
    }
    if (systolic >= 140 || diastolic >= 90) {
        return { category: 'Hypertension Stage 2', className: 'bg-red-100 text-red-800 border-red-400' };
    }
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
        return { category: 'Hypertension Stage 1', className: 'bg-orange-100 text-orange-800 border-orange-400' };
    }
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
        return { category: 'Elevated', className: 'bg-yellow-100 text-yellow-800 border-yellow-400' };
    }
    if (systolic < 120 && diastolic < 80) {
        return { category: 'Normal', className: 'bg-green-100 text-green-800 border-green-400' };
    }
    return { category: 'High', className: 'bg-red-100 text-red-800 border-red-400' }; // Default for other high cases
};


const PreventiveCare: React.FC = () => {
    const [reminders, setReminders] = useState<Reminder[]>([
        { id: 1, title: 'Annual Physical Check-up', date: '2024-08-15', completed: false },
        { id: 2, title: 'Dentist Appointment', date: '2024-09-05', completed: false },
        { id: 3, title: 'Eye Exam', date: '2024-11-20', completed: true },
    ]);
    const [newReminderTitle, setNewReminderTitle] = useState('');
    const [newReminderDate, setNewReminderDate] = useState('');
    
    const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(mockHealthRecords);
    const [newHealthRecord, setNewHealthRecord] = useState({
        diagnosis: '',
        doctor: '',
        date: '',
        status: 'Active' as HealthRecord['status'],
    });

    // Blood Pressure State
    const [bloodPressureReadings, setBloodPressureReadings] = useState<BloodPressureReading[]>(() => {
        try {
            const savedReadings = localStorage.getItem('bloodPressureReadings');
            return savedReadings ? JSON.parse(savedReadings) : [];
        } catch (error) {
            console.error("Error reading blood pressure readings from localStorage", error);
            return [];
        }
    });
    const [newReading, setNewReading] = useState({
        systolic: '',
        diastolic: '',
        date: new Date().toISOString().split('T')[0],
    });

    // Effect to save BP readings to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('bloodPressureReadings', JSON.stringify(bloodPressureReadings));
        } catch (error) {
            console.error("Error saving blood pressure readings to localStorage", error);
        }
    }, [bloodPressureReadings]);

    const toggleCompletion = (id: number) => {
        setReminders(reminders.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
    };

    const handleAddReminder = (e: React.FormEvent) => {
        e.preventDefault();
        if (newReminderTitle.trim() === '' || !newReminderDate) return;

        const newReminder: Reminder = {
            id: Date.now(),
            title: newReminderTitle.trim(),
            date: newReminderDate,
            completed: false,
        };

        setReminders([...reminders, newReminder]);
        setNewReminderTitle('');
        setNewReminderDate('');
    };
    
    const handleAddHealthRecord = (e: React.FormEvent) => {
        e.preventDefault();
        if (newHealthRecord.diagnosis.trim() === '' || newHealthRecord.doctor.trim() === '' || !newHealthRecord.date) return;

        const recordToAdd: HealthRecord = {
            id: Date.now(),
            diagnosis: newHealthRecord.diagnosis.trim(),
            doctor: newHealthRecord.doctor.trim(),
            date: newHealthRecord.date,
            status: newHealthRecord.status,
        };

        setHealthRecords(prev => [...prev, recordToAdd].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setNewHealthRecord({ diagnosis: '', doctor: '', date: '', status: 'Active' });
    };

    const handleAddReading = (e: React.FormEvent) => {
        e.preventDefault();
        const systolic = parseInt(newReading.systolic, 10);
        const diastolic = parseInt(newReading.diastolic, 10);
        if (isNaN(systolic) || isNaN(diastolic) || systolic <= 0 || diastolic <= 0 || !newReading.date) return;

        const readingToAdd: BloodPressureReading = {
            id: Date.now(),
            systolic,
            diastolic,
            date: newReading.date,
        };
        setBloodPressureReadings(prev => [readingToAdd, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setNewReading({ systolic: '', diastolic: '', date: new Date().toISOString().split('T')[0] });
    };

    const handleDeleteReading = (id: number) => {
        setBloodPressureReadings(bloodPressureReadings.filter(r => r.id !== id));
    };


    const upcomingReminders = reminders.filter(r => !r.completed).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const completedReminders = reminders.filter(r => r.completed);

    const statusStyles: Record<HealthRecord['status'], string> = {
        Active: 'bg-orange-100 text-orange-800',
        Resolved: 'bg-green-100 text-green-800',
    };

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Preventive Care</h1>
                <p className="text-gray-500 mt-1">Stay ahead of your health with important reminders and records.</p>
            </header>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                 <h2 className="text-xl font-bold text-neutral">Add New Reminder</h2>
                 <form onSubmit={handleAddReminder} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input 
                        type="text" 
                        placeholder="Appointment title" 
                        value={newReminderTitle}
                        onChange={(e) => setNewReminderTitle(e.target.value)}
                        className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none col-span-1 md:col-span-2"
                        required
                    />
                    <input 
                        type="date"
                        value={newReminderDate}
                        onChange={(e) => setNewReminderDate(e.target.value)}
                        className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                        required
                    />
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
                        upcomingReminders.map(r => <ReminderItem key={r.id} reminder={r} toggleCompletion={toggleCompletion} />)
                    ) : (
                        <p className="text-gray-500 text-center py-4">No upcoming appointments. You're all caught up!</p>
                    )}
                </ul>
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                <h2 className="text-xl font-bold text-neutral">Completed</h2>
                <ul className="space-y-3">
                    {completedReminders.map(r => <ReminderItem key={r.id} reminder={r} toggleCompletion={toggleCompletion} />)}
                </ul>
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                 <div className="flex items-center">
                    <HeartIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-neutral ml-2">Blood Pressure Log</h2>
                </div>
                 <form onSubmit={handleAddReading} className="space-y-3 pt-4 border-t border-base-200">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                         <input
                            type="number"
                            placeholder="Systolic (e.g., 120)"
                            value={newReading.systolic}
                            onChange={(e) => setNewReading({ ...newReading, systolic: e.target.value })}
                            className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            required
                        />
                         <input
                            type="number"
                            placeholder="Diastolic (e.g., 80)"
                            value={newReading.diastolic}
                            onChange={(e) => setNewReading({ ...newReading, diastolic: e.target.value })}
                            className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            required
                        />
                         <input
                            type="date"
                            value={newReading.date}
                            onChange={(e) => setNewReading({ ...newReading, date: e.target.value })}
                            className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            required
                        />
                    </div>
                    <button type="submit" className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                        Add Reading
                    </button>
                </form>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
                    {bloodPressureReadings.length > 0 ? (
                        bloodPressureReadings.map(reading => {
                            const { category, className } = getBPCategory(reading.systolic, reading.diastolic);
                            return (
                                <div key={reading.id} className={`p-4 rounded-lg flex items-center justify-between border-l-4 ${className}`}>
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <p className="font-bold text-lg text-neutral">{reading.systolic} / {reading.diastolic} <span className="text-sm font-normal">mmHg</span></p>
                                            <p className="text-sm text-gray-500">{new Date(reading.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                                        </div>
                                        <span className="font-semibold text-xs px-2 py-1 rounded-full">{category}</span>
                                    </div>
                                    <button onClick={() => handleDeleteReading(reading.id)} className="text-gray-400 hover:text-red-500 transition">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            )
                        })
                    ) : (
                        <p className="text-gray-500 text-center py-4">No blood pressure readings logged yet.</p>
                    )}
                </div>
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                <div className="flex items-center">
                    <FileTextIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-xl font-bold text-neutral ml-2">Health Records & Diagnosis</h2>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {healthRecords.length > 0 ? (
                        healthRecords.map(record => (
                            <div key={record.id} className="bg-base-200 p-4 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-bold text-neutral">{record.diagnosis}</h4>
                                        <p className="text-sm text-gray-500">Diagnosed by {record.doctor} on {new Date(record.date).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${statusStyles[record.status]}`}>{record.status}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                         <p className="text-gray-500 text-center py-4">No health records found. Add one below.</p>
                    )}
                </div>

                <div className="pt-4 border-t border-base-200">
                     <h3 className="text-lg font-semibold text-neutral mb-3">Add New Health Record</h3>
                     <form onSubmit={handleAddHealthRecord} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input 
                                type="text" 
                                placeholder="Diagnosis" 
                                value={newHealthRecord.diagnosis}
                                onChange={(e) => setNewHealthRecord({...newHealthRecord, diagnosis: e.target.value})}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                                required
                            />
                            <input 
                                type="text"
                                placeholder="Diagnosing Doctor" 
                                value={newHealthRecord.doctor}
                                onChange={(e) => setNewHealthRecord({...newHealthRecord, doctor: e.target.value})}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                                required
                            />
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input 
                                type="date"
                                value={newHealthRecord.date}
                                onChange={(e) => setNewHealthRecord({...newHealthRecord, date: e.target.value})}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                                required
                            />
                            <select
                                value={newHealthRecord.status}
                                onChange={(e) => setNewHealthRecord({...newHealthRecord, status: e.target.value as HealthRecord['status']})}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            >
                                <option value="Active">Active</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                            Add Health Record
                        </button>
                     </form>
                </div>
            </div>
        </div>
    );
};

export default PreventiveCare;