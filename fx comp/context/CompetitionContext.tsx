
import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { LeaderboardEntry } from '../types';

const initialLeaderboardData: LeaderboardEntry[] = [];

interface CompetitionContextType {
  spotsFilled: number;
  totalSpots: number;
  leaderboard: LeaderboardEntry[];
  updateSpotsFilled: (spots: number) => void;
  updateLeaderboard: (data: LeaderboardEntry[]) => void;
}

const CompetitionContext = createContext<CompetitionContextType | undefined>(undefined);

export const CompetitionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [spotsFilled, setSpotsFilled] = useState(0);
  const totalSpots = 20;
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(initialLeaderboardData);

  const updateSpotsFilled = (spots: number) => {
    if (spots >= 0 && spots <= totalSpots) {
      setSpotsFilled(spots);
    }
  };

  const updateLeaderboard = (data: LeaderboardEntry[]) => {
      const sortedData = [...data]
          .sort((a, b) => b.gain - a.gain)
          .map((entry, index) => ({ ...entry, rank: index + 1 }));
      setLeaderboard(sortedData);
  };

  const value = { spotsFilled, totalSpots, leaderboard, updateSpotsFilled, updateLeaderboard };

  return <CompetitionContext.Provider value={value}>{children}</CompetitionContext.Provider>;
};

export const useCompetition = () => {
  const context = useContext(CompetitionContext);
  if (context === undefined) {
    throw new Error('useCompetition must be used within a CompetitionProvider');
  }
  return context;
};
