import React, { useState } from 'react';
import { Workout, Meal } from '../types';
import { getWorkoutSuggestion, getRecipeSuggestion } from '../services/geminiService';
import { DumbbellIcon, UtensilsIcon, SparklesIcon, FitnessIcon, RunningIcon, YogaIcon, CyclingIcon, TrashIcon } from './icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const FitnessTracker: React.FC = () => {
    const [workouts, setWorkouts] = useState<Workout[]>([
        { id: 1, type: 'Running', duration: 30, date: '2024-07-28', caloriesBurned: 300, intensity: 'Medium', notes: 'Felt great today!' },
        { id: 2, type: 'Weightlifting', duration: 60, date: '2024-07-27', caloriesBurned: 400, intensity: 'High', notes: 'New PR on bench press.' },
        { id: 3, type: 'Yoga', duration: 45, date: '2024-07-26', caloriesBurned: 150, intensity: 'Low' },
    ]);
    const [meals, setMeals] = useState<Meal[]>([
        { id: 1, name: 'Oatmeal with Berries', type: 'Breakfast', calories: 350 },
    ]);
    const [newMeal, setNewMeal] = useState({ name: '', type: 'Breakfast' as Meal['type'], calories: '' });
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiSuggestion, setAiSuggestion] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [suggestionType, setSuggestionType] = useState<'workout' | 'recipe'>('workout');

    // Workout Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    // FIX: Changed 'Medium' as const to 'Medium' as Workout['intensity'] to allow the newWorkout state to hold any valid intensity value, not just 'Medium'. This resolves the type error in the intensity select dropdown.
    const initialWorkoutState = { type: 'Running', duration: '', date: new Date().toISOString().split('T')[0], caloriesBurned: '', intensity: 'Medium' as Workout['intensity'], notes: '' };
    const [newWorkout, setNewWorkout] = useState(initialWorkoutState);

    const handleGetSuggestion = async () => {
        if (!aiPrompt.trim()) return;
        setIsLoading(true);
        setAiSuggestion('');
        try {
            const result = suggestionType === 'workout' 
                ? await getWorkoutSuggestion(aiPrompt)
                : await getRecipeSuggestion(aiPrompt);
            setAiSuggestion(result);
        } catch (error) {
            setAiSuggestion('An error occurred while getting your suggestion.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddMeal = (e: React.FormEvent) => {
        e.preventDefault();
        const cal = parseInt(newMeal.calories, 10);
        if (newMeal.name.trim() === '' || isNaN(cal) || cal <= 0) return;
        const mealToAdd: Meal = {
            id: Date.now(),
            name: newMeal.name.trim(),
            type: newMeal.type,
            calories: cal,
        };
        setMeals([...meals, mealToAdd]);
        setNewMeal({ name: '', type: 'Breakfast', calories: '' });
    };

    const handleDeleteWorkout = (id: number) => {
        setWorkouts(workouts.filter(w => w.id !== id));
    };

    const handleSaveWorkout = (e: React.FormEvent) => {
        e.preventDefault();
        const duration = parseInt(newWorkout.duration, 10);
        const calories = parseInt(newWorkout.caloriesBurned, 10);
        if (isNaN(duration) || duration <= 0 || isNaN(calories) || calories <=0 || !newWorkout.date) return;
        
        const workoutToAdd: Workout = {
            id: Date.now(),
            type: newWorkout.type,
            duration,
            date: newWorkout.date,
            caloriesBurned: calories,
            intensity: newWorkout.intensity,
            notes: newWorkout.notes,
        };
        setWorkouts(prev => [...prev, workoutToAdd].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setNewWorkout(initialWorkoutState);
        setIsModalOpen(false);
    };

    const getWorkoutIcon = (type: string) => {
        const lowerType = type.toLowerCase();
        if (lowerType.includes('run')) return <RunningIcon className="w-8 h-8 text-white" />;
        if (lowerType.includes('lift') || lowerType.includes('weight')) return <DumbbellIcon className="w-8 h-8 text-white" />;
        if (lowerType.includes('yoga')) return <YogaIcon className="w-8 h-8 text-white" />;
        if (lowerType.includes('cycl') || lowerType.includes('bike')) return <CyclingIcon className="w-8 h-8 text-white" />;
        return <FitnessIcon className="w-8 h-8 text-white" />;
    };

    const intensityColor = {
        Low: 'bg-green-500',
        Medium: 'bg-yellow-500',
        High: 'bg-red-500',
    };

    // Chart Data
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const chartData = last7Days.map(date => {
        const dayWorkouts = workouts.filter(w => w.date === date);
        const totalMinutes = dayWorkouts.reduce((sum, w) => sum + w.duration, 0);
        return {
            name: new Date(date).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
            minutes: totalMinutes,
        };
    });

    const formattedSuggestion = aiSuggestion.split('\n').map((line, index) => {
        if (line.startsWith('* ') || line.startsWith('- ')) {
            return <li key={index} className="ml-4 list-disc">{line.substring(2)}</li>;
        }
        if (/^\d+\./.test(line)) {
            return <li key={index} className="ml-4 list-decimal">{line.substring(line.indexOf(' ') + 1)}</li>
        }
        if (line.trim().length === 0) {
            return <br key={index} />;
        }
        return <p key={index} className="mb-2">{line}</p>;
    });
    
    return (
        <>
            <div className="space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-neutral">Fitness & Nutrition</h1>
                    <p className="text-gray-500 mt-1">Log your activities and meals to stay on track.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Workout Logger */}
                    <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4 flex flex-col">
                        <div className="flex items-center">
                            <DumbbellIcon className="w-6 h-6 text-primary" />
                            <h2 className="text-xl font-bold text-neutral ml-2">Workout Log</h2>
                        </div>
                        
                        <div>
                            <h3 className="font-semibold text-neutral mb-2">Weekly Progress</h3>
                            <div style={{ width: '100%', height: 150 }}>
                                <ResponsiveContainer>
                                    <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                                        <YAxis unit="m" tickLine={false} axisLine={false} fontSize={12} />
                                        <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '0.5rem', border: 'none' }}/>
                                        <Bar dataKey="minutes" fill="#27F5F5" radius={[4, 4, 0, 0]} barSize={20} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="flex-grow space-y-3 max-h-96 overflow-y-auto pr-2">
                            {workouts.map(w => (
                                <div key={w.id} className="bg-base-200 p-4 rounded-lg flex items-start gap-4">
                                    <div className={`p-3 rounded-full bg-primary`}>
                                        {getWorkoutIcon(w.type)}
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex justify-between items-center">
                                            <h4 className="font-bold text-neutral">{w.type}</h4>
                                            <span className={`px-2 py-1 text-xs font-bold rounded-full text-white ${intensityColor[w.intensity]}`}>{w.intensity}</span>
                                        </div>
                                        <p className="text-sm text-gray-500">{new Date(w.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                                        <div className="flex gap-4 text-sm mt-2">
                                            <span><strong>{w.duration}</strong> min</span>
                                            <span><strong>{w.caloriesBurned}</strong> kcal</span>
                                        </div>
                                        {w.notes && <p className="text-xs text-gray-600 mt-2 bg-base-100 p-2 rounded">{w.notes}</p>}
                                    </div>
                                    <button onClick={() => handleDeleteWorkout(w.id)} className="text-gray-400 hover:text-red-500 transition">
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setIsModalOpen(true)} className="w-full mt-auto py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
                            Add Workout
                        </button>
                    </div>

                    {/* Nutrition Logger */}
                    <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                        <div className="flex items-center">
                            <UtensilsIcon className="w-6 h-6 text-secondary" />
                            <h2 className="text-xl font-bold text-neutral ml-2">Nutrition Log</h2>
                        </div>
                        <div className="max-h-48 overflow-y-auto pr-2">
                            <ul className="space-y-2">
                                {meals.map(m => (
                                    <li key={m.id} className="flex justify-between items-center p-3 bg-base-200 rounded-lg">
                                        <span>{m.name} <span className="text-sm text-gray-500">({m.type})</span></span>
                                        <span className="font-medium">{m.calories} kcal</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <form onSubmit={handleAddMeal} className="space-y-3 pt-4 border-t border-base-200">
                            <h3 className="font-semibold text-neutral">Log a new meal</h3>
                            <input
                                type="text"
                                placeholder="Meal name"
                                value={newMeal.name}
                                onChange={(e) => setNewMeal({ ...newMeal, name: e.target.value })}
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-secondary focus:outline-none"
                                required
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={newMeal.type}
                                    onChange={(e) => setNewMeal({ ...newMeal, type: e.target.value as Meal['type'] })}
                                    className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-secondary focus:outline-none"
                                >
                                    <option value="Breakfast">Breakfast</option>
                                    <option value="Lunch">Lunch</option>
                                    <option value="Dinner">Dinner</option>
                                    <option value="Snack">Snack</option>
                                </select>
                                <input
                                    type="number"
                                    placeholder="Calories"
                                    value={newMeal.calories}
                                    onChange={(e) => setNewMeal({ ...newMeal, calories: e.target.value })}
                                    className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-secondary focus:outline-none"
                                    required
                                    min="1"
                                />
                            </div>
                            <button type="submit" className="w-full py-2 px-4 bg-secondary text-secondary-content rounded-lg font-semibold hover:bg-secondary-focus transition">
                                Add Meal
                            </button>
                        </form>
                    </div>
                </div>

                {/* AI Suggestions */}
                <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                    <div className="flex items-center">
                        <SparklesIcon className="w-6 h-6 text-accent" />
                        <h2 className="text-xl font-bold text-neutral ml-2">Get AI Suggestions</h2>
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={() => setSuggestionType('workout')} className={`px-4 py-2 rounded-lg font-semibold transition ${suggestionType === 'workout' ? 'bg-primary text-primary-content' : 'bg-base-200'}`}>Workout Idea</button>
                        <button onClick={() => setSuggestionType('recipe')} className={`px-4 py-2 rounded-lg font-semibold transition ${suggestionType === 'recipe' ? 'bg-secondary text-secondary-content' : 'bg-base-200'}`}>Healthy Recipe</button>
                    </div>
                    <textarea
                        className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                        rows={3}
                        placeholder={suggestionType === 'workout' ? "e.g., a 30-minute bodyweight workout for beginners" : "e.g., a quick and healthy vegetarian dinner"}
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                    />
                    <button 
                        onClick={handleGetSuggestion}
                        disabled={isLoading}
                        className="w-full py-2 px-4 bg-accent text-white rounded-lg font-semibold hover:opacity-90 transition disabled:bg-gray-400"
                    >
                        {isLoading ? 'Thinking...' : 'Get Suggestion'}
                    </button>
                    {aiSuggestion && (
                        <div className="p-4 bg-base-200 rounded-lg max-h-96 overflow-y-auto">
                            <div className="prose prose-sm max-w-none">
                            {formattedSuggestion}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Workout Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-lg">
                        <h2 className="text-2xl font-bold text-neutral mb-4">Log New Workout</h2>
                        <form onSubmit={handleSaveWorkout} className="space-y-4">
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Workout Type</label>
                                    <select value={newWorkout.type} onChange={e => setNewWorkout({...newWorkout, type: e.target.value})} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none">
                                        <option>Running</option>
                                        <option>Weightlifting</option>
                                        <option>Cycling</option>
                                        <option>Yoga</option>
                                        <option>Swimming</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
                                    <input type="date" value={newWorkout.date} onChange={e => setNewWorkout({...newWorkout, date: e.target.value})} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none" required />
                                </div>
                             </div>
                             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Duration (min)</label>
                                    <input type="number" placeholder="30" value={newWorkout.duration} onChange={e => setNewWorkout({...newWorkout, duration: e.target.value})} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none" required min="1" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Calories Burned</label>
                                    <input type="number" placeholder="300" value={newWorkout.caloriesBurned} onChange={e => setNewWorkout({...newWorkout, caloriesBurned: e.target.value})} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none" required min="1" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Intensity</label>
                                    <select value={newWorkout.intensity} onChange={e => setNewWorkout({...newWorkout, intensity: e.target.value as Workout['intensity']})} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none">
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>
                             </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Notes / Personal Records</label>
                                <textarea placeholder="e.g., New 5k record!" value={newWorkout.notes} onChange={e => setNewWorkout({...newWorkout, notes: e.target.value})} rows={3} className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none" />
                             </div>
                             <div className="flex justify-end gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg bg-base-200 text-neutral font-semibold hover:bg-base-300 transition">Cancel</button>
                                <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-primary-content font-semibold hover:bg-primary-focus transition">Save Workout</button>
                             </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default FitnessTracker;