
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const PaymentPage: React.FC = () => {
    const { currentUser, updatePaymentStatus } = useAuth();
    const navigate = useNavigate();
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending');

    const handlePayment = () => {
        if (!currentUser) {
            navigate('/auth');
            return;
        }
        setPaymentStatus('processing');
        // Simulate payment gateway API call
        setTimeout(() => {
            updatePaymentStatus();
            setPaymentStatus('success');
            
            setTimeout(() => {
                navigate('/profile');
            }, 3000);
        }, 2000);
    };

    const renderContent = () => {
        switch (paymentStatus) {
            case 'processing':
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Processing Payment...</h2>
                        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 text-gray-400">Please wait while we securely process your payment.</p>
                    </>
                );
            case 'success':
                 return (
                    <>
                        <h2 className="text-2xl font-bold mb-2 text-green-400">Payment Successful!</h2>
                        <svg className="w-16 h-16 text-green-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <p className="mt-4 text-gray-300">Thank you for your payment. You are now officially registered for the competition! Redirecting you to your profile...</p>
                    </>
                );
            case 'failed':
                 return (
                    <>
                        <h2 className="text-2xl font-bold mb-2 text-red-400">Payment Failed</h2>
                        <p className="mt-4 text-gray-400">Something went wrong. Please try again or contact support.</p>
                        <button onClick={() => setPaymentStatus('pending')} className="mt-6 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300">
                           Try Again
                        </button>
                    </>
                );
            case 'pending':
            default:
                if (!currentUser) {
                     return (
                         <>
                            <h2 className="text-2xl font-bold mb-2">Please Log In</h2>
                            <p className="mt-4 text-gray-400">You need to be logged in to make a payment.</p>
                         </>
                     );
                }
                return (
                    <>
                        <h2 className="text-2xl font-bold mb-2">Complete Your Registration</h2>
                        <p className="text-gray-400 mb-6">A one-time entry fee is required to join the competition.</p>
                        <div className="bg-gray-700 p-6 rounded-lg">
                            <div className="flex justify-between items-center text-lg">
                                <span>Entry Fee</span>
                                <span className="font-bold text-blue-400 text-2xl">R300</span>
                            </div>
                        </div>
                        <button onClick={handlePayment} className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 text-lg">
                            Pay with Yoco
                        </button>
                        <p className="text-xs text-gray-500 mt-2">Powered by a secure payment gateway.</p>
                    </>
                );
        }
    };
    
    return (
        <div className="flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full text-center bg-gray-800 p-10 rounded-xl shadow-2xl">
               {renderContent()}
            </div>
        </div>
    );
};

export default PaymentPage;
