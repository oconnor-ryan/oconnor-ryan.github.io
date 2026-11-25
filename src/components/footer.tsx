"use client"

import BackToTopButton from "./back-to-top-button";
import styles from "./footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <BackToTopButton/>

      <div className={styles.contentWrapper}>
        <div id="contact-info" className={styles.contactInfo}>
          <h2>Contact Info</h2>
          <ul className={styles["social-container-footer"]}>
            {/* target="_blank" tells browser to open link in new tab. */}
            <li>
              <a href="mailto:oconnor.ryan.m@proton.me">
                <div className={`${styles.icons} ${styles.iconEmail}`}></div>
                <div className={styles.iconDesc}>Email</div>
              </a>
            </li>
            <li>
              <a href="https://github.com/oconnor-ryan" target="_blank">
                <div className={`${styles.icons} ${styles.iconGithub}`}></div> 
                <div className={styles.iconDesc}>Github</div>
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/ryan-o-connor-5615b326a/" target="_blank">
                <div className={`${styles.icons} ${styles.iconLinkedin}`}></div>
                <div className={styles.iconDesc}>LinkedIn</div>
              </a>
            </li>
          </ul>
        </div>

        <hr/>

        <div className={styles.sitemap}>
          <h2>Site Map</h2>
          <ul className={styles.links}>
            <li><a href="/" className={styles.title}>About</a></li>
            <li><a href="/blog" className={styles.title}>Blog</a></li>

            
            <li><a href="/feed/rss.xml" className={styles.title}>RSS Feed</a></li>
            <li><a href="/feed/rss.json" className={styles.title}>RSS JSON Feed</a></li>
            <li><a href="/feed/atom.xml" className={styles.title}>Atom Feed</a></li>
          </ul>
        </div>

        <hr/>

        <div className={styles.nextjs}>
          <p>This website was made using:</p>
          <a href="https://nextjs.org"><div className={styles.nextjsLogo}></div></a>
        </div>

        <hr/>
      </div>

      <div className={styles.copyright}>&copy; Ryan O'Connor 2026</div>
    
    </footer>
  )
}