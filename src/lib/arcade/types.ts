export interface ArcadeGame {
  title: string,
  game_url: string,
  caption: string
  img_url: string,
  tags: string[],
  releaseDate: Date
};



export interface ArcadeGamePaginatedResult {
  games: ArcadeGame[],
  total_pages: number
}

export const GAMES_PER_PAGE = 6;
