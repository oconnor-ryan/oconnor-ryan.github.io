import styles from './page-navigator.module.scss';

export default function PageNavigator({pageNum, numPages, baseUrl}: {pageNum: number, numPages: number, baseUrl: string}) {
  const prevPageNum = pageNum - 1;
  const nextPageNum = pageNum + 1;


  /*
    The reason why we pass the baseUrl rather than relying on only relative URLs (i.e. those using ./ or ../)
    is due to a issue that only appears during NextJS "export" builds.

    The NextJS dev server will always redirect URLs to use trailing slashes when "trailingSlash" is set to true in next.config.js. 
    So /blog will become /blog/ and /blog/general will become /blog/general/ . 

    The problem with this is that if you simply use a relative url like ./2 to go to the next page, the resolved URL will be different
    depending on if the trailing slash is present:

    - If the PageNavigator is created within "/blog/general", the "./2" URL resolves to "/blog/2".
    - If the PageNavigator is created within "/blog/general/", the "./2" URL resolves to "/blog/general/2".

    The expected behavior is for the URL to resolve to {baseUrl}/2, where {baseUrl} is the URL where the PageNavigator is created, 
    so if the navigator is called within /app/blog/general in the NextJS project, the resolved URL should be /blog/general/2, 
    not /blog/2.

    This also applies to going back a page:
    - If the PageNavigator is created within "/blog/general/2", the "../" URL resolves to "/blog/".
    - If the PageNavigator is created within "/blog/general/2/", the "../" URL resolves to "/blog/general".

    However, the "export" build in NextJS seems to compile 
    components as if there's no trailing slash in the URL

    The NextJS dev server will generate the correct URL (/blog/general/2) since it always appends trailing slashes before applying
    the relative path, while the NextJS "export" build will produce the wrong URL (/blog/2) since it does not seem to consider the
    trailing slash when compiling server components.

    
    To avoid this issue and reduce ambiguity, I've decided to just manually require a "baseUrl" for the PageNavigator to
    use to build a root-relative URL rather than a URL relative to the current file.


  */
 
  //const prevPageUrl = prevPageNum == 1 ? `../` : `../${prevPageNum}`
  //const nextPageUrl = pageNum == 1 ? `./${nextPageNum}` : `../${nextPageNum}`
  const prevPageUrl = prevPageNum == 1 ? `${baseUrl}` : `${baseUrl}/${prevPageNum}`
  const nextPageUrl = `${baseUrl}/${nextPageNum}`

  

  return (
    <div className={styles.pageNavContainer}>
        {/* 
        If user is on first page, replace the previous page 
        button with an empty div so that flexbox correctly
        spaces out elements correctly.
        */}
        {prevPageNum > 0 ? <a className={styles.arrow} href={prevPageUrl}><button>&lt;</button></a> : <div className={styles.emptySpace}></div>}

        <p className={styles.pageNumber}>Page {pageNum}</p>

        {/* 
        If user is on last page, replace the next page 
        button with an empty div so that flexbox correctly
        spaces out elements correctly.
        */}
        {nextPageNum <= numPages ? <a className={styles.arrow} href={nextPageUrl}><button>&gt;</button></a> : <div className={styles.emptySpace}></div>}


      </div>
  );
}