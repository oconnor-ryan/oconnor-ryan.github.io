import { CSSProperties } from 'react';
import styles from './tag-container.module.scss';

import { SlugWrapper } from '@/lib/utils';
import OutlineButton from './outline-button';

export default function TagList({slugs, css, activeSlug, tagLinkBase}: 
  {
    slugs: SlugWrapper[], 
    css?: CSSProperties, 
    activeSlug?: SlugWrapper, //the tag that is highlighted in this tag list

    /* if defined, dont wrap <a> around OutlineButtons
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
    tagLinkBase?: string 
  }
) {
  return <div style={css} className={styles.tagList}>
    {
      slugs.map(s => <OutlineButton 
        key={s.slug} 
        str={s.name} 
        href={tagLinkBase ? `${tagLinkBase}/${s.slug}` : undefined} 
        active={s === activeSlug}
        interactable={!!tagLinkBase}
      />)
    }
  </div>
}