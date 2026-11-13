import {getSlugsToAllPosts, getPostDataFromSlug, searchForNextRelatedPosts, getTagsFromSlug} from '@/lib/blog-post-handler';
import { generateRSSFeedFiles } from '@/lib/blog-post-handler';


import BlogCardContainer from '@/components/blog-card-container';
import TagList from '@/components/tag-container';
import { Metadata } from 'next';
import { notFound } from 'next/navigation'
import MDXArticle from '@/components/article/MDXArticle';
import { markdownFileToPage } from '@/lib/markdown-jsx-loader';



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
  await generateRSSFeedFiles(); 

  return getSlugsToAllPosts().map(slug => ({slug: slug}));
}

export function generateMetadata({params}: {params: {slug: string}}) : Metadata {
  let postData = getPostDataFromSlug(params.slug)!;
  return {
    title: postData.frontMatter.title,
    description: postData.frontMatter.description
  };
}

export default async function Post({params} : {params: {slug: string}}) {
  const postData = getPostDataFromSlug(params.slug);

  if(!postData) {
    notFound();
  }

  //as much as I hate immediately-invoked functions, using one here allows mdxData to be a constant
  const mdxData = await (async () => {
    try {
      return await markdownFileToPage(`posts/${params.slug}.mdx`)
    } catch(e) {
      notFound()
    }
  })()


  
  const postTags = getTagsFromSlug(postData.slug);

  const relatedPosts = searchForNextRelatedPosts(postData, 3);

  //if there are no other posts available, tell the user that there are no more posts and
  //that more will be coming soon. Otherwise, display 1-3 other posts
  const relatedPostJSX = relatedPosts.length == 0 ? 
    <></>
    : 
    <BlogCardContainer posts={relatedPosts}/>
  ;


  return (
    <MDXArticle mdxData={mdxData}>
      <h2>Thanks For Reading My Post! Here's Some Other Posts You May Like:</h2>
      {relatedPostJSX}

      <h2>Tags Used By This Post</h2>
      <TagList tags={postTags}/>
    </MDXArticle>
  );
}