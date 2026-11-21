import Frame from '@/components/frame';
import ArcadeGameWindow from '@/components/arcade/game-window';
import fs from 'fs'
import matter from 'gray-matter';
import { compileMDX } from 'next-mdx-remote/rsc';
import path from 'path'



export interface MDXFrontMatter {
  title: string,
  description: string,
  thumbnailSrc: string,
  thumbnailCaption: string,
  published: Date,
  updated: Date,
  tags: string[],
  draft: boolean
}

export interface MDXFileData {
  jsx: JSX.Element,
  meta: MDXFrontMatter
}


//relative to root of project
const BASE_DIR = "./src";

async function parseMarkdown(markdown: string) : Promise<JSX.Element> {
  const {content} = await compileMDX({
    source: markdown,
    components: {Frame, ArcadeGameWindow},
    options: {
      //front matter was already parsed, so no need to do so here
      parseFrontmatter: false
    }
  });

  return content
}


function parseFrontMatter(m: {[key: string]: any} ): MDXFrontMatter {
  return {
    title: m.title ?? "",
    description: m.description ?? "",
    thumbnailSrc: m.thumbnailSrc ?? "",
    thumbnailCaption: m.thumbnailCaption ?? "",
    published: new Date(m.published),
    updated: new Date(m.updated),

    tags: m.tags ?? [],

    //draft is only true if it is set to 1 or true, false otherwise
    draft: m.draft ? ["1", "true"].includes(String(m.draft).trim().toLowerCase()) : false
  }
}


export function loadMarkdownFileFrontMatter(filePath: string) {
  const absfilePath = path.resolve(BASE_DIR, filePath)
  const fileContent = fs.readFileSync(absfilePath)

  const frontMatter = matter(fileContent)
  const meta = parseFrontMatter(frontMatter.data)
  return meta

}

export async function loadMarkdownFileFull(filePath: string): Promise<MDXFileData>{

  const absfilePath = path.resolve(BASE_DIR, filePath)

  const fileContent = fs.readFileSync(absfilePath)

  const frontMatter = matter(fileContent)
  const meta = parseFrontMatter(frontMatter.data)
  const markdownString = frontMatter.content

  const content = await parseMarkdown(markdownString)

  return {
    jsx: content,
    meta: meta
  }
  
}



