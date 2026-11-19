import { ArcadeGame } from "@/lib/arcade/types"
import styles from './game-search-container.module.scss'
import PageNavigator from "@/components/page-navigator"
import ArcadeGameSearchCard from "./game-search-card"

export default function ArcadeGameSearchContainer({gameData, pageNum, numPages}: {gameData: ArcadeGame[], pageNum?: number, numPages?: number}) {
  //TODO: This is basically a copy of BlogPostCardContainer, except it takes in a list of ArcadeGames instead of a list of PostMetadata. 
  //Consider converting this into a more generic, reusable component
  
  return <>
    <div className={styles.gameContainer}>
      {gameData.map((item) => <ArcadeGameSearchCard key={item.img_url} game={item}/>)}
    </div>
    {pageNum && numPages ?
      <PageNavigator pageNum={pageNum} numPages={numPages} baseUrl={`/arcade`}/>
      :
      <></>
    }
  </>
}