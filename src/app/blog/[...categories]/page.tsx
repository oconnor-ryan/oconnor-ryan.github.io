import BlogPostCardContainer from "@/components/blog-post-card-container"
import PageNavigator from "@/components/page-navigator"
import TagList from "@/components/tag-container"
import blogPostFetcher from "@/lib/blog/blog-post-fetcher"
import { notFound } from "next/navigation"

import styles from "./page.module.scss"
import type { Metadata } from "next"
import assert from 'assert'
import Breadcrumb from "@/components/breadcrumb"

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
//export const instant = false;

const POSTS_PER_PAGE = 10


export async function generateMetadata(props: {params: Promise<{categories: string[]}>}): Promise<Metadata> {
  const params = await props.params;
  //note that because [...categories] dynamic route syntax only matches if at least 1 path segment is provided,
  //we can safely assert that the length of the categories array is greater than 0
  assert(params.categories.length > 0)


  const lastPathSegment = params.categories[params.categories.length-1]
  //if last segment is an integer, remove the page number and only retrieve the categories from the path segment array
  const cats = isPathSegmentAInteger(lastPathSegment) ? params.categories.slice(0, params.categories.length-1) : params.categories

  const categoryBreadcrumbName = cats.join(" - ")
  const categoryPath = cats.join("/")


  //Append the current category-specific RSS feeds alongside the root RSS feeds
  return {
    title: `Blog - ${categoryBreadcrumbName}`,
    alternates: {
      types: {
      'application/rss+xml': [
        { url: `/feed/${categoryPath}/rss.xml`, title: `Ryan's ${categoryBreadcrumbName} Blog` }
      ],
      'application/atom+xml': [
        { url: `/feed/${categoryPath}/atom.xml`, title: `Ryan's ${categoryBreadcrumbName} Blog` },
      ],
      'application/feed+json': [
        { url: `/feed/${categoryPath}/rss.json`, title: `Ryan's ${categoryBreadcrumbName} Blog` },
      ],
    }
    
  },
  };
}

export async function generateStaticParams() {
  //We cannot add additional nested routes under a "catch-all" Dynamic Route (folders with [...etc] or [[...etc]]).
  //A hack we can perform for paginating these catch-all routes can be generating a "page number" category at the very end of 
  //each hierarchy of categories. Since our PageNavigator component works by simply appending a page number to the URL (or by removing
  //the page number if going back to the 1st page), we can just adjust this function's return value to append pages 2, 3, etc, then 
  //inside the actual page code, we check the last category to see if it's a number. If it is, then use it as a page number.
  //This does mean that category names cannot solely be integers, but that should be a easy rule to follow
  

  return blogPostFetcher.getCategorySlugPlusPageCombinations(POSTS_PER_PAGE).map(slugs => {
    return {categories: slugs}
  })
}


function isPathSegmentAInteger(s: string) {
  //https://stackoverflow.com/a/175787

  //note that path segments will never only be empty strings or only whitespace, so we dont have to handle the weird case
  //where Number.isInteger(Number('')) or Number.isInteger(Number("    ")) both return true since Number('') and  Number("    ")
  // both evaluate to '0', even though there's no number at all in those strings (I HATE JAVASCRIPT)

  //I would use parseInt instead, but the issue is that it loosely parses a string in search for a number, rather than checking
  //if a string is EXACTLY a integer. For example, parseInt("1cc") will return 1, since it detected a 1
  
  //try to cast to Number, or return NaN value, then check if that "number" is a integer
  return Number.isInteger(Number(s))
}


export default async function CategorySearch(props: {params: Promise<{categories: string[]}>}) {
  const params = await props.params;
  const lastPathSegment = params.categories[params.categories.length-1]
  const pageNum = isPathSegmentAInteger(lastPathSegment) ? Number(lastPathSegment) : 1

  //if last segment is an integer, remove the page number and only retrieve the categories from the path segment array
  const cats = isPathSegmentAInteger(lastPathSegment) ? params.categories.slice(0, params.categories.length-1) : params.categories

  const cat = blogPostFetcher.slugListToCategory(cats)

  if(!cat) {
    notFound()
  }


  const {posts, total_posts} = blogPostFetcher.getPostListPaginated(cats, pageNum, POSTS_PER_PAGE)

  const totalPages = Math.ceil(total_posts / POSTS_PER_PAGE)

  return (
    <main>
      <Breadcrumb baseURL="/blog" slugWrappers={blogPostFetcher.categoryToSlugWrapperList(cat)} maxCrumbs={5}/>
      <h1>{cat.name}</h1>
      <div className={styles.description}>
        <p>{cat.description}</p>
      </div>



      
      

      <TagList 
        slugs={cat.children.map(c => {
          return {
            slug: c.slug,
            name: c.name
          }
        })}
        tagLinkBase={`/blog/${cats.join("/")}`}
      />
      <BlogPostCardContainer posts={posts} css={{padding: '2em 0'}}/>
      <PageNavigator pageNum={pageNum} numPages={totalPages} baseUrl={`/blog/${cats.join("/")}`}/>

      <div className={styles.description}>
        <p><span className={`${styles.icon} ${styles.iconRSS}`}></span> To receive updates about new posts...</p>
        <ul>
          <li><a href={`/feed/${cats.join("/")}/rss.xml`}>RSS</a></li>
          <li><a href={`/feed/${cats.join("/")}/atom.xml`}>Atom</a></li>
          <li><a href={`/feed/${cats.join("/")}/rss.json`}>JSON Feed</a></li>
        </ul>
      </div>
    </main>
  )
}