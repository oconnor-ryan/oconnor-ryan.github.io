import gameFetcher from "@/lib/arcade/arcade-game-fetcher"



import styles from "../page.module.scss";
import ArcadeGameSearchContainer from "@/components/arcade/game-search-container";
import { GAMES_PER_PAGE } from "@/lib/arcade/types";
import TagList from "@/components/tag-container";



export function generateStaticParams() {
  return gameFetcher.getTags().map(s => s.slug)
}

export default function ArcadeGameList({params}: {params: {tag: string, page: string}}) {
  //if going to /arcade, the params json will not have the
  // "page" property because that is only added in pages under
  // the [page] directory. If params.pages is not defined, the
  //page number is 1
  const pageNum = params.page ? Number(params.page) : 1 
  const data = gameFetcher.getGames(params.tag, pageNum, GAMES_PER_PAGE)
  const gameData = data.games
  const numPages = data.total_pages

  return(
    <main className={styles.games}>
      <h1>My Arcade</h1>
      
      <TagList 
        slugs={gameFetcher.getTags()}
        tagLinkBase="/arcade"

      />
      
      <h2>Games with the tag {params.tag}</h2>
      <p className={styles.description}>
        Tag Description will go here, eventually...
      </p>
      <ArcadeGameSearchContainer gameData={gameData} numPages={numPages} pageNum={pageNum} />

      
    </main>
  );
}
