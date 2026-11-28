"use client";

import { createContext, useContext, useState } from "react";

interface IntroState {
  /** True once the preloader starts lifting, so the hero can animate in underneath it. */
  introDone: boolean;
  setIntroDone: (v: boolean) => void;
}

const IntroContext = createContext<IntroState>({ introDone: true, setIntroDone: () => {} });

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  return <IntroContext.Provider value={{ introDone, setIntroDone }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
