import styles from '@/styles/article.module.scss';
import Frame from '@/components/frame';
import {MDXFileData} from '@/lib/markdown-jsx-loader'
import { PropsWithChildren } from 'react';

export default function MDXArticle({mdxData, children} : PropsWithChildren<{mdxData: MDXFileData}>) {
  const data = mdxData

  
  //if there is a thumbnail image, display it in a Frame Component
  const frame = data.meta.thumbnailSrc ?
    <div className={styles.thumbnail}>
      <Frame 
        src={data.meta.thumbnailSrc}
        caption={data.meta.thumbnailCaption}
      />
    </div>
    :
    <></>
  ;
  
  return (
    <main className={styles.main}>
      {frame}
      <h1 className={styles.title}>{data.meta.title}</h1>
      <p className={styles.description}>{data.meta.description}</p>
      {data.meta.date ? 
        <p className={styles.textNotInArticle}>Posted: {data.meta.date.toLocaleDateString()}</p>
        :
        <></>
      }
      

      <hr/>
      <article className={styles.article}>
      {data.jsx}
      </article>
      <hr/>

      {children}
    </main>
  );
}