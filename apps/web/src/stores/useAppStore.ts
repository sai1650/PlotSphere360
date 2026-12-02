import { create } from 'zustand';
import { Language, translations } from '@/lib/translations';
import { getAuthToken, setAuthToken, getStoredUser, setStoredUser } from '@/services/api';

export type UserRole =
  | 'CLIENT'
  | 'OWNER'
  | 'BUILDER'
  | 'ARCHITECT'
  | 'SITE_ENGINEER'
  | 'SALES_EXEC'
  | 'SUPER_ADMIN'
  | 'ADMIN';

export interface UserPersona {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatar: string;
}

export const PERSONAS: Record<UserRole, UserPersona> = {
  CLIENT: {
    id: 'usr_client',
    name: 'K. Vikram & Ananya Reddy',
    email: 'client@plotsphere.com',
    role: 'CLIENT',
    title: 'Home Buyer / Customer (Hyderabad)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
  },
  OWNER: {
    id: 'usr_owner',
    name: 'C. Srinivas Rao',
    email: 'owner@plotsphere.com',
    role: 'OWNER',
    title: 'Real Estate Developer (Telangana Prime Estates)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
  },
  BUILDER: {
    id: 'usr_builder',
    name: 'C. Venkatesh Rao',
    email: 'builder@plotsphere.com',
    role: 'BUILDER',
    title: 'Lead Builder (Sri Balaji Mega Infra)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80',
  },
  ARCHITECT: {
    id: 'usr_architect',
    name: 'Ananya Sharma, IIA',
    email: 'architect@plotsphere.com',
    role: 'ARCHITECT',
    title: 'Principal Architect (Hyderabad)',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
  },
  SITE_ENGINEER: {
    id: 'usr_engineer',
    name: 'Kavita Reddy, M.Tech',
    email: 'engineer@plotsphere.com',
    role: 'SITE_ENGINEER',
    title: 'Site Quality Engineer',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80',
  },
  SALES_EXEC: {
    id: 'usr_sales',
    name: 'P. Rajesh Kumar',
    email: 'sales@plotsphere.com',
    role: 'SALES_EXEC',
    title: 'Plot Sales Manager (Telangana)',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&q=80',
  },
  SUPER_ADMIN: {
    id: 'usr_admin',
    name: 'K. Ramanathan',
    email: 'admin@plotsphere.com',
    role: 'SUPER_ADMIN',
    title: 'Telangana Real Estate Authority Officer',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&h=200&q=80',
  },
  ADMIN: {
    id: 'usr_admin',
    name: 'K. Ramanathan',
    email: 'admin@plotsphere.com',
    role: 'ADMIN',
    title: 'Telangana Real Estate Authority Officer',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&h=200&q=80',
  },
};

interface AuthenticatedUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  userMode: 'CUSTOMER' | 'PRO';
  setUserMode: (mode: 'CUSTOMER' | 'PRO') => void;
  authToken: string | null;
  setAuthTokenState: (token: string | null) => void;
  authenticatedUser: AuthenticatedUser | null;
  setAuthenticatedUser: (user: AuthenticatedUser | null) => void;
  currentRole: UserRole;
  currentPersona: UserPersona;
  setRole: (role: UserRole) => void;
  selectedVentureId: string;
  setSelectedVentureId: (id: string) => void;
  selectedPlotId: string | null;
  setSelectedPlotId: (id: string | null) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  quickNotification: string | null;
  setQuickNotification: (msg: string | null) => void;
  activeJourneyStep: number;
  setActiveJourneyStep: (step: number) => void;
  savedDesignsCount: number;
  incrementSavedDesigns: () => void;
  isProblemModalOpen: boolean;
  setIsProblemModalOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => {
  const initialToken = typeof window !== 'undefined' ? getAuthToken() : null;
  const storedUser = typeof window !== 'undefined' ? getStoredUser() : null;
  const initialRole: UserRole = (storedUser?.role as UserRole) || 'CLIENT';
  const initialAuthUser: AuthenticatedUser | null = storedUser
    ? {
        id: storedUser.id,
        email: storedUser.email,
        full_name: storedUser.full_name,
        role: initialRole,
      }
    : null;

  return {
    language: 'en',
    setLanguage: (lang: Language) => set({ language: lang }),
    userMode: initialRole === 'CLIENT' ? 'CUSTOMER' : 'PRO',
    setUserMode: (mode: 'CUSTOMER' | 'PRO') => set({ userMode: mode }),
    authToken: initialToken,
    setAuthTokenState: (token: string | null) => {
      setAuthToken(token);
      set({ authToken: token });
    },
    authenticatedUser: initialAuthUser,
    setAuthenticatedUser: (user: AuthenticatedUser | null) => {
      if (user) {
        setStoredUser({
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
        });
        set({
          authenticatedUser: user,
          currentRole: user.role,
          currentPersona: PERSONAS[user.role] || PERSONAS.CLIENT,
          userMode: user.role === 'CLIENT' ? 'CUSTOMER' : 'PRO',
        });
      } else {
        setStoredUser(null);
        setAuthToken(null);
        set({
          authenticatedUser: null,
          authToken: null,
        });
      }
    },
    currentRole: initialRole,
    currentPersona: PERSONAS[initialRole] || PERSONAS.CLIENT,
    setRole: (role: UserRole) =>
      set({
        currentRole: role,
        currentPersona: PERSONAS[role] || PERSONAS.CLIENT,
        userMode: role === 'CLIENT' ? 'CUSTOMER' : 'PRO',
      }),
    selectedVentureId: 'vnt_celestial_greens',
    setSelectedVentureId: (id: string) => set({ selectedVentureId: id }),
    selectedPlotId: 'plt_cg_01',
    setSelectedPlotId: (id: string | null) => set({ selectedPlotId: id }),
    activeNavTab: 'home',
    setActiveNavTab: (tab: string) => set({ activeNavTab: tab }),
    quickNotification: null,
    setQuickNotification: (msg: string | null) => set({ quickNotification: msg }),
    activeJourneyStep: 1,
    setActiveJourneyStep: (step: number) => set({ activeJourneyStep: step }),
    savedDesignsCount: 1,
    incrementSavedDesigns: () => set((state) => ({ savedDesignsCount: state.savedDesignsCount + 1 })),
    isProblemModalOpen: false,
    setIsProblemModalOpen: (open: boolean) => set({ isProblemModalOpen: open }),
  };
});
