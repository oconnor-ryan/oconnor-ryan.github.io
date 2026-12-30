import fs from 'fs'
import matter from 'gray-matter';
import path from 'path'
import { slugify } from './utils';



import type { JSX } from "react";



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



function parseFrontMatter(m: {[key: string]: any} ): MDXFrontMatter {

  const published = new Date()
  const updated = new Date()

  //set the timestamp so that the date string is guaranteed to be parsed in the UTC timezone, rather than another timezone
  published.setTime(Date.parse(m.published))
  updated.setTime(Date.parse(m.updated))


  return {
    title: m.title ?? "",
    description: m.description ?? "",
    slug: m.slug, //slug is REQUIRED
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




