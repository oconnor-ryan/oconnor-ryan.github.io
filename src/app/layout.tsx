import TopNavbar from '@/components/top-navbar';
import Footer from '@/components/footer';

//load SASS file without importing it as a module. So the class names defined in that file can be
//used exactly as-is when specifying the class name in JSX
import '@/styles/globals.scss';

import Script from 'next/script';
import { Inter } from 'next/font/google';
import { MAIN_PAGE_WRAPPER_ID } from './constants';

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
//export const instant = false;

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'My Personal Site',
  description: `
    I am Ryan O'Connor, and this is my personal website.
    This is where I keep my portfolio, programming projects, and resume as well as my blog
    and an image gallery for all of my woodworking projects.
  `,

}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="alternate" type="application/rss+xml" title="Ryan O'Connor's RSS Feed" href="/feed/rss.xml"/>
        <link rel="alternate" type="application/atom+xml" title="Ryan O'Connor's Atom Feed" href="/feed/atom.xml"/>
        <link rel="alternate" title="Ryan O'Connor's JSON RSS Feed" type="application/feed+json" href="/feed/rss.json" />

      </head>
      {/* Added no-js class in order to load different SCSS if Javascript is on or not. */}
      <body className={`${inter.className} no-js`}>
        <TopNavbar />

        {/* Using className instead of ID because the CSS selected by an ID ALWAYS OVERWRITES the CSS selected by
        a class name. This prevented SASS modules from overwriting specific elements, like h1 and h2, within components.
        Using a class name fixes that issue so that the CSS that appears first (the SASS module) is prioritized over
        the global CSS file */}
        <div className={"main-page-wrapper"}  id={MAIN_PAGE_WRAPPER_ID}>
          {children}
        </div>
        
        <Footer />
        {/* Added JS script for ALL pages that removes the no-js class from the body*/}
        <Script id="root-script"
          src="/js/remove-no-js.js"
        />
      </body>
    </html>
  )
}
