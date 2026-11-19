import {Category, Post, PostMetadata} from "./types"
import fs from 'fs'
import path from 'path'
import { loadMarkdownFileFrontMatter, loadMarkdownFileFull } from "../markdown-jsx-loader"
import { Feed } from "feed"
import { slugify, SlugWrapper } from "@/lib/utils"


const POSTS_DIR = "./src/posts"


interface PostMetaSmall {
  filename: string,
  cat: Category
}

interface TitleToPostMetaMap {
  [slugs: string]: PostMetaSmall
}


interface PostMetadataPaginatedResult {
  posts: PostMetadata[]
  total_pages: number
}



function findCategories(): Category[] {
  //rather than placing categories in the front-matter, we will instead take advantage of the folder hierarchy under /src/posts to
  //construct categories.

  function _findCategories(filePath: string, parent: Category | null): Category[] {

    function slugifyMDXFilename(filename: string) {
      const nameNoExt = filename.slice(0, filename.lastIndexOf(".mdx"))
      return {
        slug: slugify(nameNoExt),
        name: filename
      }
    }

    //Node 16 does not support recursive option for fs.readdir, so we'll do it manually
    const dirEntries = fs.readdirSync(filePath, { withFileTypes: true})


    const dirs = dirEntries.filter((f) => f.isDirectory()).map(f => f.name)

    //the file name (without the extension) is used as the slug within the URL.
    const posts_file_names = dirEntries.filter((f) => f.isFile() && f.name.toLowerCase().endsWith(".mdx")).map(f => f.name)
    const post_slugs: SlugWrapper[] = posts_file_names.map(f => slugifyMDXFilename(f))

    //now that we know this parent's total number of posts and their titles, update 
    //the parent now with those values
    if(parent) {
      parent.total_posts = post_slugs.length
      parent.post_title_slugs = post_slugs
    }
      
    const rtn: Category[] = []

    //base case triggers if no categories are returned from readdirSync
    if(dirs.length == 0) {
      return rtn
    }


    for(const d of dirs) {
      let cat: Category = {
        name: d, 
        slug: slugify(d), 
        parent: parent, 

        //we don't know these values yet
        children: [], 
        post_title_slugs: [],
        total_posts: 0
      }
      cat.children = _findCategories(path.resolve(filePath, d), cat)

      //make sure to add up posts from all child Categories
      for(const c of cat.children) {
        cat.total_posts += c.total_posts
      }
      rtn.push(cat)
    }

    return rtn;
  }


  //recursively search the POSTS_DIR for every category/subcategory, which will return the following type:
  const rtn = _findCategories(POSTS_DIR, null)

  return rtn
}


function generateTitleToCategoryMapper(cache: BlogPostCache): TitleToPostMetaMap {
  let rtn: TitleToPostMetaMap = {}

  function _mapTitleToCategory(cats: Readonly<Category[]>, map: TitleToPostMetaMap) {
    for(const cat of cats) {
      for(const title of cat.post_title_slugs) {
        map[title.slug] = {cat: cat, filename: title.name}
      }
      _mapTitleToCategory(cat.children, map)
    }
  }

  _mapTitleToCategory(cache.getCategories(), rtn)

  
  return rtn
}

function _slugListToCategory(top_level_categories: Readonly<Category[]>, category_slugs: string[]): Category | null {
  let list: Category[] = [...top_level_categories] //shallow copy of each category.
  let cat: Category | null = null
  for(const s of category_slugs) {
    const c = list.find(c => slugify(c.name) == s)
    if(!c) {
      return null;
    }
    list = c.children
    cat = c
  }

  return cat
}

function categoryToSlugPath(cat: Category): SlugWrapper[] {
  const list: SlugWrapper[] = []

  let c: Category | null = cat
  while(c) {
    //place new elements at start of array. Since the slug path must be sorted from ancestors to descendants,
    //and we iterate over the Category from descendant to ancestor, this allows us to keep the order correct.
    list.unshift({slug: c.slug, name: c.name})
    c = c.parent
  }
  return list
}

function categoryDirPath(cat: Category) {
  const wrappers = categoryToSlugPath(cat)

  return path.resolve(POSTS_DIR, ...wrappers.map(w => w.name))

  
}


function loadFrontMatterFromMeta(m: PostMetaSmall) {
  const dirpath = categoryDirPath(m.cat)
  return loadMarkdownFileFrontMatter(path.resolve(dirpath, m.filename))
}


class BlogPostCache {
  /*
    This is a in-memory cache used to efficiently load blog posts and related data.
  */

  /*
    Rather than constantly reading the file system, we will store all categories into memory at once as a array of trees
    representing the category hierarchy. Because there will likely never be more that 1000 categories, memory usage here is 
    minimal.
  */
  private categories: Category[] = [] //empty list means that no categories are loaded
  
  
  /*
  Because blog post MDX files are not stored in a flat list anymore and must be uniquely 
  identifiable via their slugified titles, we need a quick and easy way to search for a blog post's
  MDX post via only its title; no categories are provided by the URL to help.

  To allow this, a mapper that maps slugified post titles to their appropriate metadata can be used.
  For now, we can safely load all post metadata into memory at once because:
  - This site is statically generated, so the memory footpoint of this will not appear for my users
  - There will never be more than tens of thousands of posts
  - I am not loading any files or even front matter from posts. I can get all the info I need based on each post's filepath, keeping memory
  usage to a minimum even if thousands of posts exist.
  
*/
  private titleSlugToMetadata: TitleToPostMetaMap = {}

  public getCategories(): Readonly<Category[]> {
    if(this.categories.length == 0) {
      this.categories = findCategories()
    }
    return this.categories
  }

  public getTitleSlugsToMetadataMap(): Readonly<TitleToPostMetaMap> {
    if(Object.keys(this.titleSlugToMetadata).length == 0) {
      this.titleSlugToMetadata = generateTitleToCategoryMapper(this)
    }
    return this.titleSlugToMetadata
  }


}

class BlogPostFetcher {
  private cache: BlogPostCache

  constructor(cache: BlogPostCache) {
    this.cache = cache
  }

  public categoryToSlugList(cat: Category) {
    return categoryToSlugPath(cat).map(w => w.slug)
  }

  public slugListToCategory(slugs: string[]) {
    return _slugListToCategory(this.cache.getCategories(), slugs)
  }

  public getPostMetadata(title_slug: string): PostMetadata | null {
    const meta = this.cache.getTitleSlugsToMetadataMap()[title_slug]
    if(!meta) {
      return null
    }

    const dirpath = path.resolve(POSTS_DIR, ...(categoryToSlugPath(meta.cat).map(c => c.name)))
    const filepath = path.resolve(dirpath, meta.filename)
  
    const data = loadMarkdownFileFrontMatter(filepath)

    return {
      fm: data,
      category: meta.cat,
      slug: title_slug
    }
  }

  public getCategories(category_slugs: string[]): Readonly<Category[]> {
    const cats = this.cache.getCategories()
    if(category_slugs.length == 0) {
      return cats
    }
    const cat = _slugListToCategory(cats, category_slugs)
    if(!cat) {
      return []
    }
    return cat.children
  }

  public getCategorySlugPlusPageCombinations(posts_per_page: number) {
    //generate all possible combinations of slugs as a flat list of lists
    
    interface CatPath {
      slug_list: string[],
      total_posts: number
    }
  
    function generatePathsFromCategories(cats: Readonly<Category[]>): CatPath[] {
      const catList: CatPath[] = []
      for(const c of cats) {
        //add current category's slug path + total posts for current category
        catList.push({
          slug_list: categoryToSlugPath(c).map(w => w.slug),
          total_posts: c.total_posts
        })
  
        //add current category's children's slug paths
        const lists = generatePathsFromCategories(c.children)
  
        //note that empty lists will not add any new elements to the urlList
        catList.push(...lists)
      }
      return catList;
    }
    
    const flatCategorySlugLists: CatPath[] = generatePathsFromCategories(this.cache.getCategories());
  
    //now that we have a flat list of all possible category URLs + the number of posts within each URL, we simply 
    //append the approprate number of pages to each flat list.
  
  
    //includes URLs for all categories as an array of path segments.
    //Also includes paginated path segments for each category URL with more than 1 page
    const finalList: string[][] = []
  
    for(const catPath of flatCategorySlugLists) {
      finalList.push(catPath.slug_list)
  
      //check number of pages. If there's more than one, we need to create URLs for Page 2, Page 3, and so on
      const numPages = Math.trunc(catPath.total_posts / posts_per_page) + 1;
      
      for(let page = 2; page < numPages; page++) {
        finalList.push([...catPath.slug_list, String(page)])
      }
    }
  
    return finalList
  }

  public getAllTitleSlugs(): string[] {
    return Object.keys(this.cache.getTitleSlugsToMetadataMap())
  }


  public getPostListPaginated(category_slugs: string[], page: number, posts_per_page: number, include_drafts: boolean = false): PostMetadataPaginatedResult {
    //NextJS Dynamic Routes will give us an array of strings representing the URL path.
    //Example: The /c/[...categories] Dynamic route allows URLS like /c/a, /c/a/b, etc.
    //So /c/a gets converted into ["a"] and /c/a/b gets converted to ["a", "b"]
  
  
    const leafCategory = _slugListToCategory(this.cache.getCategories(), category_slugs)
    if(!leafCategory) {
      return {
        posts: [],
        total_pages: 0
      }
    }
  
    //maybe we can "paginate" the files we load. So we may load 100 files at once, sort them, discard the frontmatter that
    //does not fit on the page, then repeat until all files are read and the sorted list is achieved?
  
    const dirpath = categoryDirPath(leafCategory)
  
    const posts: PostMetadata[] = []
  
  
    //TODO: for now, we will only do top-level posts, but we will need to expand to allow posts within ALL SUBCATEGORIES
    for(const slug of leafCategory.post_title_slugs) {
      const fm = loadMarkdownFileFrontMatter(path.resolve(dirpath, slug.name))
      posts.push({
        category: leafCategory,
        fm: fm,
        slug: slug.slug
      })
    }
  
    //sort from newest to oldest
    posts.sort((a, b) => {
      return b.fm.date.getTime() - a.fm.date.getTime()
    })
  
    const start = posts_per_page * (page - 1); 
    const end = start + posts_per_page;
  
    return {
      posts: posts.slice(start, end),
      total_pages: leafCategory.total_posts
    }
  }

  public getMostRecentPostsList(num_posts: number): PostMetadata[] {
    const titleSlugs = this.getAllTitleSlugs()
    const posts: PostMetadata[] = []
    for(const t of titleSlugs) {
      const meta = this.cache.getTitleSlugsToMetadataMap()[t]
      if(!meta) {
        continue;
      }
      const fm = loadFrontMatterFromMeta(meta)
      posts.push({
        fm: fm,
        slug: t,
        category: meta.cat
      })
    }

    //sort from newest to oldest
    posts.sort((a, b) => {
      return b.fm.date.getTime() - a.fm.date.getTime()
    })



    return posts.slice(0, num_posts)
  }



  public async loadPost(title_slug: string): Promise<Post | null> {
    const meta = this.cache.getTitleSlugsToMetadataMap()[title_slug]
    
    if(!meta) {
      return null;
    }
  
    const dirpath = path.resolve(POSTS_DIR, ...(categoryToSlugPath(meta.cat).map(c => c.name)))
    const filepath = path.resolve(dirpath, meta.filename)
  
    const data = await loadMarkdownFileFull(filepath)
  
    return {
      jsx: data.jsx,
      meta: {
        fm: data.meta,
        category: meta.cat,
        slug: title_slug
      },
    }
  
  }

  public async generateRSSFeeds(cat: Category | null) {
    /*
      If receiving a null category, generate the RSS feed that tracks EVERY POST.
      Otherwise, only generate the RSS feed for posts within this specific category
    */

    //TODO: Generate only for the category passed into this function.


    /*
      This function is run only ONCE.
      It generates the RSS feed files for RSS2, JSON Feed, and Atom Feed based on the posts made
      and writes them into the ./public/feed directory
    */
  
    const feed = new Feed({
      title: "Ryan O'Connor's Personal Blog",
      description: "A blog about programming and woodworking.",
      link: process.env.BASE_URL!,
      id: process.env.BASE_URL!,
      language: "en",
      copyright: "All Rights Reserved 2026, Ryan O'Connor",
      favicon: `${process.env.BASE_URL!}/favicon.ico`,
      author: {
        name: "Ryan O'Connor",
        email: "oconnor.ryan.m@proton.me",
        link: process.env.BASE_URL!
      },
      feedLinks: {
        json: `${process.env.BASE_URL!}/feed/rss.json`,
        rss2: `${process.env.BASE_URL!}/feed/rss.xml`,
        atom: `${process.env.BASE_URL!}/feed/atom.xml`
      }
    });



    //get metadata from all posts, filter out null results (though null should never be returned unless I delete posts during a build)
    
    const allPosts = (() => {
      //NOTE: I'm doing this instead of the following:
      //   const allPosts: PostMetadata[] = this.getAllTitleSlugs().map(t => this.getPostMetadata(t)).filter(p => !!p)
      //Because Typescript cannot figure out that my filter removes all NULL elements already.
      //So I'll do it manually inside a immediately invoked function (to allow const) to get the compiler to shut up.
      const a = this.getAllTitleSlugs().map(t => this.getPostMetadata(t))
      const res: PostMetadata[] = []
      for(const e of a) {
        if(e) {
          res.push(e)
        }
      }
      return res
    })()

    
    //sort from newest to oldest
    allPosts.sort((a, b) => {
      return b.fm.date.getTime() - a.fm.date.getTime()
    })

    for(const postData of allPosts) {
      feed.addItem({
        title: postData.fm.title,
        id: `${postData.slug}`, //every slug must be unique, so use it as a ID
        link: `${process.env.BASE_URL!}/blog/post/${postData.slug}`,
      //   content: postData.content, MDX cannot be parsed to HTML statically, so content from it cannot be nicely formatted in RSS feed
        category: [{
          name: postData.category.name
        }],
        //image URL is not correctly generated, so I'm ignoring it.
        image: postData.fm.thumbnailSrc ? `${process.env.BASE_URL!}${postData.fm.thumbnailSrc}` : undefined,
        description: postData.fm.description,
        date: postData.fm.date
      });
    }
  
    //Must create the feed folder manually, otherwise trying to write
    //the RSS files to a folder that does not exist will throw an
    //error in production
    fs.mkdirSync(path.resolve("./public/feed"), {recursive: true});
  
    fs.writeFileSync(path.resolve("./public/feed/rss.json"), feed.json1());
    fs.writeFileSync(path.resolve("./public/feed/rss.xml"), feed.rss2());
    fs.writeFileSync(path.resolve("./public/feed/atom.xml"), feed.atom1());
  }


}




//singleton pattern.
//Because Javascript modules only load once, importing this across multiple files will reuse the same cache instance
export default new BlogPostFetcher(new BlogPostCache())