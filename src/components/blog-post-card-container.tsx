import { CSSProperties } from "react";
import styles from "./blog-card-container.module.scss";

import { PostMetadata } from '@/lib/blog/types'

import BlogPostCardV2 from "./blog-post-card-v2";


export default function BlogPostCardContainer({posts, css} : {posts: PostMetadata[], css?: CSSProperties}) {
  return <div style={css} className={styles.cardContainer}>
    {posts.map(post => <BlogPostCardV2 key={post.slug} post={post} />)}
  </div>;
}