import Frame from "@/components/frame"
import { ArcadeGame } from "@/lib/arcade/types"
import styles from './game-search-container.module.scss'
import PageNavigator from "@/components/page-navigator"

export default function ArcadeGameSearchContainer({gameData, pageNum, numPages}: {gameData: ArcadeGame[], pageNum?: number, numPages?: number}) {
  return <>
    <div className={styles.gameContainer}>
      {gameData.map((item) => <Frame key={item.img_url} src={item.img_url} caption={item.caption} href={item.game_url} newTab={true}/>)}
    </div>
    {pageNum && numPages ?
      <PageNavigator pageNum={pageNum} numPages={numPages}/>
      :
      <></>
    }
  </>
}