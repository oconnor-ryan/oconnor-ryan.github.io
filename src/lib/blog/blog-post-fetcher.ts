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

interface CategoryMetadata {
  name: string,
  slug: string,
  description: string
}


function findCategories(): Category[] {
  //rather than placing categories in the front-matter, we will instead take advantage of the folder hierarchy under /src/posts to
  //construct categories.



  function _getCategoryMetadata(filePathBase: string): CategoryMetadata | null {
    const filepath = path.resolve(filePathBase, "index.json")
    if(!fs.existsSync(filepath)) {
      return null
    }
    try {
      const content = fs.readFileSync(filepath, {encoding: 'utf-8'})
      const parsed = JSON.parse(content)

      return {
        name: parsed.name,
        slug: parsed.slug,
        description: parsed.description
      }
    } catch(e) {
      //we don't really care what the exception is, if the file cannot be parsed, then return null
      return null
    }
  }

  //TODO: Refactor this so that it does not take 2 separate steps to fully define a Category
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

    //get child categories
    const dirs = dirEntries.filter((f) => f.isDirectory()).map(f => f.name)

    

    //the file name (without the extension) is used as the slug within the URL.
    const posts_file_names = dirEntries.filter((f) => f.isFile() && f.name.toLowerCase().endsWith(".mdx")).map(f => f.name)
    const post_slugs: SlugWrapper[] = posts_file_names.map(f => slugifyMDXFilename(f))

    //now that we know this parent's total number of posts and their titles, update 
    //the parent now with those values
    if(parent) {
      parent.total_posts = post_slugs.length
      parent.post_title_slugs = post_slugs

      //get metadata file for current category. If it exists, overwrite the initial values set for the category
      const metadata = _getCategoryMetadata(filePath)
      if(metadata) {
        parent.name = metadata.name
        parent.description = metadata.description
        parent.slug = metadata.slug
      }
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
        description: "",
        dirpath: path.resolve(filePath, d),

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






function loadFrontMatterFromMeta(m: PostMetaSmall) {
  const dirpath = m.cat.dirpath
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

  private _flattenCategoryHierarchy(cat: Category): Category[] {
    //flattens tree of categories into single list
    const rtn: Category[] = [cat]

    for(const c of cat.children) {
      rtn.push(...this._flattenCategoryHierarchy(c))
    } 

    return rtn
  }

  private _loadPostsFromCatgoriesPlusChildren(cat: Category): PostMetadata[] {
    const dirpath = cat.dirpath
    const posts: PostMetadata[] = []

    //get current posts
    for(const slug of cat.post_title_slugs) {
      const fm = loadMarkdownFileFrontMatter(path.resolve(dirpath, slug.name))
      posts.push({
        category: cat,
        fm: fm,
        slug: slug.slug
      })
    }
    //get children's posts
    for(const c of cat.children) {
      posts.push(...this._loadPostsFromCatgoriesPlusChildren(c))
    }

    return posts
  }

  public categoryToSlugList(cat: Category) {
    return categoryToSlugPath(cat).map(w => w.slug)
  }

  public categoryToSlugWrapperList(cat: Category): SlugWrapper[] {
    return categoryToSlugPath(cat).map(w => {return {slug: w.slug, name: w.name}})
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
  
    //TODO: Currently, we load all related metadata from posts into memory. If we get to a point where there are too many posts
    //for this to be viable, we can use a separate method of retrieving and sorting posts and their metadata.
  
  
    const posts: PostMetadata[] = this._loadPostsFromCatgoriesPlusChildren(leafCategory)
  
    //sort from newest to oldest
    posts.sort((a, b) => {
      return b.fm.updated.getTime() - a.fm.updated.getTime()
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
      return b.fm.updated.getTime() - a.fm.updated.getTime()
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


  private async _generateRSSFeedsFromPosts(posts: PostMetadata[], title: string, desc: string, feedDirPath: string) {
    const BASE_URL = process.env.BASE_URL!

    const feed = new Feed({
      title: title,
      description: desc, 
      link: `${BASE_URL}${feedDirPath}`,
      id: `${BASE_URL}${feedDirPath}`,
      language: "en",
      copyright: "All Rights Reserved 2026, Ryan O'Connor",
      favicon: `${BASE_URL}/favicon.ico`,
      author: {
        name: "Ryan O'Connor",
        email: "oconnor.ryan.m@proton.me",
        link: BASE_URL
      },
      feedLinks: {
        json: `${BASE_URL}/feed${feedDirPath}rss.json`,
        rss2: `${BASE_URL}${feedDirPath}rss.xml`,
        atom: `${BASE_URL}${feedDirPath}atom.xml`
      }
    });

    //sort from newest to oldest
    posts.sort((a, b) => {
      return b.fm.updated.getTime() - a.fm.updated.getTime()
    })

    for(const postData of posts) {
      feed.addItem({
        title: postData.fm.title,
        id: `${postData.slug}`, //every slug must be unique, so use it as a ID
        link: `${BASE_URL}/blog/post/${postData.slug}`,
      //   content: postData.content, MDX cannot be parsed to HTML statically, so content from it cannot be nicely formatted in RSS feed

        //TODO: Add not just the current category name, but also all parent category names as well.
        category: [{
          name: postData.category.name
        }],
        image: postData.fm.thumbnailSrc ? `${BASE_URL}${postData.fm.thumbnailSrc}` : undefined,
        description: postData.fm.description,
        published: postData.fm.published,
        date: postData.fm.updated,
        
      });
    }
  
    //Must create the feed folder manually, otherwise trying to write
    //the RSS files to a folder that does not exist will throw an
    //error in production
    fs.mkdirSync(path.resolve(`./public/feed${feedDirPath}`), {recursive: true});
  
    fs.writeFileSync(path.resolve(`./public/feed${feedDirPath}rss.json`), feed.json1());
    fs.writeFileSync(path.resolve(`./public/feed${feedDirPath}rss.xml`), feed.rss2());
    fs.writeFileSync(path.resolve(`./public/feed${feedDirPath}atom.xml`), feed.atom1());

  }


  private async _generateRSSFeedsForCategory(cat: Category) {


    

    //Use /feed/{categories}/{rss-atom feed}/ format
    const feedDirpath = `/${this.categoryToSlugList(cat).join("/")}/`
    
    const feedName = categoryToSlugPath(cat).map(s => s.name).join(" - ")

    //get metadata from all posts, filter out null results (though null should never be returned unless I delete posts during a build)
    const allPosts = this._loadPostsFromCatgoriesPlusChildren(cat)

    await this._generateRSSFeedsFromPosts(allPosts, feedName, cat.description, feedDirpath)
  }

  private async _generateRSSFeedsForRoot() { 
    //if root Category (aka all posts), use /feed/{rss-atom feed}. Otherwise, use /feed/{categories}/{rss-atom feed}
    const feedDirpath = `/`
    
    const feedName = "Ryan O'Connor's Personal Blog"

    //get metadata from all posts and filter out null (null should never be returned unless I delete posts during a build, since
    //title slugs are loaded directly from file system)
    const allPosts = this.getAllTitleSlugs().map(s => this.getPostMetadata(s)!).filter(p => !!p)

    await this._generateRSSFeedsFromPosts(allPosts, feedName, "Ryan's blog for woodworking, programming, video games, and more!", feedDirpath)
  }


  public async generateRSSFeedsForAll() {
    /*
      This function is run only ONCE.
      It generates the RSS feed files for RSS2, JSON Feed, and Atom Feed based on the posts made
      and writes them into the ./public/feed directory
    */
    const cats = this.cache.getCategories().map(c => this._flattenCategoryHierarchy(c)).flat()

    for(const c of cats) {
      await this._generateRSSFeedsForCategory(c)
    }
    await this._generateRSSFeedsForRoot()

  }

}




//singleton pattern.
//Because Javascript modules only load once, importing this across multiple files will reuse the same cache instance
export default new BlogPostFetcher(new BlogPostCache())