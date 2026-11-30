import { create } from "zustand";
import type { ListPokemon } from "@/lib/pokemon/transformers/toListPokemon";

interface CompareMons {
  mon_1?: ListPokemon;
  mon_2?: ListPokemon;
}

interface CompareStore {
  compare: CompareMons;
  setCompare: (compare: CompareMons) => void;
}

export const useCompareStore = create<CompareStore>((set) => ({
  compare: {},
  setCompare: (compare) => set({ compare }),
}));
