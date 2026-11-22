import { MDXFrontMatter } from "@/lib/markdown-jsx-loader"
import { SlugWrapper } from "@/lib/utils"



export interface Category {
  name: string
  slug: string
  dirpath: string //absolute path of category's directory on file system
  description: string
  parent: Category | null
  children: Category[]
  total_posts: number // total number of posts within this Category, INCLUDING posts within all subcategories 
  post_title_slugs: SlugWrapper[] 
}

export interface PostMetadata {
  fm: MDXFrontMatter,
  category: Category
  slug: string
}

export interface Post {
  meta: PostMetadata,
  jsx: JSX.Element
}