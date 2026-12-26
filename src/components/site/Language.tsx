"use client";
import { createContext, useContext } from "react";
export const English = createContext(false);
export function useEnglish() {
  return useContext(English);
}
