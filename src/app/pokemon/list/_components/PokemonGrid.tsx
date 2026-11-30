"use client";

import { ChangeEvent, useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { ListPokemon } from "@/lib/pokemon/transformers/toListPokemon";
import { FaMagnifyingGlass } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import Link from "next/link";

import PokemonCard from "./PokemonCard";
import GenerationFilter from "./GenerationFilter";
import CompareTray from "./CompareTray";
import useCompare from "@/lib/pokemon/hooks/useCompare";
import usePokemonSearch from "@/lib/pokemon/hooks/usePokemonSearch";
import useFavorites from "@/lib/pokemon/hooks/useFavorites";
import PixelButton from "@/app/_components/ui/pixel/PixelButton";
import { loginPath } from "@/lib/user/loginNext";

interface Props {
  pokemons: ListPokemon[];
  generations: string[];
  currentGen: number;
  allNames: string[];
  koNames: Record<number, string>;
  initialQuery?: string;
}

export default function PokemonGrid({
  pokemons,
  generations,
  currentGen,
  allNames,
  koNames,
  initialQuery = "",
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const favorites = useFavorites();
  const [favOnly, setFavOnly] = useState(false);
  const [isPending, startTransition] = useTransition();

  const { searchResults, isSearching, searchError, search, cancelSearch, clearSearch } =
    usePokemonSearch(allNames);
  const { compare } = useCompare();
  const trayOpen = Boolean(compare.mon_1 || compare.mon_2);

  // koNames only covers this generation's species. Search hits from other
  // generations, forms (charizard-mega-x) and the compare tray get theirs
  // from /api/pokemon/names; each id is asked for once unless that fails.
  const [extraNames, setExtraNames] = useState<Record<number, string>>({});
  const requestedRef = useRef(new Set<number>());
  useEffect(() => {
    const missing = [...searchResults.values(), compare.mon_1, compare.mon_2].filter(
      (p): p is ListPokemon => !!p && !koNames[p.id] && !requestedRef.current.has(p.id)
    );
    if (!missing.length) return;
    missing.forEach((p) => requestedRef.current.add(p.id));
    fetch(`/api/pokemon/names?slugs=${missing.map((p) => p.name).join(",")}`)
      .then((r) => {
        if (!r.ok) throw new Error(`names ${r.status}`);
        return r.json() as Promise<Record<string, { ko: string }>>;
      })
      .then((found) =>
        setExtraNames((prev) => ({
          ...prev,
          ...Object.fromEntries(
            missing.flatMap((p) => (found[p.name] ? [[p.id, found[p.name].ko]] : []))
          ),
        }))
      )
      // Failed ids are asked for again on the next search.
      .catch(() => missing.forEach((p) => requestedRef.current.delete(p.id)));
  }, [searchResults, compare, koNames]);
  const names = { ...extraNames, ...koNames };

  useEffect(() => {
    // 로그인 뒤 이 목록(같은 세대·검색어)으로 돌아온다. replace: 뒤로 가기가 로그인으로 다시 튕기지 않게.
    if (!localStorage.getItem("token"))
      router.replace(loginPath(window.location.pathname + window.location.search));
  }, [router]);

  // 글자마다 PokeAPI를 최대 10번씩 부르지 않게 200ms 쉬었다 찾는다
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 쉬는 200ms 동안에도 「결과 없음」이 번쩍이지 않게 「검색 중」으로 본다
  const [waiting, setWaiting] = useState(false);
  const runSearch = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (!value.trim()) {
        setWaiting(false);
        clearSearch();
        return;
      }
      setWaiting(true);
      cancelSearch();
      debounceRef.current = setTimeout(() => {
        setWaiting(false);
        void search(value);
      }, 200);
    },
    [search, cancelSearch, clearSearch]
  );
  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  useEffect(() => {
    if (initialQuery.trim()) runSearch(initialQuery);
    // Hydrate from the URL once, on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keeps `?q=` in sync without re-running the server data pipeline: Next
  // keeps useSearchParams in sync with native history navigation, so a plain
  // history update is enough (no router.replace / server round-trip).
  const updateUrl = useCallback(
    (nextQuery: string) => {
      const params = new URLSearchParams();
      params.set("gen", String(currentGen));
      if (nextQuery.trim()) params.set("q", nextQuery);
      window.history.replaceState(null, "", `/pokemon/list?${params.toString()}`);
    },
    [currentGen]
  );

  const handleSearch = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setQuery(value);
      updateUrl(value);
      runSearch(value);
    },
    [runSearch, updateUrl]
  );

  const handleGenerationChange = (gen: number) => {
    // 치던 검색이 200ms 뒤에 돌아 빈 검색어에 결과를 채우지 않게
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setWaiting(false);
    setQuery("");
    clearSearch();
    startTransition(() => {
      router.push(`/pokemon/list?gen=${gen}`);
    });
  };

  const isSearchActive = query.trim().length > 0;
  const favReady = favorites.status === "ready";
  const showFavOnly = favOnly && favReady;
  const found = isSearchActive ? Array.from(searchResults.values()) : pokemons;
  const displayPokemons = showFavOnly
    ? found.filter((p) => favorites.ids.includes(p.id))
    : found;

  // The tray is a sibling, not a child: backdrop-blur makes this div the
  // containing block for position: fixed descendants.
  return (
    <>
    <div className={`-mx-5 flex flex-col border-x border-border bg-surface-2/20 backdrop-blur-sm${trayOpen ? " pb-40" : ""}`}>
      <h1 className="px-4 pt-4 text-2xl font-extrabold">포켓몬 도감</h1>
      <div className="sticky top-[var(--header-h)] z-40 bg-[#ECEFF4]/90 dark:bg-[#2E3440]/90 backdrop-blur-sm py-3 px-4">
        <div className="relative flex w-full flex-row rounded-none border-2 border-text-base sm:w-2/3 sm:mx-auto">
          <FaMagnifyingGlass
            aria-hidden
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-text-muted"
          />
          <input
            value={query}
            onChange={handleSearch}
            aria-label="포켓몬 검색"
            name="q"
            // pr-28: 오른쪽의 세대 고르기 버튼 밑으로 글자가 들어가지 않게
            className="w-full truncate rounded-none bg-surface p-2 pl-10 pr-28 text-text-base placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="이름으로 검색…"
          />
          <GenerationFilter
            generations={generations}
            current={currentGen}
            onChange={handleGenerationChange}
          />
          {isPending && (
            <span
              role="status"
              className="absolute right-16 top-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] text-text-muted"
            >
              불러오는 중…
            </span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-text-muted sm:mx-auto sm:w-2/3">
          {favReady ? (
            <PixelButton
              variant={favOnly ? "primary" : "ghost"}
              aria-pressed={favOnly}
              onClick={() => setFavOnly((v) => !v)}
              className="px-3 py-1 text-xs"
            >
              ♥ 즐겨찾기만 ({favorites.ids.length})
            </PixelButton>
          ) : favorites.status === "loggedOut" || favorites.status === "expired" ? (
            <Link href={loginPath("/pokemon/list")} className="underline hover:text-primary">
              {favorites.status === "expired"
                ? "로그인이 만료되었습니다. 다시 로그인하면 즐겨찾기를 쓸 수 있어요."
                : "로그인하면 즐겨찾기를 쓸 수 있어요."}
            </Link>
          ) : favorites.status === "unavailable" ? (
            <p>즐겨찾기 서버가 아직 준비되지 않아 ♥ 버튼을 숨겼습니다.</p>
          ) : null}
          {showFavOnly && <span>이 목록에 있는 즐겨찾기만 보여 줍니다.</span>}
          {favorites.error && <p role="alert">{favorites.error}</p>}
        </div>
      </div>
      {displayPokemons.length === 0 && (isSearchActive || showFavOnly) ? (
        <p role="status" className="px-4 py-8 text-center text-sm text-text-muted">
          {showFavOnly
            ? "이 목록에 즐겨찾기한 포켓몬이 없습니다."
            : isSearching || waiting
              ? "검색 중…"
              : searchError
                ? "검색하지 못했어요. 인터넷 연결을 확인하고 다시 입력해 주세요."
                : "검색 결과가 없습니다."}
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 px-4 py-4">
          {displayPokemons
            .slice()
            .sort((a, b) => a.id - b.id)
            .map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                koName={names[pokemon.id]}
                favorite={
                  favReady
                    ? {
                        on: favorites.ids.includes(pokemon.id),
                        busy: favorites.pending.includes(pokemon.id),
                        onToggle: () => void favorites.toggle(pokemon.id),
                      }
                    : undefined
                }
              />
            ))}
        </div>
      )}
    </div>
    <CompareTray koNames={names} />
    </>
  );
}
