import { MDXFrontMatter } from "@/lib/markdown-jsx-loader"



import type { JSX } from "react";



export interface Category {
  name: string
  slug: string
  dirpath: string //absolute path of category's directory on file system
  description: string
  parent: Category | null
  children: Category[]
  total_posts: number // total number of posts within this Category, INCLUDING posts within all subcategories 
  posts: PostMetadata[] 
}

export interface PostMetadata {
  fm: MDXFrontMatter,
  category: Category
}

export interface Post {
  meta: PostMetadata,
  jsx: JSX.Element
}