import { CSSProperties } from 'react';
import styles from './tag-container.module.scss';

import { SlugWrapper } from '@/lib/blog/types';
import OutlineButton from './outline-button';

export default function TagList({slugs, css, activeSlug, dontLinkTags}: 
  {
    slugs: SlugWrapper[], 
    css?: CSSProperties, 
    activeSlug?: SlugWrapper, //the tag that is highlighted in this tag list

    /* if true, dont wrap <a> around OutlineButtons
      This prevents React hydration errors from occurring as a result
      of wrapping the <a> in Outline Button inside another parent element
      with a <a> tag. For example:

      <a>
        <TagList tags={...}
      </a>

      The above JSX would force NextJS to render using client-side rendering
      and cause a React hydration error. For more information:
      https://nextjs.org/docs/messages/react-hydration-error
    */
    dontLinkTags?: boolean 
  }
) {
  return <div style={css} className={styles.tagList}>
    {
      slugs.map(s => <OutlineButton 
        key={s.slug} 
        str={s.name} 
        href={dontLinkTags ? undefined : `/blog/${s.slug}`} 
        active={s === activeSlug}
        interactable={!dontLinkTags}
      />)
    }
  </div>
}