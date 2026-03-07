import React from 'react';
import { WhatsAppIcon } from './icons';

const WhatsAppAssistant: React.FC = () => {

    const handleChatClick = () => {
        // NOTE: Replace with a real number and pre-filled message for production
        const phoneNumber = '15551234567'; 
        const message = encodeURIComponent("Hi Prime Care! I'd like to chat with the AI assistant.");
        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <header>
                <h1 className="text-3xl font-bold text-neutral">WhatsApp Health Assistant</h1>
                <p className="text-gray-500 mt-1">Get instant health tips, reminders, and motivation right in your chat.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="bg-base-100 p-8 rounded-2xl shadow-lg space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold text-neutral mb-2">Your Personal Health Companion</h2>
                        <p className="text-gray-600">
                            Connect with our AI-powered assistant on WhatsApp for 24/7 support. Ask for workout ideas, healthy recipes, get motivational quotes, or set reminders for your appointments. It's like having a health coach in your pocket!
                        </p>
                    </div>
                    <ul className="space-y-2 text-gray-600 list-disc list-inside">
                        <li>Quick workout routines</li>
                        <li>Healthy meal suggestions</li>
                        <li>Positive affirmations</li>
                        <li>Appointment reminders</li>
                    </ul>
                    <button 
                        onClick={handleChatClick}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors duration-300 shadow-md">
                        <WhatsAppIcon className="w-6 h-6" />
                        <span>Chat on WhatsApp</span>
                    </button>
                </div>

                {/* Mock Phone UI */}
                <div className="flex justify-center p-4">
                    <div className="w-full max-w-sm mx-auto bg-gray-800 rounded-[2.5rem] border-[14px] border-gray-800 shadow-xl overflow-hidden">
                        <div className="w-full h-full bg-gray-100">
                           {/* Header */}
                           <div className="bg-gray-200 p-3 flex items-center gap-3 border-b border-gray-300">
                               <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                                    </svg>
                               </div>
                               <div>
                                   <p className="font-bold text-gray-800">Prime Care Assistant</p>
                                   <p className="text-xs text-gray-500">online</p>
                               </div>
                           </div>
                           {/* Chat Body */}
                           <div className="p-4 space-y-4 h-96 bg-cover bg-center overflow-y-auto" style={{backgroundImage: "url('https://i.pinimg.com/736x/8c/98/99/8c98994518b575bfd8c949e91d20548b.jpg')"}}>
                                <div className="flex justify-end">
                                    <div className="bg-[#dcf8c6] text-gray-800 p-3 rounded-l-xl rounded-t-xl max-w-xs shadow">
                                        <p>I need a quick 10-minute workout</p>
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-white text-gray-800 p-3 rounded-r-xl rounded-t-xl max-w-xs shadow">
                                       <p className="font-semibold mb-1 text-primary">Sure! Try this: 💪</p>
                                       <ul className="list-disc list-inside text-sm space-y-1">
                                            <li>20 jumping jacks</li>
                                            <li>10 push-ups</li>
                                            <li>20 squats</li>
                                       </ul>
                                       <p className="text-sm mt-1">Repeat for 3 rounds!</p>
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-white text-gray-800 p-3 rounded-r-xl rounded-t-xl max-w-xs shadow">
                                       <p>🦷 Reminder: You have a dental check-up tomorrow at 10 AM.</p>
                                    </div>
                                </div>
                           </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WhatsAppAssistant;