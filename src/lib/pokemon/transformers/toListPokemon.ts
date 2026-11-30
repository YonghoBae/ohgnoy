import { Pokemon } from "pokenode-ts";

// 도감 목록·비교 트레이가 실제로 읽는 필드만. 서버 페이지가 PokeAPI의 Pokemon 전체(기술 수백 개, 세대별 스프라이트)를
// 클라이언트 컴포넌트에 넘겨 1세대 목록 HTML이 47MB였다.
export type ListPokemon = Pick<Pokemon, "id" | "name" | "types"> & {
  sprites: {
    front_default: string | null;
    other?: { "official-artwork"?: { front_default: string | null } };
  };
};

export const toListPokemon = (p: Pokemon): ListPokemon => ({
  id: p.id,
  name: p.name,
  types: p.types,
  sprites: {
    front_default: p.sprites.front_default,
    other: { "official-artwork": { front_default: p.sprites.other?.["official-artwork"]?.front_default ?? null } },
  },
});
