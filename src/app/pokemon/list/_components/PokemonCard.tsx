"use client";

import Link from "next/link";
import type { ListPokemon } from "@/lib/pokemon/transformers/toListPokemon";
import React from "react";
import { BiGitCompare } from "react-icons/bi";

import useCompare from "@/lib/pokemon/hooks/useCompare";
import FavoriteButton from "@/app/pokemon/_components/FavoriteButton";
import PixelCard from "@/app/_components/ui/pixel/PixelCard";
import PixelSprite from "@/app/_components/ui/pixel/PixelSprite";
import TypeBadge from "@/app/_components/TypeBadge";
import { PokemonTypeName } from "@/types/pokemon/domain";

export default function PokemonCard({
  pokemon,
  koName,
  favorite,
}: {
  pokemon: ListPokemon;
  koName?: string;
  // Absent while favorites are unavailable: the heart is hidden.
  favorite?: { on: boolean; busy: boolean; onToggle: () => void };
}): React.JSX.Element {
  const { isComparing, toggleCompare } = useCompare();
  const comparing = isComparing(pokemon);

  return (
    // content-visibility: 150장 넘는 카드 중 화면 밖은 그리지 않는다(높이는 미리 잡아 스크롤이 튀지 않게)
    <PixelCard className="flex h-fit w-full flex-col items-center justify-center px-3 py-2 [content-visibility:auto] [contain-intrinsic-size:auto_236px]">
      <div className="mb-1 flex w-full flex-row justify-between">
        {favorite && (
          <FavoriteButton
            on={favorite.on}
            busy={favorite.busy}
            name={koName ?? pokemon.name}
            onToggle={favorite.onToggle}
          />
        )}
        <button
          type="button"
          // 카드마다 같은 이름이면 스크린리더가 어느 포켓몬인지 몰랐다. 고른 상태는 색만이 아니라 배경으로도 보인다.
          aria-label={`${koName ?? pokemon.name} 비교`}
          aria-pressed={comparing}
          onClick={() => toggleCompare(pokemon)}
          className={`group -m-1 ml-auto p-1 ${comparing ? "bg-[var(--px-active)]" : ""}`}
        >
          <BiGitCompare
            aria-hidden
            className={`h-5 w-5 transition-transform duration-300 ease-in-out group-hover:scale-125 ${
              comparing ? "text-red-600" : "text-primary"
            }`}
          />
        </button>
      </div>
      {/* 이름도 눌린다(전엔 그림만 링크였다). 그림 링크는 같은 곳이라 탭 순서·스크린리더에서 뺀다. */}
      <h2 className="font-mono-pixel w-11/12 truncate text-center text-sm font-bold">
        <Link href={`/pokemon/${pokemon.id}`} className="hover:text-primary hover:underline">
          {koName ?? pokemon.name.toUpperCase()}
        </Link>
      </h2>
      <Link href={`/pokemon/${pokemon.id}`} tabIndex={-1} aria-hidden="true">
        <PixelSprite pokemon={pokemon} alt="" size={130} />
      </Link>
      <div className="mt-1 flex flex-row items-center justify-center gap-2">
        {pokemon.types.map(({ type: { name } }) => (
          <TypeBadge key={name} type={name as PokemonTypeName} size="sm" />
        ))}
      </div>
    </PixelCard>
  );
}
