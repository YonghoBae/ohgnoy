
// Pokemon 전체도, 도감 목록용으로 줄인 ListPokemon도 받는다
export type SpriteSource = {
  sprites: {
    front_default: string | null;
    other?: { "official-artwork"?: { front_default: string | null } };
  };
};

export function getPixelSpriteUrl(pokemon: SpriteSource): string {
  return (
    pokemon.sprites.front_default ??
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    ""
  );
}
