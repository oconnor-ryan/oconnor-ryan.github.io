import styles from './article.module.scss';
import Frame from '@/components/frame';
import {MDXFrontMatter} from '@/lib/markdown-jsx-loader'
import { formatDateAsYYYYMMDD } from '@/lib/utils';
import { PropsWithChildren } from 'react';

export default function MDXArticle({children, mdxData} : PropsWithChildren<{mdxData: MDXFrontMatter}>) {
  const data = mdxData

  
  //if there is a thumbnail image, display it in a Frame Component
  const frame = data.thumbnailSrc ?
    <div className={styles.thumbnail}>
      <Frame 
        src={data.thumbnailSrc}
        caption={data.thumbnailCaption}
      />
    </div>
    :
    <></>
  ;
  
  return (
    <main className={styles.main}>
      {frame}
      <p className={styles.description}>
        Published: {formatDateAsYYYYMMDD(data.published)} <br/>
        Updated: {formatDateAsYYYYMMDD(data.updated)} <br/><br/> 
        {data.description}
      </p>
      

      <hr/>
      <article className={styles.article}>
      {children}
      </article>
      <hr/>

    </main>
  );
}