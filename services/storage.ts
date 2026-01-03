import { User, PlantJourney, DailyLog } from "../types";

const USERS_KEY = 'biolens_users';
const CURRENT_USER_KEY = 'biolens_current_user';
const JOURNEYS_KEY = 'biolens_journeys';

// --- User & Auth ---

export const registerUser = (username: string, password: string, fullName: string): User => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  if (users[username]) {
    throw new Error("Tên đăng nhập đã tồn tại.");
  }

  const newUser: User = {
    username,
    password, // Note: In production, never store plain passwords!
    fullName,
    joinDate: new Date().toISOString(),
    coins: 300, // Initial bonus
    lastLoginDate: new Date().toDateString(),
    isPro: false,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=10b981&color=fff`
  };

  users[username] = newUser;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, username);
  return newUser;
};

export const loginUser = (username: string, password: string): User => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  const user = users[username];

  if (!user || user.password !== password) {
    throw new Error("Tên đăng nhập hoặc mật khẩu không đúng.");
  }

  // Daily Reset Logic
  const today = new Date().toDateString();
  if (user.lastLoginDate !== today && !user.isPro) {
    user.coins = 300; // Reset daily limit for free users
    user.lastLoginDate = today;
  }

  // Save update
  users[username] = user;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, username);
  return user;
};

export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = (): User | null => {
  const username = localStorage.getItem(CURRENT_USER_KEY);
  if (!username) return null;
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  return users[username] || null;
};

export const updateUserBalance = (username: string, newBalance: number) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  if (users[username]) {
    users[username].coins = newBalance;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

// --- Plant Journeys ---

export const getJourneys = (username: string): PlantJourney[] => {
  const allJourneys = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}');
  return allJourneys[username] || [];
};

export const createJourney = (username: string, name: string, type: string, image: string): PlantJourney => {
  const allJourneys = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}');
  const userJourneys = allJourneys[username] || [];

  const newJourney: PlantJourney = {
    id: Date.now().toString(),
    name,
    type,
    startDate: new Date().toISOString(),
    coverImage: image,
    logs: []
  };

  userJourneys.push(newJourney);
  allJourneys[username] = userJourneys;
  localStorage.setItem(JOURNEYS_KEY, JSON.stringify(allJourneys));
  return newJourney;
};

export const addDailyLog = (username: string, journeyId: string, log: DailyLog) => {
  const allJourneys = JSON.parse(localStorage.getItem(JOURNEYS_KEY) || '{}');
  const userJourneys: PlantJourney[] = allJourneys[username] || [];
  
  const journeyIndex = userJourneys.findIndex(j => j.id === journeyId);
  if (journeyIndex > -1) {
    userJourneys[journeyIndex].logs.push(log);
    allJourneys[username] = userJourneys;
    localStorage.setItem(JOURNEYS_KEY, JSON.stringify(allJourneys));
  }
};
