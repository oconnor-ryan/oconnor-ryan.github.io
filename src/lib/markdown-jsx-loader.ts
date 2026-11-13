import Frame from '@/components/frame';
import OutlineButton from '@/components/outline-button';
import fs from 'fs'
import matter from 'gray-matter';
import { compileMDX } from 'next-mdx-remote/rsc';
import path from 'path'



interface PageMetadata {
  title: string,
  description: string,
  thumbnailSrc: string,
  thumbnailCaption: string,
  date: Date | undefined,
  tags: string[],
  draft: boolean
}

export interface MDXPage {
  jsx: JSX.Element,
  meta: PageMetadata
}


//relative to root of project
const BASE_DIR = "./src";

async function parseMarkdown(markdown: string) : Promise<JSX.Element> {
  const {content} = await compileMDX({
    source: markdown,
    components: {Frame, OutlineButton},
    options: {
      //front matter was already parsed, so no need to do so here
      parseFrontmatter: false
    }
  });

  return content
}


function parseFrontMatter(m: {[key: string]: any} ): PageMetadata {
  return {
    title: m.title ?? "",
    description: m.description ?? "",
    thumbnailSrc: m.thumbnailSrc ?? "",
    thumbnailCaption: m.thumbnailCaption ?? "",
    date: m.date ? new Date(m.date) : undefined,
    tags: m.tags ?? [],

    //draft is only true if it is set to 1 or true, false otherwise
    draft: m.draft ? ["1", "true"].includes(String(m.draft).trim().toLowerCase()) : false
  }
}


export function markdownFileGetFrontMatter(filePath: string) {
  const absfilePath = path.resolve(BASE_DIR, filePath)
  const fileContent = fs.readFileSync(absfilePath)

  const frontMatter = matter(fileContent)
  const meta = parseFrontMatter(frontMatter.data)
  return meta

}

export async function markdownFileToPage(filePath: string): Promise<MDXPage>{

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



