export interface NavItem {
  label: string;
  to: string;
  description?: string;
}

export const primaryNavItems: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "How It Works", to: "/#how-it-works" },
  { label: "Campus Spots", to: "/#campus-spots" },
  { label: "Etiquette", to: "/#etiquette" },
];

export const appRoutes = {
  home: "/",
  verify: "/verify",
  verifyOtp: "/verify/otp",
  verifyId: "/verify/id",
  verifyPending: "/verify/pending",
  verifySuccess: "/verify/success",
  onboarding: "/onboarding",
  discover: "/discover",
  matches: "/matches",
  chatBase: "/chat",
  chat: "/chat/:conversationId",
} as const;
