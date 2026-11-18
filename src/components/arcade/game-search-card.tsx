import styles from "./game-search-card.module.scss";
import TagList from "@/components/tag-container";
import { ArcadeGame } from "@/lib/arcade/types";

export default function ArcadeGameSearchCard({game}: {game: ArcadeGame}) {
  //TODO: This is basically a copy of BlogPostCardV2, except it takes in a ArcadeGame instead of PostMetadata. Consider converting this into a more generic, reusable component
  const thumbnail = <img className={styles.thumbnail} src={game.img_url} alt={game.caption}></img>

  return (
    <a className={styles.card} href={game.game_url}>
      {thumbnail}
      <h4 className={styles.title}>{game.title}</h4>
      <p className={styles.date}>{game.releaseDate.toLocaleDateString()}</p>
      <p className={styles.desc}>{game.caption}</p>
      {/* Value of slug does not matter since we are not creating links out of each tag */}
      <TagList 
        slugs={game.tags.map(t => {return {slug: t, name: t}})} 
        css={{
          width: '90%',
          margin: '1em auto', 
          fontSize: '0.7em', 
          padding: '0em', 
          gridTemplateColumns: 'repeat(auto-fit, 150px)'
        }} 
      />
    </a>
  );
}