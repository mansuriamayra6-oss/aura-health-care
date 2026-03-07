import React, { useState } from 'react';
import { SubscriptionPlan, Invoice } from '../types';

const subscriptionPlans: SubscriptionPlan[] = [
    {
        id: 'monthly',
        name: 'Monthly Plan',
        price: '$14.99 / month',
        priceValue: 14.99,
        features: ['Unlimited AI Suggestions', 'Basic Fitness Tracking', 'Community Access'],
    },
    {
        id: 'yearly',
        name: 'Yearly Plan',
        price: '$149.99 / year',
        priceValue: 149.99,
        features: ['All Monthly Features', 'Advanced Health Analytics', 'Telemedicine Discounts', 'Priority Support'],
    },
];

const initialInvoices: Invoice[] = [
    { id: 1, description: 'Dr. Anya Sharma - Consultation', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amount: 75.00, status: 'Due' },
    { id: 2, description: 'Monthly Subscription Fee', date: new Date().toISOString().split('T')[0], amount: 14.99, status: 'Due' },
    { id: 3, description: 'Dr. Evelyn Reed - Follow-up', date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], amount: 50.00, status: 'Paid' },
];

type PaymentItem = {
    type: 'invoice' | 'plan';
    id: number | string;
    description: string;
    amount: number;
}

const Billing: React.FC = () => {
    const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan['id'] | null>(null);
    const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedPaymentItem, setSelectedPaymentItem] = useState<PaymentItem | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');

    const handlePayClick = (item: PaymentItem) => {
        setSelectedPaymentItem(item);
        setPaymentStatus('idle');
        setIsPaymentModalOpen(true);
    };
    
    const handleConfirmPayment = () => {
        if (!selectedPaymentItem) return;

        setPaymentStatus('processing');
        setTimeout(() => {
            setPaymentStatus('success');

            if (selectedPaymentItem.type === 'invoice') {
                setInvoices(invoices.map(inv => inv.id === selectedPaymentItem.id ? { ...inv, status: 'Paid' } : inv));
            } else if (selectedPaymentItem.type === 'plan') {
                setCurrentPlan(selectedPaymentItem.id as SubscriptionPlan['id']);
            }

            setTimeout(() => {
                setIsPaymentModalOpen(false);
                setSelectedPaymentItem(null);
            }, 2000);
        }, 1500);
    };

    const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
        <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
    );

    return (
        <>
            <div className="space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-neutral">Billing & Subscriptions</h1>
                    <p className="text-gray-500 mt-1">Manage your plan and view payment history.</p>
                </header>

                <section className="bg-base-100 p-6 rounded-2xl shadow-lg">
                    <h2 className="text-xl font-bold text-neutral mb-4">Subscription Plans</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {subscriptionPlans.map(plan => (
                            <div key={plan.id} className={`p-6 rounded-xl border-2 ${currentPlan === plan.id ? 'border-primary bg-primary/5' : 'bg-base-200 border-transparent'}`}>
                                <h3 className="text-lg font-bold text-neutral">{plan.name}</h3>
                                <p className="text-2xl font-extrabold text-primary my-2">{plan.price}</p>
                                <ul className="space-y-2 my-4 text-sm text-gray-600">
                                    {plan.features.map(feature => (
                                        <li key={feature} className="flex items-center gap-2">
                                            <CheckIcon className="w-5 h-5 text-secondary" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    onClick={() => handlePayClick({ type: 'plan', id: plan.id, description: `Upgrade to ${plan.name}`, amount: plan.priceValue })}
                                    disabled={currentPlan === plan.id}
                                    className="w-full mt-4 py-2 px-4 rounded-lg font-semibold transition disabled:bg-gray-300 disabled:cursor-not-allowed bg-primary text-primary-content hover:bg-primary-focus"
                                >
                                    {currentPlan === plan.id ? 'Current Plan' : 'Choose Plan'}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="bg-base-100 p-6 rounded-2xl shadow-lg">
                    <h2 className="text-xl font-bold text-neutral mb-4">Upcoming Payments</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-base-300">
                                    <th className="p-3">Description</th>
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Amount</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map(invoice => (
                                    <tr key={invoice.id} className="border-b border-base-200">
                                        <td className="p-3 font-medium text-neutral">{invoice.description}</td>
                                        <td className="p-3 text-gray-600">{new Date(invoice.date).toLocaleDateString()}</td>
                                        <td className="p-3 font-semibold text-neutral">${invoice.amount.toFixed(2)}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${invoice.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="p-3 text-right">
                                            {invoice.status === 'Due' && (
                                                <button onClick={() => handlePayClick({ type: 'invoice', id: invoice.id, description: invoice.description, amount: invoice.amount })} className="font-semibold text-primary hover:underline text-sm">Pay Now</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Payment Modal */}
            {isPaymentModalOpen && selectedPaymentItem && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-base-100 rounded-2xl shadow-xl p-8 w-full max-w-md">
                        {paymentStatus === 'idle' && (
                            <>
                                <h2 className="text-2xl font-bold text-neutral mb-2 text-center">Secure Payment</h2>
                                <p className="text-center text-gray-500 mb-6">Complete your payment for {selectedPaymentItem.description}.</p>
                                <div className="bg-base-200 p-4 rounded-lg text-center mb-6">
                                    <p className="text-sm text-gray-600">Total Amount</p>
                                    <p className="text-3xl font-bold text-primary">${selectedPaymentItem.amount.toFixed(2)}</p>
                                </div>
                                <div className="space-y-4">
                                    <input type="text" placeholder="Card Number" className="w-full p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"/>
                                    <div className="flex gap-4">
                                        <input type="text" placeholder="MM / YY" className="w-1/2 p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"/>
                                        <input type="text" placeholder="CVC" className="w-1/2 p-3 bg-base-200 rounded-lg border border-base-300 focus:ring-2 focus:ring-primary focus:outline-none"/>
                                    </div>
                                </div>
                                <div className="flex justify-center gap-4 mt-8">
                                    <button onClick={() => setIsPaymentModalOpen(false)} className="px-6 py-2 rounded-lg bg-base-200 text-neutral font-semibold hover:bg-base-300 transition">Cancel</button>
                                    <button onClick={handleConfirmPayment} className="px-6 py-2 rounded-lg bg-secondary text-secondary-content font-semibold hover:bg-secondary-focus transition">Pay Now</button>
                                </div>
                            </>
                        )}
                        {paymentStatus === 'processing' && (
                            <div className="text-center p-8">
                                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-lg font-semibold text-neutral">Processing Payment...</p>
                            </div>
                        )}
                        {paymentStatus === 'success' && (
                            <div className="text-center p-8">
                                 <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckIcon className="w-10 h-10 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-neutral mb-2">Payment Successful!</h2>
                                <p className="text-gray-600">Thank you! Your transaction was completed.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default Billing;