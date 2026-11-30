import { CSSProperties } from "react";
import styles from "./blog-card-container.module.scss";

import { PostMetadata } from '@/lib/blog/types'

import BlogPostCard from "./blog-post-card";


export default function BlogPostCardContainer({posts, css} : {posts: Readonly<PostMetadata[]>, css?: CSSProperties}) {
  if(posts.length === 0) {
    return <div style={css} className={styles.cardContainer}>
      <p className={styles.noPosts}>No posts have been made here!</p>
    </div>
  }
  return <div style={css} className={styles.cardContainer}>
    {posts.map(post => <BlogPostCard key={post.fm.slug} post={post} />)}
  </div>;
}