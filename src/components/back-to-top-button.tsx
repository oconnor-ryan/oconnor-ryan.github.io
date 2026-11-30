"use client"

import { MAIN_PAGE_WRAPPER_ID } from '@/app/constants';
import styles from './back-to-top-button.module.scss'

export default function BackToTopButton() {
  //if no Javascript is allowed on browser, the onClick() code will never run, and 
  //we will fallback to using the relative link + fragment trick  (<a href="./#...">) to move the
  //user back to the top of the page.
  return <a className={`${styles.backToTop}`} 
    href={`./#${MAIN_PAGE_WRAPPER_ID}`}
    onClick={(ev) => {
      //if Javascript is enabled, smooth scroll to the top of the screen.
      ev.preventDefault(); //don't forget to discard the default behavior of redirecting to the link in the <a> element
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }}
  >&#8593;</a>
}