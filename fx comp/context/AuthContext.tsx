import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (usernameOrEmail: string, pass: string) => User | null;
  logout: () => void;
  register: (details: Omit<User, 'id' | 'paid' | 'verified' | 'isAdmin'>) => boolean;
  updatePaymentStatus: () => void;
  togglePaymentStatus: (userId: string) => void;
  toggleVerificationStatus: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Admin user is no longer hardcoded. It will be handled by environment variables.
const initialUsers: User[] = [];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);

  const sendRegistrationEmails = (userDetails: User) => {
    // In a real application, this would be an API call to a backend service.
    // The backend would then use an email service (like SendGrid, Nodemailer, etc.)
    // to send the actual emails. For this demo, we are logging to the console.

    // 1. Simulate sending email to the new user
    console.log('--- SIMULATING EMAIL TO USER ---');
    console.log(`To: ${userDetails.email}`);
    console.log('Subject: Registration Confirmed – Forex Demo Trading Competition');
    console.log(`
      Hi ${userDetails.username},

      Thank you for registering for the Forex Demo Trading Competition!

      Your registration details:
      - Username: ${userDetails.username}
      - Email: ${userDetails.email}
      - OctaFX Demo Account Number: ${userDetails.accountNumber}
      - Trading Platform: ${userDetails.tradingPlatform}

      To confirm your spot, please complete your entry fee payment of R300 by visiting the payment page.

      Once your payment is confirmed, your account will be verified, and you will become eligible to appear on the leaderboard.

      Happy Trading,
      The FX Compete Team
    `);
    console.log('---------------------------------');


    // 2. Simulate sending notification email to the admin
    const adminEmail = 'luuseliba@gmail.com';
    console.log('--- SIMULATING EMAIL TO ADMIN ---');
    console.log(`To: ${adminEmail}`);
    console.log('Subject: New Participant Registered – Forex Demo Trading Competition');
    console.log(`
      A new participant has registered for the Forex Demo Trading Competition:

      Username: ${userDetails.username}
      Full Name: ${userDetails.fullName}
      Email: ${userDetails.email}
      WhatsApp Number: ${userDetails.phone}
      OctaFX Demo Account Number: ${userDetails.accountNumber}
      Trading Platform: ${userDetails.tradingPlatform}

      Please verify the account and payment status in the admin dashboard.
    `);
    console.log('---------------------------------');
  };

  const login = (usernameOrEmail: string, pass: string): User | null => {
    // SECURE ADMIN LOGIN (using environment variables)
    // This check MUST come before the participant check.
    if (
      usernameOrEmail === process.env.ADMIN_USERNAME &&
      pass === process.env.ADMIN_PASSWORD
    ) {
      const adminUser: User = {
        id: 'admin-session-001',
        username: 'Winniefsq',
        fullName: 'Administrator',
        email: 'winniefsq@outlook.com', // The admin's actual email
        password: '', // Never store raw password in state
        phone: '0000000000',
        accountNumber: 'N/A',
        investorPassword: 'N/A',
        tradingPlatform: 'N/A',
        paid: true,
        verified: true,
        isAdmin: true,
      };
      setCurrentUser(adminUser);
      return adminUser;
    }
  
    // PARTICIPANT LOGIN
    const user = users.find(u => u.email === usernameOrEmail && u.password === pass);
    if (user) {
      // Ensure participants are never flagged as admin
      const participantUser = { ...user, isAdmin: false };
      setCurrentUser(participantUser);
      return participantUser;
    }
    
    return null;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const register = (details: Omit<User, 'id' | 'paid' | 'verified' | 'isAdmin'>): boolean => {
    if (users.some(u => u.email === details.email)) {
      alert("User with this email already exists.");
      return false;
    }
    
    // All new registrations are participants by default.
    const newUser: User = {
        ...details,
        id: (users.length + 1).toString(),
        paid: false,
        verified: false,
        isAdmin: false
    };
    setUsers(prevUsers => [...prevUsers, newUser]);
    setCurrentUser(newUser);

    // Trigger the automated email workflow
    sendRegistrationEmails(newUser);

    return true;
  };

  const updatePaymentStatus = () => {
    if (currentUser) {
        const userToUpdate = { ...currentUser, paid: true };
        setCurrentUser(userToUpdate);
        setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? userToUpdate : u));
    }
  }

  const togglePaymentStatus = (userId: string) => {
    setUsers(prevUsers =>
      prevUsers.map(u => (u.id === userId ? { ...u, paid: !u.paid } : u))
    );
  };

  const toggleVerificationStatus = (userId: string) => {
    setUsers(prevUsers =>
      prevUsers.map(u => (u.id === userId ? { ...u, verified: !u.verified } : u))
    );
  };

  const value = { currentUser, users, login, logout, register, updatePaymentStatus, togglePaymentStatus, toggleVerificationStatus };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
