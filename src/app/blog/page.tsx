import blogPostFetcher from "@/lib/blog/blog-post-fetcher";
import TagList from "@/components/tag-container";
import BlogPostCardContainer from "@/components/blog-post-card-container";


// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
//export const instant = false;


export default function Blog() {

  return(
    <div>
      <h1>Welcome to My Blog!</h1>
      <h2>
        In this blog, I will mostly focus on writing programming tutorials
        as well as document some of the many programming-related issues I 
        have faced. I may also occasionally post articles related to woodworking.
      </h2>
      <h2>You can search for an article using these categories:</h2>
      <TagList 
        slugs={blogPostFetcher.getCategories([]).map(c => {
          return {
            slug: c.slug,
            name: c.name
          }
        })}
        tagLinkBase="/blog"
      />

      <h2>My most recent blog posts...</h2>
      <BlogPostCardContainer posts={blogPostFetcher.getMostRecentPostsList(4)}/>
    </div>
  );
}