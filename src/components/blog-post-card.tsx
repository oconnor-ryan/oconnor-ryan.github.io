import styles from "./blog-post-card.module.scss";
import { PostMetadata } from '@/lib/blog/types'
import TagList from "./tag-container";
import { formatDateAsYYYYMMDD } from "@/lib/utils";

export default function BlogPostCard({post}: {post: PostMetadata}) {

  const thumbnail = <img className={styles.thumbnail} src={post.fm.thumbnailSrc} alt={post.fm.thumbnailCaption}></img>

  return (
    <a className={styles.card} href={`/blog/post/${post.fm.slug}`}>
      {thumbnail}
      <h4 className={styles.title}>{post.fm.title}</h4>
      <p className={styles.date}>Published: {formatDateAsYYYYMMDD(post.fm.published)}</p>
      <p className={styles.date}>Updated: {formatDateAsYYYYMMDD(post.fm.updated)}</p>

      <p className={styles.desc}>{post.fm.description}</p>
      <TagList 
        slugs={[{slug: post.category.slug, name: post.category.name}]} 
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