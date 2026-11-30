import styles from './article.module.scss';
import Frame from '@/components/frame';
import {MDXFileData} from '@/lib/markdown-jsx-loader'
import { formatDateAsYYYYMMDD } from '@/lib/utils';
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
      <p className={styles.description}>
        Published: {formatDateAsYYYYMMDD(data.meta.published)} <br/>
        Updated: {formatDateAsYYYYMMDD(data.meta.updated)} <br/><br/> 
        {data.meta.description}
      </p>
      

      <hr/>
      <article className={styles.article}>
      {data.jsx}
      </article>
      <hr/>

      {children}
    </main>
  );
}