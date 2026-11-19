import { Metadata } from 'next';
import { notFound } from 'next/navigation'
import MDXArticle from '@/components/article/MDXArticle';
import { MDXFileData } from '@/lib/markdown-jsx-loader';
import blogPostFetcher from '@/lib/blog/blog-post-fetcher';
import OutlineButton from '@/components/outline-button';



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

export function generateMetadata({params}: {params: {slug: string}}) : Metadata {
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

export default async function Post({params} : {params: {slug: string}}) {
  const post = await blogPostFetcher.loadPost(params.slug)
  if(!post) {
    notFound()
  }


  const mdxData: MDXFileData = {
    jsx: post.jsx,
    meta: post.meta.fm
  }


  //TODO: Instead of selecting related posts based only off of similar categories or post dates, embed related posts directly in the frontmatter of a article.
  //This would allow me to update the related articles to point to the next and previous parts of the post.
  return <>
    <div style={{marginTop: '2em'}}></div>
    <OutlineButton
      str={`Back to ${post.meta.category.name}`}
      interactable={true}
      href={`/blog/${blogPostFetcher.categoryToSlugList(post.meta.category).join("/")}`}
    />
    <MDXArticle mdxData={mdxData}>
      {/*<h2>Thanks For Reading My Post! Here's Some Other Posts You May Like:</h2>*/}
      {/*relatedPostJSX*/}
    </MDXArticle>
  </>;
}