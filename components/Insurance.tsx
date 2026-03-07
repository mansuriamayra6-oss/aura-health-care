
import React, { useState, useMemo, useRef } from 'react';
import { InsurancePlan, Claim, Hospital, UserDocument, AvailablePlan } from '../types';
import { summarizeDocument } from '../services/geminiService';
import { SparklesIcon, FileTextIcon, DashboardIcon, HospitalIcon, GiftIcon, UploadIcon, ShoppingBagIcon, ShieldCheckIcon } from './icons';

// Mock Data
const mockPlan: InsurancePlan = {
    provider: 'HealthGuard Plus',
    planName: 'Gold PPO Plan',
    memberId: 'PRC789-456-123',
    groupId: 'GRP-PRIME-A1',
    memberName: 'Alex Doe',
    effectiveDate: '2023-01-01',
};

const mockClaims: Claim[] = [
    { id: 1, date: '2024-07-15', provider: 'City General Hospital', serviceType: 'Specialist Visit', totalBilled: 250, userResponsibility: 50, status: 'Settled' },
    { id: 2, date: '2024-07-28', provider: 'Downtown Pharmacy', serviceType: 'Prescription Refill', totalBilled: 60, userResponsibility: 30, status: 'Approved' },
    { id: 3, date: '2024-08-02', provider: 'Dr. Evelyn Reed', serviceType: 'Primary Care Visit', totalBilled: 150, userResponsibility: 25, status: 'Under Review' },
    { id: 4, date: '2024-08-05', provider: 'Radiology Associates', serviceType: 'X-Ray', totalBilled: 350, userResponsibility: 350, status: 'Pending' },
];

const mockHospitals: Hospital[] = [
    { id: 1, name: 'City General Hospital', address: '123 Health St, Metropolis', isCashless: true },
    { id: 2, name: 'St. Jude\'s Medical Center', address: '456 Wellness Ave, Metropolis', isCashless: true },
    { id: 3, name: 'Oak Valley Clinic', address: '789 Cure Blvd, Suburbia', isCashless: false },
    { id: 4, name: 'Metropolis Heart Institute', address: '101 Cardio Way, Metropolis', isCashless: true },
];

const mockDocuments: UserDocument[] = [
    { id: 1, name: 'Policy_Details_2024.pdf', type: 'Policy Document', uploadDate: '2024-01-10', content: 'This document outlines the full terms and conditions of the Gold PPO Plan, including coverage for hospitalization, specialist visits, emergency services, and prescription drugs. It details deductibles, copayments, and the out-of-pocket maximum. Exclusions include cosmetic surgery and experimental treatments.' },
    { id: 2, name: 'Blood_Test_Results.pdf', type: 'Medical Report', uploadDate: '2024-07-16', content: 'Patient: Alex Doe. Date: 2024-07-15. Results show normal cholesterol levels and blood glucose within the healthy range. White blood cell count is slightly elevated, suggesting a minor infection. Physician recommends monitoring.' },
];

const availablePlans: AvailablePlan[] = [
    { id: 1, provider: 'HDFC Ergo', providerLogoUrl: 'https://i.imgur.com/rGkS1Yw.png', planName: 'Optima Secure', coverage: 1000000, premium: 15000, features: ['No Room Rent Limit', 'Unlimited Restoration', 'Preventive Health Check-ups'] },
    { id: 2, provider: 'Niva Bupa', providerLogoUrl: 'https://i.imgur.com/v8S4Z9I.png', planName: 'ReAssure 2.0', coverage: 1500000, premium: 18500, features: ['Carry-forward Unused Coverage', 'ReAssure+ Benefit', 'Live Healthy Benefit'] },
    { id: 3, provider: 'Care Health', providerLogoUrl: 'https://i.imgur.com/4J7b3f5.png', planName: 'Care Supreme', coverage: 1000000, premium: 14200, features: ['Cumulative Bonus Super', 'Unlimited E-consultations', 'Wellness Benefit'] },
    { id: 4, provider: 'HDFC Ergo', providerLogoUrl: 'https://i.imgur.com/rGkS1Yw.png', planName: 'Optima Restore', coverage: 500000, premium: 9800, features: ['100% Restore Benefit', '2x Multiplier Benefit', 'Health Wallet'] },
    { id: 5, provider: 'Niva Bupa', providerLogoUrl: 'https://i.imgur.com/v8S4Z9I.png', planName: 'Health Premia', coverage: 3000000, premium: 25000, features: ['International Coverage', 'Maternity and Newborn Cover', 'Loyalty Additions'] },
    { id: 6, provider: 'Care Health', providerLogoUrl: 'https://i.imgur.com/4J7b3f5.png', planName: 'Care Plus', coverage: 2500000, premium: 22000, features: ['Unlimited Automatic Recharge', 'No Claim Bonus Super', 'Personal Accident Cover'] },
];

type InsuranceTab = 'dashboard' | 'claims' | 'hospitals' | 'documents' | 'rewards';

const TABS: { id: InsuranceTab, label: string, icon: React.FC<{className?: string}> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { id: 'claims', label: 'Claims', icon: FileTextIcon },
    { id: 'hospitals', label: 'Hospitals', icon: HospitalIcon },
    { id: 'documents', label: 'Documents', icon: UploadIcon },
    { id: 'rewards', label: 'Rewards', icon: GiftIcon },
];

const Insurance: React.FC = () => {
    const [activeTab, setActiveTab] = useState<InsuranceTab>('dashboard');
    const [claims, setClaims] = useState<Claim[]>(mockClaims);
    const [hospitals, setHospitals] = useState<Hospital[]>(mockHospitals);
    const [documents, setDocuments] = useState<UserDocument[]>(mockDocuments);
    const [hospitalSearch, setHospitalSearch] = useState('');
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    const [summaryContent, setSummaryContent] = useState('');
    const [isLoadingSummary, setIsLoadingSummary] = useState(false);
    const [selectedDocumentName, setSelectedDocumentName] = useState('');
    const [isBazaarOpen, setIsBazaarOpen] = useState(false);
    const [coverageFilter, setCoverageFilter] = useState('All');
    const [providerFilter, setProviderFilter] = useState('All');

    // Document upload state
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [fileToUpload, setFileToUpload] = useState<File | null>(null);
    const [uploadDocType, setUploadDocType] = useState<UserDocument['type']>('Medical Report');
    
    const providers = ['All', ...Array.from(new Set(availablePlans.map(p => p.provider)))];

    const handleSummarize = async (doc: UserDocument) => {
        setSelectedDocumentName(doc.name);
        setIsSummaryModalOpen(true);
        setIsLoadingSummary(true);
        setSummaryContent('');
        try {
            const result = await summarizeDocument(doc.content);
            setSummaryContent(result);
        } catch (error) {
            setSummaryContent('An error occurred while getting the summary.');
        } finally {
            setIsLoadingSummary(false);
        }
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
        event.target.value = ''; // Reset file input to allow re-uploading the same file
    };

    const handleConfirmUpload = () => {
        if (!fileToUpload) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            const newDoc: UserDocument = {
                id: Date.now(),
                name: fileToUpload.name,
                type: uploadDocType,
                uploadDate: new Date().toISOString().split('T')[0],
                content: content || 'Could not read file content.',
            };

            setDocuments(prevDocs => [newDoc, ...prevDocs]);
            setIsUploadModalOpen(false);
            setFileToUpload(null);
            setUploadDocType('Medical Report');
        };
        reader.onerror = () => {
            console.error("Failed to read file");
            alert("Failed to read the file. Please try again.");
            setIsUploadModalOpen(false);
            setFileToUpload(null);
        };
        reader.readAsText(fileToUpload);
    };

    const statusStyles: Record<Claim['status'], string> = {
        Pending: 'bg-yellow-100 text-yellow-800',
        'Under Review': 'bg-blue-100 text-blue-800',
        Approved: 'bg-green-100 text-green-800',
        Settled: 'bg-gray-200 text-gray-800',
    };

    const filteredHospitals = useMemo(() =>
        hospitals.filter(h =>
            h.name.toLowerCase().includes(hospitalSearch.toLowerCase()) ||
            h.address.toLowerCase().includes(hospitalSearch.toLowerCase())
        ), [hospitalSearch, hospitals]
    );

    const filteredPlans = useMemo(() => {
        return availablePlans.filter(plan => {
            const coverageMatch = coverageFilter === 'All' || plan.coverage >= parseInt(coverageFilter, 10);
            const providerMatch = providerFilter === 'All' || plan.provider === providerFilter;
            return coverageMatch && providerMatch;
        });
    }, [coverageFilter, providerFilter]);
    
    const formattedSummary = summaryContent.split('\n').map((line, index) => {
        if (line.startsWith('* ') || line.startsWith('- ')) {
            return <li key={index} className="ml-4 list-disc">{line.substring(2)}</li>;
        }
        if (line.trim().length === 0) {
            return <br key={index} />;
        }
        return <p key={index} className="mb-2">{line}</p>;
    });
    
    const renderContent = () => {
        switch(activeTab) {
            case 'dashboard':
                return (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-br from-blue-500 to-primary p-6 rounded-2xl shadow-lg text-white font-mono">
                            <div className="flex justify-between items-start">
                                <h2 className="text-2xl font-bold">{mockPlan.provider}</h2>
                                <span className="text-sm font-semibold bg-white/20 px-3 py-1 rounded-full">{mockPlan.planName}</span>
                            </div>
                            <div className="my-8">
                                <p className="text-xs uppercase opacity-70">Member ID</p>
                                <p className="text-2xl tracking-widest">{mockPlan.memberId}</p>
                            </div>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-xs uppercase opacity-70">Member Name</p>
                                    <p className="font-semibold">{mockPlan.memberName}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase opacity-70">Valid Thru</p>
                                    <p className="font-semibold">12/2025</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-base-200 p-6 rounded-2xl text-center">
                            <h3 className="text-xl font-bold text-neutral">Policy Purchase & Renewal</h3>
                            <p className="text-gray-600 mt-2 mb-4 max-w-md mx-auto">
                                Compare top plans from leading insurers and find the perfect coverage for your needs.
                            </p>
                            <button
                                onClick={() => setIsBazaarOpen(true)}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-secondary-content rounded-lg font-semibold hover:bg-secondary-focus transition"
                            >
                                <ShoppingBagIcon className="w-5 h-5" />
                                <span>Browse Plans</span>
                            </button>
                        </div>
                    </div>
                );
            case 'claims':
                return (
                    <div className="space-y-3">
                        {claims.map(claim => (
                            <div key={claim.id} className="bg-base-200 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h4 className="font-bold text-neutral">{claim.serviceType}</h4>
                                    <p className="text-sm text-gray-500">{claim.provider} - {new Date(claim.date).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${statusStyles[claim.status]}`}>{claim.status}</span>
                                    <p className="font-semibold w-28 text-right">You Paid: ${claim.userResponsibility.toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            case 'hospitals':
                return (
                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Search by hospital name or address..."
                            value={hospitalSearch}
                            onChange={(e) => setHospitalSearch(e.target.value)}
                            className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                        />
                        <div className="space-y-3">
                            {filteredHospitals.map(h => (
                                <div key={h.id} className="bg-base-200 p-4 rounded-lg flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-neutral">{h.name}</h4>
                                        <p className="text-sm text-gray-500">{h.address}</p>
                                    </div>
                                    {h.isCashless && <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-800">Cashless</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'documents':
                 return (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-bold text-neutral">Your Documents</h3>
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept=".pdf,.txt,.md,.doc,.docx"
                            />
                            <button
                                onClick={handleUploadClick}
                                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary-focus transition text-sm"
                            >
                                <UploadIcon className="w-4 h-4" />
                                <span>Upload</span>
                            </button>
                        </div>
                        <div className="space-y-3">
                            {documents.length > 0 ? documents.map(doc => (
                                <div key={doc.id} className="bg-base-200 p-4 rounded-lg flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-neutral">{doc.name}</h4>
                                        <p className="text-sm text-gray-500">{doc.type} - Uploaded {new Date(doc.uploadDate).toLocaleDateString()}</p>
                                    </div>
                                    <button onClick={() => handleSummarize(doc)} className="flex items-center gap-2 px-3 py-2 bg-accent text-white rounded-lg font-semibold hover:opacity-90 transition text-sm">
                                        <SparklesIcon className="w-4 h-4" /> AI Summarize
                                    </button>
                                </div>
                            )) : (
                                <p className="text-center text-gray-500 py-6">No documents uploaded yet. Click 'Upload' to add one.</p>
                            )}
                        </div>
                    </div>
                );
             case 'rewards':
                return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-green-400 to-secondary p-6 rounded-2xl text-white shadow-lg flex flex-col">
                            <h3 className="text-xl font-bold">Stay Active Bonus</h3>
                            <p className="mt-2 text-sm flex-grow">Get a 5% discount on your next renewal for meeting your fitness goals for 3 consecutive months.</p>
                            <button className="mt-4 w-full bg-white/30 hover:bg-white/40 font-semibold py-2 rounded-lg transition">Claim Reward</button>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-400 to-accent p-6 rounded-2xl text-white shadow-lg flex flex-col">
                            <h3 className="text-xl font-bold">Annual Check-up</h3>
                            <p className="mt-2 text-sm flex-grow">Complete your annual preventive check-up and receive a free 3-month pharmacy subscription.</p>
                             <button className="mt-4 w-full bg-white/30 hover:bg-white/40 font-semibold py-2 rounded-lg transition">View Details</button>
                        </div>
                    </div>
                );
        }
    }

    return (
        <>
            <div className="space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-neutral">Insurance</h1>
                    <p className="text-gray-500 mt-1">Your central hub for managing health insurance.</p>
                </header>
                
                <div className="bg-base-100 p-2 rounded-2xl shadow-lg">
                    <div className="flex items-center justify-between space-x-1">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${activeTab === tab.id ? 'bg-primary text-primary-content shadow-md' : 'text-neutral hover:bg-base-200'}`}
                            >
                                <tab.icon className="w-5 h-5" />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-base-100 p-6 rounded-2xl shadow-lg">
                    {renderContent()}
                </div>
            </div>
            
            {/* Policy Bazaar Modal */}
            {isBazaarOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
                        <header className="p-4 border-b border-base-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-neutral">Browse Health Insurance Plans</h2>
                            <button onClick={() => setIsBazaarOpen(false)} className="text-gray-500 hover:text-gray-800 text-3xl">&times;</button>
                        </header>
                        <div className="flex-grow flex overflow-hidden">
                            {/* Filters */}
                            <aside className="w-64 bg-base-200 p-4 space-y-6 overflow-y-auto">
                                <div>
                                    <h3 className="font-semibold text-neutral mb-2">Coverage Amount</h3>
                                    <select value={coverageFilter} onChange={e => setCoverageFilter(e.target.value)} className="w-full p-2 bg-base-100 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none">
                                        <option value="All">All Coverages</option>
                                        <option value="500000">₹5 Lakh+</option>
                                        <option value="1000000">₹10 Lakh+</option>
                                        <option value="2000000">₹20 Lakh+</option>
                                    </select>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-neutral mb-2">Providers</h3>
                                    <div className="space-y-2">
                                        {providers.map(provider => (
                                            <label key={provider} className="flex items-center gap-2 cursor-pointer">
                                                <input type="radio" name="provider" value={provider} checked={providerFilter === provider} onChange={e => setProviderFilter(e.target.value)} className="radio radio-primary" />
                                                <span className="text-sm">{provider}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </aside>
                            {/* Plan List */}
                            <main className="flex-1 p-4 overflow-y-auto">
                                <div className="space-y-4">
                                    {filteredPlans.map(plan => (
                                        <div key={plan.id} className="bg-base-200 p-4 rounded-lg border border-base-300 flex flex-col sm:flex-row gap-4">
                                            <div className="flex-shrink-0 w-full sm:w-40 flex flex-col items-center justify-center text-center">
                                                <img src={plan.providerLogoUrl} alt={plan.provider} className="h-12 object-contain mb-2"/>
                                                <h4 className="font-bold text-neutral">{plan.planName}</h4>
                                            </div>
                                            <div className="flex-grow">
                                                <ul className="space-y-1.5 text-sm">
                                                    {plan.features.map(feature => (
                                                        <li key={feature} className="flex items-center gap-2">
                                                            <ShieldCheckIcon className="w-4 h-4 text-secondary flex-shrink-0"/>
                                                            <span className="text-gray-600">{feature}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div className="flex-shrink-0 w-full sm:w-48 text-center sm:text-right border-t sm:border-t-0 sm:border-l border-base-300 pt-4 sm:pt-0 sm:pl-4 flex flex-col justify-center">
                                                 <p className="text-sm text-gray-500">Coverage</p>
                                                 <p className="text-2xl font-bold text-primary">₹{plan.coverage.toLocaleString('en-IN')}</p>
                                                 <p className="text-sm text-gray-600 mt-2">Premium starts at <span className="font-bold">₹{plan.premium.toLocaleString('en-IN')}/year</span></p>
                                                 <button className="w-full mt-4 py-2 px-4 bg-secondary text-secondary-content rounded-lg font-semibold hover:bg-secondary-focus transition text-sm">View Details</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </main>
                        </div>
                    </div>
                </div>
            )}

            {/* AI Summary Modal */}
            {isSummaryModalOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h2 className="text-xl font-bold text-neutral">AI Summary</h2>
                                <p className="text-sm text-gray-500">{selectedDocumentName}</p>
                            </div>
                             <button onClick={() => setIsSummaryModalOpen(false)} className="text-gray-500 hover:text-gray-800 text-3xl -mt-2">&times;</button>
                        </div>
                        <div className="flex-grow overflow-y-auto pr-2 -mr-2">
                          {isLoadingSummary ? (
                              <div className="flex items-center justify-center h-48">
                                  <p className="text-gray-500 animate-pulse">AI is reading your document...</p>
                              </div>
                          ) : (
                              <div className="prose prose-sm max-w-none text-gray-700">{formattedSummary}</div>
                          )}
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && fileToUpload && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-6 w-full max-w-md">
                        <h2 className="text-2xl font-bold text-neutral mb-4">Confirm Upload</h2>
                        <p className="text-gray-600 mb-2">You are about to upload:</p>
                        <p className="font-semibold text-neutral bg-base-200 p-3 rounded-lg mb-4 break-words">{fileToUpload.name}</p>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Select Document Type</label>
                            <select 
                                value={uploadDocType} 
                                onChange={e => setUploadDocType(e.target.value as UserDocument['type'])} 
                                className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"
                            >
                                <option value="Medical Report">Medical Report</option>
                                <option value="Prescription">Prescription</option>
                                <option value="Policy Document">Policy Document</option>
                            </select>
                        </div>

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
        </>
    );
};

export default Insurance;
