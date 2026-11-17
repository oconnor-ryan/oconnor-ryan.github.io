import { slugify, SlugWrapper } from "@/lib/utils";
import { ArcadeGame, ArcadeGamePaginatedResult } from "./types";


const GAMES: ArcadeGame[] = [
  {
    title: "I am the Airforce!",
    game_url: "/blog/post/i-am-the-airforce-godot-edition",
    img_url: "/arcade/game/i-am-the-airforce/Thumbnail.jpg",
    caption: "A remake of my first ever video game from my 1st year programming in high school. Created using Godot 4.3.",
    tags: ["shmup", "2d"],
    releaseDate: new Date(2026, 11-1, 16)
  }
];


class ArcadeGameFetcher {


  public getGames(tag: string, page: number, games_per_page: number): ArcadeGamePaginatedResult {
    tag = tag.toLowerCase();

    function getGameMetadata(tag: string) {
      if(tag === "all") {
        return GAMES
      }
      return GAMES.filter(g => g.tags.includes(tag))
    }
    
    const games = getGameMetadata(tag);

    games.sort((a, b) => {
      return b.releaseDate.getTime() - a.releaseDate.getTime()
    })

    const start = (page-1) * games_per_page;
    const end = start + games_per_page

    return {
      games: games.slice(start, end),
      total_pages: Math.trunc(games.length / games_per_page) + 1
    }
  }

  public getTags(): SlugWrapper[] {
    const set = new Set<string>()
    for(const g of GAMES) {
      for(const t of g.tags) {
        set.add(t)
      }
    }
    return Array.from(set.keys()).map(t => {
      return {
        name: t,
        slug: slugify(t)
      }
    })
  }

  public getNumPagesForTag(slugified_tag: string, games_per_page: number): number {

    const totalGames = GAMES.filter(g => {
      const slug_tags = g.tags.map(t => slugify(t))
      return slug_tags.includes(slugified_tag)
    }).length

    const numPages = Math.trunc(totalGames / games_per_page)


    return numPages
  }
}

export default new ArcadeGameFetcher()
