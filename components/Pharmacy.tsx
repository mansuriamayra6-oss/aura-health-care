
import React, { useState, useMemo, useRef } from 'react';
import { Medicine, CartItem, UserDocument } from '../types';
import { getMedicineInfo } from '../services/geminiService';
import { SparklesIcon, UploadIcon, FileTextIcon, BellIcon, ClockIcon, HeartIcon } from './icons';

const mockMedicines: Medicine[] = [
    { id: 1, name: 'Paracetamol 500mg', price: 5.99, imageUrl: 'https://i.imgur.com/8QpW5QG.png', requiresPrescription: false },
    { id: 2, name: 'Ibuprofen 200mg', price: 7.49, imageUrl: 'https://i.imgur.com/K3bYQ4H.png', requiresPrescription: false },
    { id: 3, name: 'Amoxicillin 250mg', price: 15.20, imageUrl: 'https://i.imgur.com/s2lW3kU.png', requiresPrescription: true },
    { id: 4, name: 'Loratadine 10mg', price: 12.99, imageUrl: 'https://i.imgur.com/o2vHjXz.png', requiresPrescription: false },
    { id: 5, name: 'Omeprazole 20mg', price: 20.50, imageUrl: 'https://i.imgur.com/6XAvRk9.png', requiresPrescription: true },
    { id: 6, name: 'Vitamin C 1000mg', price: 9.99, imageUrl: 'https://i.imgur.com/JtV2ZJp.png', requiresPrescription: false },
];

const Pharmacy: React.FC = () => {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
    const [aiInfo, setAiInfo] = useState('');
    const [isLoadingAiInfo, setIsLoadingAiInfo] = useState(false);
    const [checkoutMessage, setCheckoutMessage] = useState('');
    
    // Reminder state
    const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
    const [reminderMed, setReminderMed] = useState<Medicine | null>(null);
    const [reminderTime, setReminderTime] = useState('08:00');
    const [reminderFrequency, setReminderFrequency] = useState('Once daily');
    const [reminderSuccess, setReminderSuccess] = useState(false);

    // Prescription upload state
    const [prescriptions, setPrescriptions] = useState<UserDocument[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [fileToUpload, setFileToUpload] = useState<File | null>(null);

    const filteredMedicines = useMemo(() =>
        mockMedicines.filter(med => med.name.toLowerCase().includes(searchTerm.toLowerCase())),
        [searchTerm]
    );

    const handleAddToCart = (medicine: Medicine) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.medicine.id === medicine.id);
            if (existingItem) {
                return prevCart.map(item =>
                    item.medicine.id === medicine.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { medicine, quantity: 1 }];
        });

        // Prompt for reminder if prescription required
        if (medicine.requiresPrescription) {
            setReminderMed(medicine);
            setIsReminderModalOpen(true);
        }
    };

    const handleUpdateQuantity = (medicineId: number, quantity: number) => {
        setCart(prevCart => {
            if (quantity <= 0) {
                return prevCart.filter(item => item.medicine.id !== medicineId);
            }
            return prevCart.map(item =>
                item.medicine.id === medicineId ? { ...item, quantity } : item
            );
        });
    };
    
    const handleLearnMore = async (medicine: Medicine) => {
        setSelectedMedicine(medicine);
        setIsInfoModalOpen(true);
        setIsLoadingAiInfo(true);
        setAiInfo('');
        const info = await getMedicineInfo(medicine.name);
        setAiInfo(info);
        setIsLoadingAiInfo(false);
    };

    const handleSetReminder = () => {
        setReminderSuccess(true);
        setTimeout(() => {
            setIsReminderModalOpen(false);
            setReminderSuccess(false);
            setReminderMed(null);
        }, 2500);
        
        // Logic to sync with PreventiveCare could go here in a real app
        const savedReminders = JSON.parse(localStorage.getItem('medicationReminders') || '[]');
        savedReminders.push({
            id: Date.now(),
            medName: reminderMed?.name,
            time: reminderTime,
            frequency: reminderFrequency,
            active: true
        });
        localStorage.setItem('medicationReminders', JSON.stringify(savedReminders));
    };

    const handleCheckout = () => {
        const requiresPrescription = cart.some(item => item.medicine.requiresPrescription);
        if (requiresPrescription) {
            setCheckoutMessage("Your order contains items that require a prescription. A pharmacist will contact you shortly to verify your prescription details. Thank you!");
        } else {
            setCheckoutMessage("Your order has been placed successfully! It will be shipped within 2-3 business days. Thank you for your purchase!");
        }
        setCart([]);
        setTimeout(() => {
          setIsCartOpen(false);
          setCheckoutMessage('');
        }, 5000);
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileToUpload(file);
            setIsUploadModalOpen(true);
        }
        event.target.value = ''; // Reset file input
    };

    const handleConfirmUpload = () => {
        if (!fileToUpload) return;

        const newDoc: UserDocument = {
            id: Date.now(),
            name: fileToUpload.name,
            type: 'Prescription',
            uploadDate: new Date().toISOString().split('T')[0],
            content: `Uploaded file: ${fileToUpload.name}`, // In a real app, you would upload this to a server
        };

        setPrescriptions(prevDocs => [newDoc, ...prevDocs]);
        setIsUploadModalOpen(false);
        setFileToUpload(null);
    };

    const cartTotal = cart.reduce((total, item) => total + item.medicine.price * item.quantity, 0);
    const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);
    
    const formattedAiInfo = aiInfo.split('\n').map((line, index) => {
        if (line.startsWith('* ') || line.startsWith('- ')) {
            return <li key={index} className="ml-4 list-disc">{line.substring(2)}</li>;
        }
        if (line.startsWith('**Disclaimer')) {
            return <p key={index} className="mt-4 pt-4 border-t border-base-300 font-semibold text-sm text-yellow-700">{line.replace(/\*\*/g, '')}</p>;
        }
        if (line.trim().length === 0) {
            return <br key={index} />;
        }
        return <p key={index} className="mb-2">{line}</p>;
    });

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-neutral">Pharmacy</h1>
                    <p className="text-gray-500 mt-1">Order medicines and wellness products to your doorstep.</p>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                    />
                    <button
                        onClick={handleUploadClick}
                        className="px-4 py-2 bg-secondary text-secondary-content rounded-lg font-semibold hover:bg-secondary-focus transition flex items-center gap-2"
                    >
                        <UploadIcon className="w-5 h-5" />
                        <span>Upload Prescription</span>
                    </button>
                    <button onClick={() => setIsCartOpen(true)} className="relative px-4 py-2 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                        <span>View Cart</span>
                        {cartItemCount > 0 && <span className="absolute -top-2 -right-2 bg-accent text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{cartItemCount}</span>}
                    </button>
                </div>
            </header>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg">
                <input
                    type="text"
                    placeholder="Search for medicines..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                />
            </div>

            <div className="bg-base-100 p-6 rounded-2xl shadow-lg">
                <h2 className="text-xl font-bold text-neutral mb-4">Your Uploaded Prescriptions</h2>
                <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {prescriptions.length > 0 ? prescriptions.map(doc => (
                        <div key={doc.id} className="bg-base-200 p-3 rounded-lg flex items-center gap-3">
                            <FileTextIcon className="w-5 h-5 text-primary flex-shrink-0" />
                            <div>
                                <p className="font-semibold text-neutral text-sm">{doc.name}</p>
                                <p className="text-xs text-gray-500">Uploaded on {new Date(doc.uploadDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-center text-gray-500 py-4">No prescriptions uploaded yet.</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredMedicines.map(med => (
                    <div key={med.id} className="bg-base-100 rounded-2xl shadow-lg flex flex-col overflow-hidden transition-transform transform hover:scale-105">
                        <div className="p-4 bg-gray-100 flex justify-center items-center h-40">
                          <img src={med.imageUrl} alt={med.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="p-4 flex flex-col flex-grow">
                            <h3 className="font-bold text-neutral flex-grow">{med.name}</h3>
                            {med.requiresPrescription && <p className="text-xs text-red-500 font-semibold mt-1">Prescription required</p>}
                            <p className="text-lg font-bold text-primary my-2">${med.price.toFixed(2)}</p>
                            <div className="space-y-2 mt-auto">
                                <button onClick={() => handleAddToCart(med)} className="w-full py-2 px-4 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition text-sm">Add to Cart</button>
                                <button onClick={() => handleLearnMore(med)} className="w-full py-2 px-4 bg-base-200 text-neutral rounded-lg font-semibold hover:bg-base-300 transition text-sm flex items-center justify-center gap-1">
                                    <SparklesIcon className="w-4 h-4 text-accent"/> AI Info
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Cart Modal */}
            {isCartOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-2xl flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center mb-4">
                             <h2 className="text-2xl font-bold text-neutral">Shopping Cart</h2>
                             <button onClick={() => setIsCartOpen(false)} className="text-gray-500 hover:text-gray-800">&times;</button>
                        </div>
                        {checkoutMessage ? (
                            <div className="flex-grow flex items-center justify-center text-center p-8">
                                <p className="text-lg text-neutral">{checkoutMessage}</p>
                            </div>
                        ) : cart.length === 0 ? (
                             <p className="text-center text-gray-500 py-8">Your cart is empty.</p>
                        ) : (
                            <>
                                <div className="flex-grow overflow-y-auto -mr-4 pr-4 space-y-4">
                                    {cart.map(item => (
                                        <div key={item.medicine.id} className="flex items-center gap-4">
                                            <img src={item.medicine.imageUrl} alt={item.medicine.name} className="w-16 h-16 object-contain bg-gray-100 rounded-lg p-1" />
                                            <div className="flex-grow">
                                                <p className="font-semibold">{item.medicine.name}</p>
                                                <p className="text-sm text-gray-500">${item.medicine.price.toFixed(2)}</p>
                                            </div>
                                            <input type="number" value={item.quantity} onChange={e => handleUpdateQuantity(item.medicine.id, parseInt(e.target.value, 10))} className="w-16 p-2 text-center bg-base-200 rounded-lg border border-base-300"/>
                                            <p className="font-bold w-20 text-right">${(item.medicine.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 pt-4 border-t border-base-300">
                                    <div className="flex justify-between items-center text-xl font-bold">
                                        <span>Total:</span>
                                        <span>${cartTotal.toFixed(2)}</span>
                                    </div>
                                    <button onClick={handleCheckout} className="w-full mt-4 py-3 px-4 bg-secondary text-secondary-content rounded-lg font-semibold hover:bg-secondary-focus transition">
                                        Proceed to Checkout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
            
            {/* AI Info Modal */}
            {isInfoModalOpen && selectedMedicine && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-neutral">{selectedMedicine.name}</h2>
                             <button onClick={() => setIsInfoModalOpen(false)} className="text-gray-500 hover:text-gray-800 text-3xl">&times;</button>
                        </div>
                        <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                          {isLoadingAiInfo ? (
                              <div className="flex items-center justify-center h-48">
                                  <p className="text-gray-500 animate-pulse text-center">Consulting Prime AI for dosage & details...</p>
                              </div>
                          ) : (
                              <div className="space-y-4">
                                <div className="prose prose-sm max-w-none text-gray-700">{formattedAiInfo}</div>
                                <div className="pt-4 border-t border-base-300 flex justify-center">
                                    <button 
                                        onClick={() => {
                                            setIsInfoModalOpen(false);
                                            setReminderMed(selectedMedicine);
                                            setIsReminderModalOpen(true);
                                        }}
                                        className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-content rounded-xl font-bold hover:bg-primary-focus shadow-lg transition transform hover:-translate-y-1"
                                    >
                                        <BellIcon className="w-5 h-5" />
                                        <span>Set Smart Reminder</span>
                                    </button>
                                </div>
                              </div>
                          )}
                        </div>
                    </div>
                </div>
            )}

            {/* AI-Powered Reminder Modal */}
            {isReminderModalOpen && reminderMed && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
                    <div className="bg-base-100 rounded-[2rem] shadow-2xl p-8 w-full max-w-md relative overflow-hidden">
                        {reminderSuccess ? (
                            <div className="text-center py-10 animate-fade-in">
                                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-neutral">Reminder Set!</h2>
                                <p className="text-gray-500 mt-2">We'll alert you for your {reminderMed.name}.</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-3 bg-primary/10 rounded-2xl">
                                        <HeartIcon className="w-8 h-8 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-neutral">Set a Schedule</h2>
                                        <p className="text-sm text-gray-500">Suggested for {reminderMed.name}</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-5">
                                    <div className="bg-base-200 p-4 rounded-2xl space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Time of Day</label>
                                            <div className="flex items-center gap-3 bg-base-100 p-3 rounded-xl border border-base-300">
                                                <ClockIcon className="w-5 h-5 text-primary" />
                                                <input 
                                                    type="time" 
                                                    value={reminderTime}
                                                    onChange={(e) => setReminderTime(e.target.value)}
                                                    className="bg-transparent focus:outline-none w-full font-medium text-neutral"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Frequency</label>
                                            <select 
                                                value={reminderFrequency}
                                                onChange={(e) => setReminderFrequency(e.target.value)}
                                                className="w-full p-3 bg-base-100 rounded-xl border border-base-300 font-medium text-neutral focus:ring-2 focus:ring-primary focus:outline-none"
                                            >
                                                <option>Once daily</option>
                                                <option>Twice daily</option>
                                                <option>Three times daily</option>
                                                <option>Every other day</option>
                                                <option>As needed</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <p className="text-xs text-center text-gray-400">
                                        Prime AI suggests consistent timing for {reminderMed.requiresPrescription ? 'this prescription' : 'best results'}.
                                    </p>

                                    <div className="flex gap-4">
                                        <button 
                                            onClick={() => setIsReminderModalOpen(false)}
                                            className="flex-1 py-3 text-sm font-bold text-neutral hover:bg-base-200 rounded-xl transition"
                                        >
                                            Not now
                                        </button>
                                        <button 
                                            onClick={handleSetReminder}
                                            className="flex-1 py-3 text-sm font-bold bg-primary text-white rounded-xl shadow-lg hover:bg-primary-focus transition"
                                        >
                                            Activate
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && fileToUpload && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-md">
                        <h2 className="text-2xl font-bold text-neutral mb-4">Confirm Prescription Upload</h2>
                        <p className="text-gray-600 mb-2">You are about to upload:</p>
                        <p className="font-semibold text-neutral bg-base-200 p-3 rounded-lg mb-4 break-words">{fileToUpload.name}</p>
                        
                        <div className="flex justify-end gap-4 pt-6">
                            <button 
                                type="button" 
                                onClick={() => {
                                    setIsUploadModalOpen(false);
                                    setFileToUpload(null);
                                }} 
                                className="px-4 py-2 rounded-lg bg-base-200 text-neutral font-semibold hover:bg-base-300 transition"
                            >
                                Cancel
                            </button>
                            <button 
                                type="button" 
                                onClick={handleConfirmUpload} 
                                className="px-4 py-2 rounded-lg bg-primary text-primary-content font-semibold hover:bg-primary-focus transition"
                            >
                                Confirm Upload
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pharmacy;
