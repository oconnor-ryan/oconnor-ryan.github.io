import gameFetcher from "@/lib/arcade/arcade-game-fetcher"



import styles from "./page.module.scss";
import ArcadeGameSearchContainer from "@/components/arcade/game-search-container";
import TagList from "@/components/tag-container";



export default function Arcade() {
  const pageNum = 1
  const data = gameFetcher.getGames("all", pageNum, 2)
  const gameData = data.games

  return(
    <main className={styles.games}>
      <h1>Welcome to My Arcade!</h1>
      <p className={styles.description}>
        Here, I will show off some of the games I have made over the years! 
        Most of my games here are free-to-play and run right on your browser.
      </p>
      
      <TagList 
        slugs={gameFetcher.getTags()}
        tagLinkBase="/arcade"
      />

      <h2>Featured Games</h2>

      

      <ArcadeGameSearchContainer gameData={gameData}/>

      
    </main>
  );
}
