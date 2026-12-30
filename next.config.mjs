/** @type {import('next').NextConfig} */

import path from 'path'
import createMDX from '@next/mdx'

//note that you can access the webpack config through here as well

const nextConfig = {
  //statically generate the website when building
  output: "export",

  //Each route goes into its appropriate directory in the out folder
  //instead of being generated as HTML files on the same directory.
  //allow each route to accessible via website.com/<route> instead of website.com/<route>.html.
  trailingSlash: true, 

  sassOptions: {
    //was changed to from includePaths to loadPaths in NextJS 16
    loadPaths: [path.resolve("./src/styles")],
  },

  // Configure `pageExtensions` to include MDX files
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],


}

const withMDX = createMDX({
  extension: /\.(mdx)$/,
  options: {
    remarkPlugins: [
      'remark-frontmatter',
      'remark-mdx-frontmatter'
    ],
  },
  
})

export default withMDX(nextConfig)
