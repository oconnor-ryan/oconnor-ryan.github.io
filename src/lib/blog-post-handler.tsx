import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { Feed } from 'feed';


/* Interfaces */

//A wrapper for a tag that contains the tag itself and
//a URL-friendly version of the tag that can be appended to
//URLs without issues
export interface TagWrapper {
  tag: string,
  urlTag: string //used so that tags in url are correctly formatted, even if tags have spaces
}




export interface PostData {
  slug: string,
  fileExtension: string,
  frontMatter: {
    [key: string]: any
  },
  content: string
}

export interface Post {
  slug: string,
  data: {
    [key: string]: any
  },
  html: string
}



/* Variables */

export const ALL_TAG = 'All'; //This tag refers to every blog post
export const MISC_TAG = 'Miscellaneous'; //this tag is used only on blog posts that have an empty list of tags in their frontmatter


const POST_DIR = "./src/posts";

/* Variables */
const allPostData = getPostDataSortedByDate();

const allTags: TagWrapper[] = ( () => {
  let tags = getTagsFromFrontMatter();
  return tags.map((tag) => ({
    tag: tag, 
    
    //use a valid URL for urlTag so that it can be appended to
    //route URLs. All spaces are also replaced with hyphens because
    //when this site is exported, some web servers have issues 
    //reading directories with spaces in their names
    urlTag: encodeURI(tag.replaceAll(" ", "-")) 
  }));
})();




/* Functions */



function getFiles() {
  return fs.readdirSync(path.resolve(POST_DIR));
}

function getPostData(fileName: string) : PostData {
  let filePath = path.resolve(POST_DIR, `./${fileName}`);

  const fileContent = fs.readFileSync(filePath);
  const matterResult = matter(fileContent);

  let parsedPath = path.parse(filePath);

  //Add misc tag to frontmatter that has an empty list of tags
  if(matterResult.data.tags.length == 0) {
    matterResult.data.tags.push(MISC_TAG);
  }

  return {
    slug: parsedPath.name, 
    fileExtension: parsedPath.ext, 
    frontMatter: matterResult.data, 
    content: matterResult.content
  };
}


/*
  Retrieves an array of PostData objects sorted from newest to oldest.
*/
export function getPostDataSortedByDate() {
  let allData: PostData[] = [];

  const files = getFiles();

  const canAddPost = (post: PostData) => {
    //if running in development environment, retrieve all posts, including drafts.
    //if running in production environment, only retrieve the posts that are not drafts unless USE_DRAFTS is not set to 1
    return process.env.NODE_ENV == 'development' || process.env.USE_DRAFTS == '1' || !post.frontMatter.draft;
  };

  for(let file of files) {
    let data = getPostData(file);
    if(!canAddPost(data)) {
      continue;
    }
    
    if(allData.length == 0) {
      allData.push(data);
      continue;
    }

    //checks if the post of the current file is older than all posts
    //currently in the allData array. 
    let isOldest = true;

    //this for loop checks where to insert the post data from the current
    //file in the list of posts.
    for(let i = 0; i < allData.length; i++) {

      //if the data being inserted is newer than the post at the current
      //index...
      if(allData[i].frontMatter.date < data.frontMatter.date){
        //push the older data in the list foward once and put 
        //the current data object in the gap left behind
        allData.splice(i, 0, data);

        // set isOldest to false to avoid executing code after this loop
        isOldest = false;

        //make sure to BREAK because this will result in infinite
        //loop where the same element keeps being inserted for every iteration,
        //making the list "infinitely" long. This causes a 
        // NodeJS 'socket hang up' error.
        break;
      }

      //if the data at the current index is newer than the data
      //being inserted, iterate.
    }

    //if the for loop completes without inserting the post into the 
    //allData array, that means that the post is the older than all 
    //posts in the allData array. 
    //Thus, the post gets appended to the end of the allData array.
    if(isOldest) {
      allData.push(data);
    }
  }

  return allData;
}











function getTagsFromFrontMatter() : string[] {
  let tags = new Set<string>(); //use a set because each tag must be unique.
  for(let postData of allPostData) {
    for(let tag of postData.frontMatter.tags) {
      tags.add(tag as string);
    }
  }
  tags.add(ALL_TAG);
  tags.add(MISC_TAG);
  return Array.from(tags) as string[];
}



export function getSlugsToAllPosts() {
  return allPostData.map(data => data.slug);
}

export function getAllTags() {
  return allTags;
}

//Find the tag corresponding to the urlTag parameter
export function urlTagToTag(urlTag: string) {
  let tagWrapper = allTags.find( tagWrapper => tagWrapper.urlTag === urlTag);
  return tagWrapper ? tagWrapper.tag : undefined;
}

export function tagToTagWrapper(tag: string) {
  return allTags.find(tagWrapper => tagWrapper.tag === tag);
}

export function urlTagToTagWrapper(urlTag: string) {
  return allTags.find(tagWrapper => tagWrapper.urlTag === urlTag);
}

//retrieve the list of postData that has the tag specified.
//if no tag was specified, the data from all posts is retrieved.
export function getPostDataWithTag(tag: string = ALL_TAG) {
  if(tag == ALL_TAG) {
    return allPostData;
  }
  return allPostData.filter((data, i) => {
    return data.frontMatter.tags.includes(tag);
  });
}

export function getPostDataFromSlug(slug: string) : PostData | undefined {
  return allPostData.find((data) => slug === data.slug);
}

export function getAllPostData() {
  return allPostData;
}

export function getTagsFromSlug(slug: string) {
  return allTags.filter(tagWrapper => getPostDataFromSlug(slug)!.frontMatter.tags.includes(tagWrapper.tag));
}

export function sharesTag(post1: PostData, post2: PostData) {
  if(post1.frontMatter.tags.length == 0 && post2.frontMatter.tags.length == 0) {
    return true;
  }
  
  return post1.frontMatter.tags.some((tag1: string) => post2.frontMatter.tags.find((tag2: string) => tag1 === tag2));
}

export function searchForNextRelatedPosts(post: PostData, numPosts: number) {
  //get related posts that share 1 or more tags
  let nextPosts = allPostData.filter((data, i) => {
    if(post.frontMatter.date > data.frontMatter.date && sharesTag(post, data)) {
      return data;
    }
  });

  //if there are 3 or more matching posts, return the first 3 posts
  if(nextPosts.length >= numPosts) {
    return nextPosts.slice(0, 3);
  }

  //get posts not currently in the nextPosts array and put the 
  //first few into the nextPosts array such that the length of nextPosts
  //equals numPosts.
  let morePosts = allPostData
    .sort(() => 0.5 - Math.random()) //shuffle list of posts in random order
    .filter((data, i) => !nextPosts.includes(data) && post !== data)
    .slice(0, numPosts - nextPosts.length);
    
  nextPosts.push(...morePosts);


  return nextPosts;
}


export async function generateRSSFeedFiles() {
  /*
    This function is run only ONCE.
    It generates the RSS feed files for RSS2, JSON Feed, and Atom Feed based on the posts made
    and writes them into the ./public/feed directory
  */

  let feed = new Feed({
    title: "Ryan O'Connor's Personal Blog",
    description: "A blog about programming and woodworking.",
    link: process.env.BASE_URL!,
    id: process.env.BASE_URL!,
    language: "en",
    copyright: "All Rights Reserved 2023, Ryan O'Connor",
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

  for(let postData of getPostDataSortedByDate()) {
    feed.addItem({
      title: postData.frontMatter.title!,
      id: `${process.env.BASE_URL!}/blog/post/${postData.slug}`,
      link: `${process.env.BASE_URL!}/blog/post/${postData.slug}`,
   //   content: postData.content, MDX cannot be parsed to HTML statically, so content from it cannot be nicely formatted in RSS feed
      category: postData.frontMatter.tags,
      //image URL is not correctly generated, so I'm ignoring it.
      //image: postData.frontMatter.thumbnailSrc !== undefined ? `${process.env.BASE_URL!}${postData.frontMatter.thumbnailSrc}` : undefined,
      description: postData.frontMatter.description!,
      date: postData.frontMatter.date!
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

