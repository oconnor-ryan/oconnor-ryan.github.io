import styles from "./blog-post-card.module.scss";
import { PostMetadata } from '@/lib/blog/types'

export default function BlogPostCardV2({post}: {post: PostMetadata}) {

  const thumbnail = <img className={styles.thumbnail} src={post.fm.thumbnailSrc} alt={post.fm.thumbnailCaption}></img>

  return (
    <a className={styles.card} href={`/blog/post/${post.slug}`}>
      {thumbnail}
      <h4 className={styles.title}>{post.fm.title}</h4>
      <p className={styles.date}>{post.fm.date.toLocaleDateString()}</p>
      <p className={styles.desc}>{post.fm.description}</p>
    </a>
  );
}