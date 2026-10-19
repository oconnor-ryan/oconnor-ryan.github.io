import {GAMES} from "@/lib/arcade-game-list"



import Frame from "@/components/frame";
import PageNavigator from "@/components/page-navigator";
import styles from "./page.module.scss";

export const GAMES_PER_PAGE = 20;


export default function Arcade({params}: {params: {page: string}}) {
  const numPages = Math.ceil(GAMES.length / GAMES_PER_PAGE);

  //if going to /arcade, the params json will not have the
  // "page" property because that is only added in pages under
  // the [page] directory. If params.pages is not defined, the
  //page number is 1
  const pageNum = !params.hasOwnProperty('page') ? 1 : Number(params.page);
  const start = GAMES_PER_PAGE * (pageNum - 1); 
  const end = start + GAMES_PER_PAGE;


  const gameData = GAMES.slice(start, end);


  return(
    <main className={styles.games}>
      <h1>Welcome to My Arcade!</h1>
      <p className={styles.description}>
        Here, I will show off some of the games I have made over the years as well as some of the high scores I earned in other games! 
        Most of my games here are free-to-play and run right on your browser.
      </p>
      
      <a href="/blog/post/1cc-list" className={styles.goTo1CC}>
        To view the scores and replays from other games I've played, click here!
      </a>

      <h2>My Arcade</h2>

      <div className={styles.gameContainer}>
        {gameData.map((item) => <Frame key={item.img_url} src={item.img_url} caption={item.caption} href={item.game_url} newTab={true}/>)}
      </div>
      <PageNavigator pageNum={pageNum} numPages={numPages}/>

      
    </main>
  );
}
