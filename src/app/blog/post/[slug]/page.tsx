import { Metadata } from 'next';
import { notFound } from 'next/navigation'
import MDXArticle from '@/components/article/MDXArticle';
import { MDXFileData } from '@/lib/markdown-jsx-loader';
import blogPostFetcher from '@/lib/blog/blog-post-fetcher';
import OutlineButton from '@/components/outline-button';
import Breadcrumb from '@/components/breadcrumb';
import dynamic from 'next/dynamic';
import path from 'path'



// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
//export const instant = false;



//note that this function can only return a JSON object with 
//each key being the names of the dynamic routes for this
//page (the folders with the square brackets []).

//Example: If the directory above this page is named [slug] and the 
//route above it is not dynamic, generateStaticParams should only
//return an Array of JSON objects, with each JSON having one
//key named "slug".

//Code Example: In /app/blog/[slug]/page.tsx:
//  export function generateStaticParams() {
//    return [{slug: 'hi'}, {slug: 'there'}];
//  }
export async function generateStaticParams() {
   /*
    Generates the needed RSS feed files. 

    Note: In development build, this command will be run each time the user visits the /blog page.
    In production, this command will only be called once at build time.

    Weird Bug?: When running 'next build', the RSS feeds will only be generated if 
    the generateStaticParams method does NOT return an empty list
  */
  await blogPostFetcher.generateRSSFeedsForAll(); 

  return blogPostFetcher.getAllTitleSlugs().map(slug => ({slug: slug}));
}

export async function generateMetadata(props: {params: Promise<{slug: string}>}): Promise<Metadata> {
  const params = await props.params;
  const postData = blogPostFetcher.getPostMetadata(params.slug);
  blogPostFetcher
  if(!postData) {
    return {}
  }
  return {
    title: postData.fm.title,
    description: postData.fm.description
  };
}

export default async function Post(props: {params: Promise<{slug: string}>}) {
  const params = await props.params;
  const post = await blogPostFetcher.loadPost(params.slug)
  if(!post) {
    notFound()
  }



  const Post = dynamic(() => import(`posts/${path.relative("./posts", post.fm._filepath)}`))

  //TODO: Instead of selecting related posts based only off of similar categories or post dates, embed related posts directly in the frontmatter of a article.
  //This would allow me to update the related articles to point to the next and previous parts of the post.
  return <>
    <div style={{marginTop: '2em'}}></div>
    <Breadcrumb baseURL="/blog" slugWrappers={blogPostFetcher.categoryToSlugWrapperList(post.category)} maxCrumbs={5}/>
    
    <MDXArticle mdxData={post.fm}>
      {/*<h2>Thanks For Reading My Post! Here's Some Other Posts You May Like:</h2>*/}
      {/*relatedPostJSX*/}
      <Post />
    </MDXArticle>
  </>;
}