import Frame from '@/components/frame';
import ArcadeGameWindow from '@/components/arcade/game-window';
import fs from 'fs'
import matter from 'gray-matter';
import { compileMDX } from 'next-mdx-remote/rsc';
import path from 'path'
import { slugify } from './utils';



export interface MDXFrontMatter {
  title: string,
  slug: string,
  description: string,
  thumbnailSrc: string,
  thumbnailCaption: string,
  published: Date,
  updated: Date,
  tags: string[],
  draft: boolean,

  //not technically a part of the frontmatter. This is essentially metadata of where the MDX was parsed from.
  _filepath: string
}

export interface MDXFileData {
  jsx: JSX.Element,
  meta: MDXFrontMatter
}


//relative to root of project
const BASE_DIR = "./";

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

  const published = new Date()
  const updated = new Date()

  //set the timestamp so that the date string is guaranteed to be parsed in the UTC timezone, rather than another timezone
  published.setTime(Date.parse(m.published))
  updated.setTime(Date.parse(m.updated))


  return {
    title: m.title ?? "",
    description: m.description ?? "",
    slug: m.slug ? m.slug : slugify(m.title ?? ""),
    thumbnailSrc: m.thumbnailSrc ?? "",
    thumbnailCaption: m.thumbnailCaption ?? "",
    published: published,
    updated: updated,


    tags: m.tags ?? [],

    //draft is only true if it is set to 1 or true, false otherwise
    draft: m.draft ? ["1", "true"].includes(String(m.draft).trim().toLowerCase()) : false,

    _filepath: ""
  }
}


export function loadMarkdownFileFrontMatter(filePath: string) {
  const absfilePath = path.resolve(BASE_DIR, filePath)
  const fileContent = fs.readFileSync(absfilePath)

  const frontMatter = matter(fileContent)
  const meta = parseFrontMatter(frontMatter.data)
  meta._filepath = filePath
  return meta

}

export async function loadMarkdownFileFull(filePath: string): Promise<MDXFileData>{

  const absfilePath = path.resolve(BASE_DIR, filePath)

  const fileContent = fs.readFileSync(absfilePath)

  const frontMatter = matter(fileContent)
  const meta = parseFrontMatter(frontMatter.data)
  meta._filepath = filePath

  const markdownString = frontMatter.content

  const content = await parseMarkdown(markdownString)

  return {
    jsx: content,
    meta: meta
  }
  
}



