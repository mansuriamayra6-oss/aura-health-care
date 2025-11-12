import React, { useState } from 'react';
import { Workout, Meal } from '../types';
import { getWorkoutSuggestion, getRecipeSuggestion } from '../services/geminiService';
import { DumbbellIcon, UtensilsIcon, SparklesIcon } from './icons';

const FitnessTracker: React.FC = () => {
    const [workouts, setWorkouts] = useState<Workout[]>([
        { id: 1, type: 'Running', duration: 30 },
    ]);
    const [meals, setMeals] = useState<Meal[]>([
        { id: 1, name: 'Oatmeal with Berries', type: 'Breakfast', calories: 350 },
    ]);
    const [newMeal, setNewMeal] = useState({ name: '', type: 'Breakfast' as Meal['type'], calories: '' });

    const [aiPrompt, setAiPrompt] = useState('');
    const [aiSuggestion, setAiSuggestion] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [suggestionType, setSuggestionType] = useState<'workout' | 'recipe'>('workout');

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
        if (newMeal.name.trim() === '' || isNaN(cal) || cal <= 0) {
            return;
        }
        const mealToAdd: Meal = {
            id: Date.now(),
            name: newMeal.name.trim(),
            type: newMeal.type,
            calories: cal,
        };
        setMeals([...meals, mealToAdd]);
        setNewMeal({ name: '', type: 'Breakfast', calories: '' });
    };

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
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-neutral">Fitness & Nutrition</h1>
                <p className="text-gray-500 mt-1">Log your activities and meals to stay on track.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Workout Logger */}
                <div className="bg-base-100 p-6 rounded-2xl shadow-lg space-y-4">
                    <div className="flex items-center">
                        <DumbbellIcon className="w-6 h-6 text-primary" />
                        <h2 className="text-xl font-bold text-neutral ml-2">Workout Log</h2>
                    </div>
                    <ul className="space-y-2">
                        {workouts.map(w => (
                            <li key={w.id} className="flex justify-between items-center p-3 bg-base-200 rounded-lg">
                                <span>{w.type}</span>
                                <span className="font-medium">{w.duration} min</span>
                            </li>
                        ))}
                    </ul>
                    <button className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition">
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
                    {isLoading ? 'Generating...' : 'Get Suggestion'}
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
    );
};

export default FitnessTracker;