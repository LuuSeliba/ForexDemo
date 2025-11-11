import React, { useState, FormEvent } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserIcon, MailIcon, LockIcon, PhoneIcon, HashtagIcon } from '../components/icons';
import InputField from '../components/InputField';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [investorPassword, setInvestorPassword] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tradingPlatform, setTradingPlatform] = useState('');
  const [rulesConfirmed, setRulesConfirmed] = useState(false);
  const [error, setError] = useState('');
  
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [showPassword, setShowPassword] = useState(false);
  const [showInvestorPassword, setShowInvestorPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegistrationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFormStatus('submitting');

    if (registerPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setFormStatus('idle');
      return;
    }
    
    if (!phone.startsWith('+')) {
        setError('Phone number must include a country code (e.g., +27).');
        setFormStatus('idle');
        return;
    }

    if (!username || !fullName || !email || !phone || !accountNumber || !tradingPlatform || !investorPassword || !registerPassword) {
        setError('Please fill in all fields.');
        setFormStatus('idle');
        return;
    }
    if (!rulesConfirmed) {
        setError('You must confirm you meet the competition requirements.');
        setFormStatus('idle');
        return;
    }

    const registrationSuccess = register({
      username,
      fullName,
      email,
      phone,
      accountNumber,
      investorPassword,
      tradingPlatform,
      password: registerPassword,
    });

    if(!registrationSuccess) {
      setFormStatus('idle');
      return; // Error is handled by the register function (e.g., alert)
    }
    
    const formData = new FormData(e.target as HTMLFormElement);

    try {
        const response = await fetch('https://getform.io/f/amdynpyb', {
            method: 'POST',
            body: formData,
        });

        if (response.ok) {
            setFormStatus('success');
            navigate('/profile'); // Redirect to participant dashboard on success
        } else {
            setError('Something went wrong with form submission. Please try again.');
            setFormStatus('error');
        }
    } catch (e) {
        setError('Something went wrong. Please try again.');
        setFormStatus('error');
    }
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const user = login(email, password);
    if (user) {
      if(user.isAdmin) {
        const from = location.state?.from?.pathname || '/admin/dashboard';
        navigate(from, { replace: true });
      } else {
        // Regular users always go to profile after login from the main auth page.
        navigate('/profile', { replace: true });
      }
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-gray-800 p-10 rounded-xl shadow-2xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={isLogin ? handleLoginSubmit : handleRegistrationSubmit}>
          {isLogin ? (
            <>
              <InputField icon={<MailIcon className="h-5 w-5 text-gray-400"/>} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
              <InputField 
                icon={<LockIcon className="h-5 w-5 text-gray-400"/>} 
                type="password" 
                placeholder="Password" 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                isPassword
                passwordVisible={showPassword}
                onToggleVisibility={() => setShowPassword(!showPassword)}
              />
            </>
          ) : (
            <>
              {/* Hidden fields for Formspree */}
              <input type="hidden" name="_subject" value="New Forex Competition Registration!" />
              <input type="hidden" name="timestamp" value={new Date().toISOString()} />
            
              <div className="bg-blue-900/50 border border-blue-700 rounded-lg p-4 text-sm text-blue-200 space-y-2">
                  <h4 className="font-bold">Important Registration Rules:</h4>
                  <ul className="list-disc list-inside">
                      <li>Only <strong>OctaFX Demo Accounts</strong> are accepted.</li>
                      <li>The account balance must be exactly <strong>R2000</strong>.</li>
                      <li><strong>Investor (read-only) password</strong> is required for verification.</li>
                  </ul>
              </div>
              <InputField name="username" icon={<UserIcon className="h-5 w-5 text-gray-400"/>} type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
              <InputField name="fullName" icon={<UserIcon className="h-5 w-5 text-gray-400"/>} type="text" placeholder="Full Name (private)" value={fullName} onChange={e => setFullName(e.target.value)} />
              <InputField name="email" icon={<MailIcon className="h-5 w-5 text-gray-400"/>} type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
              <InputField name="whatsappNumber" icon={<PhoneIcon className="h-5 w-5 text-gray-400"/>} type="tel" placeholder="Phone Number (e.g. +27...)" value={phone} onChange={e => setPhone(e.target.value)} />
              <InputField name="accountNumber" icon={<HashtagIcon className="h-5 w-5 text-gray-400"/>} type="text" placeholder="Trading Account Number" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} />
              <div>
                <InputField 
                  name="investorPassword" 
                  icon={<LockIcon className="h-5 w-5 text-gray-400"/>} 
                  type="password" 
                  placeholder="Investor (Read-Only) Password" 
                  value={investorPassword} 
                  onChange={e => setInvestorPassword(e.target.value)}
                  isPassword
                  passwordVisible={showInvestorPassword}
                  onToggleVisibility={() => setShowInvestorPassword(!showInvestorPassword)}
                />
                <p className="mt-2 text-xs text-gray-400">Enter the investor (read-only) password for your OctaFX demo account. This allows us to verify your account only — we will not trade or withdraw funds.</p>
              </div>
              <InputField name="tradingPlatform" icon={<UserIcon className="h-5 w-5 text-gray-400"/>} type="text" placeholder="Trading Platform (e.g., MT5)" value={tradingPlatform} onChange={e => setTradingPlatform(e.target.value)} />
              
              <InputField 
                name="password"
                icon={<LockIcon className="h-5 w-5 text-gray-400"/>} 
                type="password" 
                placeholder="Password for Website Login" 
                value={registerPassword} 
                onChange={e => setRegisterPassword(e.target.value)}
                isPassword
                passwordVisible={showRegisterPassword}
                onToggleVisibility={() => setShowRegisterPassword(!showRegisterPassword)}
              />
              <InputField
                icon={<LockIcon className="h-5 w-5 text-gray-400"/>} 
                type="password" 
                placeholder="Confirm Password" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)}
                isPassword
                passwordVisible={showConfirmPassword}
                onToggleVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
              />

              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="rules"
                    name="rules"
                    type="checkbox"
                    checked={rulesConfirmed}
                    onChange={(e) => setRulesConfirmed(e.target.checked)}
                    className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-600 bg-gray-700 rounded"
                    required
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="rules" className="font-medium text-gray-300">
                    I confirm that I am using an OctaFX Demo Account with an exact balance of R2000.
                  </label>
                </div>
              </div>
            </>
          )}

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          
          <div>
            <button 
              type="submit" 
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition disabled:bg-blue-800 disabled:cursor-not-allowed"
              disabled={formStatus === 'submitting'}
            >
              {formStatus === 'submitting' ? 'Submitting...' : (isLogin ? 'Sign in' : 'Register')}
            </button>
          </div>
        </form>
        <div className="text-sm text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="font-medium text-blue-400 hover:text-blue-300">
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;