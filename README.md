# My Personal Website
This repository contains the source code for my personal website. It contains the following resources:
- Blog
- Portfolio

## Frameworks and Technologies Used:
This website was written with the following frameworks and technologies:
- NextJS
- React
- SASS
- MDX
- Typescript

## Build Dependencies
The following dependencies are required to build this project:

- [NodeJS 24 or higher](https://nodejs.org/en/download)
- [NPM v11 or higher](https://nodejs.org/en/download)
  - This version of NodeJS should come with the NPM package manager

Additional dependencies are listed in the `package.json` file, but those will be handled by NPM.

## Building and Testing
Before building and testing, you must run the following commands to install all NPM packages needed:
```shell
npm install
```

To run the development server locally, run:
```shell
npm run dev
```

To build the application so that you can host it on a web server, you must run:
```shell
npm run build
```

This will generate a `./out` folder containing all of the necessary HTML, CSS, Javascript, and asset files needed to host a website. 


If you want to locally test if the files in the `./out` folder work correctly, you can use the following command AFTER running `npm run build`:
```shell
npm run serve
```

## Project Structure

Here's the list of all important directories for this project:

- `src/`
  - Where all the source code, components, HTML, CSS, and Javascript live

- `src/components`
  - Where all the reusable React components live

- `src/lib`
  - Contains both utility functions and functions that retrieve dynamic data used for the website.
  - Does not contain any React components.

- `src/app`
  - The root of the NextJS App Router. 
  - This defines the structure of the website, including what pages will exist and what URL they will be accessible under

- `src/styles`
  - Any reusable SASS files used across multiple pages and/or components.

- `public/`
  - Stores all static assets that will be deployed alongside the NextJS website. These can contain assets, such as images, RSS feeds, documents, and even full browser games and web pages independent from NextJS.

- `posts/`
  - Where all of the Posts and Categories are defined

- `scripts/`
  - Any additional scripts needed for either testing or to perform additional tasks during builds.
  - Should be platform-independent NodeJS Javascript, rather than Bash scripts or Powershell scripts.

### Blogging
All blog posts are organized under the `src/posts` directory.

#### Category
A Category represents a hierarchy of topics. Similar to folders on a computer, a Category can store both Posts and Categories. A Category created inside another Category is called a child Category, or subcategory. A Category can optionally be created under another Category, called its parent Category. Categories without parents are called top-level Categories.


##### Example
For example, in a blog about living things, you may have the following post structure:

```
Posts
|
|-- Animals (Category)
|--|
|  |-- Birds (Category)
|  |--|
|  |  |-- Ducks (Category)
|  |  |  |
|  |  |  |-- Mallard Duck (Post)
|  |  |  |-- American Teal (Post)
|  |  |  
|  |  |-- Penguins (Category)
|  |  |  |
|  |  |  |-- Chinstrap (Post)
|  |  |  |-- Emperor (Post)
|  |  |
|  |  |-- About Birds (Post)
|  |
|-- Plants (Category)
|  |
|  |

```

Here, we have 2 top-level Categories: Plants and Animals. Within the "Animals" Category, it has a single subcategory named "Birds". Under this "Birds" Category lies a post called "About Birds", along with 2 subcategories: "Ducks" and "Penguins", both of which have multiple articles relating to a specific species of the respective bird.


##### Defining a Category
In this project, Categories are defined using the folder structure within `src/posts`. To define a new Category, create a folder within the `src/posts` folder (or any other folder inside it). Any posts you create within this directory will now be considered a part of that Category, so if you search for that Category on the website, you will so those posts there.

> NOTE: All blog posts must be assigned under one Category. Thus, any posts within the `src/posts` directory will not be recognized until you place it under one of the folders inside the `src/posts` directory.

Optionally, you can include a `index.json` under that folder in order to overwrite the Category's name, slug, and description. The JSON file must be in the following format:

```json
{
  "name": "string",
  "slug": "string",
  "description": "string"
}
```

If a `index.json` file is not defined, the following default values are used:

```json
{
  "name": "<folder-name>",
  "slug": "<slugified-folder-name>",
  "description": ""
}
```

##### RSS Feeds
A unique RSS feed is created for every Category, including child Categories. Each feed will store all posts made within the Category, including any posts within its child Categories. This allows users to only subscribe to Categories that actually interest them, if they don't want to receive a notification for every single blog post.


#### Posts
Posts are individual blog posts. They must be placed within a Category's folder to be viewable. We can use either Markdown files or Markdown XML (MDX) files to write blog posts.

##### Front Matter
All Posts require front matter, which is basically metadata embedded into the beginning of the MD/MDX file. It is formatted the following way:

```yaml
---
title: Title of Post Displayed in the Browser Tab (Required)
slug: slug-used-in-url-to-identify-post  (REQUIRED)
description: >- 
  A quick description of the post. Appears within search results for blog posts as well as within the post itself at the beginning of the article. (Required)

tags: 
  - A list of tags that relate to this post. (Optional, currently not used)

published: YYYY-MM-DD (Required; date of first publish. Do not change this once the post is published)
updated: YYYY-MM-DD (Required; date of last update to blog. Change when you edit the blog post)

draft: true OR false (Optional, defaults to false. If marked as true, post will not appear when build for production)
thumbnailSrc: /root/relative/url/to/image (Required, defines the thumbnail image of the post)
thumbnailCaption: Caption describing the thumbnail image defined in `thumbnailSrc` (Optional; defaults to empty string)

---

```




## Design Choices
I've decided to make this website a static, multi-page application that users can browse with or without Javascript enabled on their browsers. I don't want to alienate users who do not like keeping Javascript enabled from accessing all the information on my website.

### Static

This is a static web application, meaning that the web server simply serves all website files without modification to all visitors. The server does not dynamically alter the contents of files nor can it add or remove files. This makes the website both easy and cheap to host. 

This is also why I set the NextJS `output` option to `export`, since we don't need to use the server-side functionalities that NextJS provides. Instead, we use NextJS to take advantage of its ability to statically generate our web pages at build time, allowing us to build web pages from MDX files and to allow pagination without the need for server-side code nor client-side Javascript.


### Multi-Page

This is also a multi-page website, meaning that there are multiple HTML files that can be served within the web server's website directory. What HTML file is served depends on the path within the URL. Had I made this website into a single-page application (SPA), I would either need to fit all the website data into one HTML file, or use Javascript to dynamically load new data as the user navigates the website. 

### Browsing Without Javascript
Because I'm using NextJS, I'm taking advantage of its ability to render React components at build time in order to avoid the need to rely on Javascript for website functionality. I also created a `no-js` CSS class in order to have components use different CSS code depending on if they have the `no-js` class defined or not. By default, any components that require browser-side Javascript to work are marked with the `no-js` class. If the browser is not using Javascript, then this class remains untouched and uses any CSS code that is under the `no-js` class. If the browser is using Javascript, then the `no-js` class is removed from all components, forcing them to use a different set of CSS to render the component so that it works correctly with the browser's Javascript code.

By doing this, it ensures that my website retains all of its important functionalities, like navigation and displaying data, even without Javascript enabled on the browser.

Obviously, the vast majority of people use browsers with Javascript enabled. In fact, a organization called WebAIM conducted
[this web survey from 2014](https://webaim.org/projects/screenreadersurvey5/#javascript) that shows that 97.6% of people use browsers
with Javascript enabled. However, due to all of the privacy issues that Javascript opens up, many privacy-conscious users either 
keep Javascript fully disabled or use tools like (Noscript)[https://noscript.net/] to limit what Javascript can run on their browser. 

I personally believe that the core content of my website should be accessible to everyone, regardless of if they use Javascript or not. That is why core features like my blog posts and "search by category" feature all work even if Javascript is disabled. A feature should only be disabled for non-Javascript users if that feature TRUELY REQUIRES Javascript. For example, the browser games that I post will obviously not be playable without Javascript, and it should be up to the user to decide whether they want to enable Javascript to play the game or not.


### MDX
For now, I'm using MDX so that I can safely embed JSX components into blog posts. Currently, I only need this functionality to embed browser games and applications within these posts. However, due to limitations in the `mdx-js/mdx` package that `next/mdx` uses, I am forced to write all Markdown files as MDX. This is because the `mdx-js/mdx` package (version 3) will always remove raw HTML when compiling regular Markdown syntax, regardless of what settings you pass to it. This reduces the portability of my blog posts, since far more blog hosting softwares and services support Markdown rather than MDX. Also, `next/mdx` still has no support for reading YAML frontmatter, and despite the docs stating that you can define metadata using the `export const metadata = ...` syntax in MDX files, I still cannot import metadata from MDX files loaded via slugs.

In the future, I may consider switching back to using only Markdown for blog posts, partially for portability and partially so that I can embed articles inside my RSS feeds. Because MDX compiles down to Javascript rather than HTML, I cannot insert full articles into my RSS feeds; I am forced to define "excerpts" of the article via frontmatter. I will likely use the `unified` ecosystem to parse my Markdown files as well as generate tables of contents, syntax highlighting, and iframes for embedded browser applications. The `mdx-js/mdx` package already uses the `remark` and `rehype` plugins from `unified`, so I could reference their usage of these plugins to design my own parsing pipeline using `unified` plugins.