"use client";

import { useCallback, useRef, useState } from "react";
import { Pokemon } from "pokenode-ts";

export default function usePokemonSearch(pokemonNames: string[]) {
  const [searchResults, setSearchResults] = useState<Map<number, Pokemon>>(new Map());
  const [isSearching, setIsSearching] = useState(false);
  // 마지막 검색이 실패했다(네트워크). 「결과 없음」과 구분해서 보여준다.
  const [searchError, setSearchError] = useState(false);
  // Only the most recently started request is allowed to touch state, so a
  // slower response for an older query can never overwrite a newer one.
  const requestIdRef = useRef(0);
  // 한국어 이름 → slug 인덱스. 한국어를 처음 입력할 때 한 번만 받는다.
  const koIndexRef = useRef<Promise<Record<string, string>> | null>(null);

  const search = useCallback(
    async (query: string): Promise<void> => {
      const requestId = ++requestIdRef.current;

      if (query.trim() === "") {
        setSearchResults(new Map());
        return;
      }

      setIsSearching(true);
      setSearchError(false);
      try {
        let matched: string[];
        if (/[가-힣]/.test(query)) {
          koIndexRef.current ??= fetch("/api/pokemon/ko-names").then((r) => {
            if (!r.ok) throw new Error(`ko-names ${r.status}`);
            return r.json() as Promise<Record<string, string>>;
          });
          const koIndex = await koIndexRef.current.catch((e) => {
            koIndexRef.current = null; // 다음 입력에서 다시 받는다
            throw e;
          });
          matched = Object.entries(koIndex)
            .filter(([ko]) => ko.startsWith(query.trim()))
            .map(([, slug]) => slug)
            .slice(0, 10);
        } else {
          matched = pokemonNames
            .filter((name) => name.toLowerCase().startsWith(query.toLowerCase()))
            .slice(0, 10);
        }

        const results = await Promise.all(
          matched.map((name) =>
            fetch(`https://pokeapi.co/api/v2/pokemon/${name}`).then((r) => {
              if (!r.ok) throw new Error(`pokemon ${name} ${r.status}`);
              return r.json() as Promise<Pokemon>;
            })
          )
        );
        if (requestId === requestIdRef.current) {
          setSearchResults(new Map(results.map((p) => [p.id, p])));
        }
      } catch (error) {
        console.error("Search error:", error);
        if (requestId === requestIdRef.current) setSearchError(true);
      } finally {
        if (requestId === requestIdRef.current) setIsSearching(false);
      }
    },
    [pokemonNames]
  );

  // 진행 중인 요청만 버린다(결과는 그대로 둔다). 새 글자를 치는 순간 부르면 이전 검색어의 응답이
  // 200ms 대기 중에 끼어들지 못한다.
  const cancelSearch = useCallback(() => {
    requestIdRef.current += 1;
    setIsSearching(false);
  }, []);

  const clearSearch = () => {
    // Invalidate any in-flight request so it can't land after this clear.
    requestIdRef.current += 1;
    setSearchResults(new Map());
    setIsSearching(false);
    setSearchError(false);
  };

  return { searchResults, isSearching, searchError, search, cancelSearch, clearSearch };
}
