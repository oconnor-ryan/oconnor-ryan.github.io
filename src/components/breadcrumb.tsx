import { SlugWrapper } from "@/lib/utils";

import styles from "./breadcrumb.module.scss"

function slugListToPath(slugs: string[], endAtExc: number) {
  return slugs.slice(0, endAtExc).join("/")
}

function CrumbAndSpacer({crumb, crumbURL}: {crumb: string, crumbURL: string}) {
  return <>
    <span className={styles.crumbspacer}>/</span>
    <a  href={crumbURL} className={styles.crumb}>{crumb}</a>
  </>
}

//Note that this will primarily be used for listing parent categories in the blog search pages and blog posts. Ideally, there should never be
//more than 5 layers of nesting, so that is what I will design this for. I will still at least allow the max number of crumbs
//to be specified, for the sake of flexibility.
export default function Breadcrumb({baseURL, slugWrappers, maxCrumbs = 5}: {baseURL: string, slugWrappers: SlugWrapper[], maxCrumbs: number}) {

  const slugList = slugWrappers.map(s => s.slug)

  const tooManySlugs = slugWrappers.length > maxCrumbs
  
  const lastNCrumbs = tooManySlugs ? slugWrappers.slice(-maxCrumbs) : slugWrappers

  const endSlugIndex = (tooManySlugs ? slugList.length - maxCrumbs : 0) + 1


  return <span className={styles.breadcrumb}>
    <a key="home" href={baseURL} className={styles.crumb}>Blog</a>

    {tooManySlugs ? <CrumbAndSpacer crumb="..." crumbURL={baseURL}/> : <></>}

    {lastNCrumbs.map((c, i) => {
      const path = slugListToPath(slugList, i + endSlugIndex)
      return <CrumbAndSpacer key={`${baseURL}/${path}`} crumb={c.name} crumbURL={`${baseURL}/${path}`}/>
    })}
  </span>
}