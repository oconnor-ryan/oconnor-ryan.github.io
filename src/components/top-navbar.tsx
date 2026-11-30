"use client"

import styles from "./top-navbar.module.scss";
import { useState } from "react";

export default function TopNavbar()  {
  //If no Javascript is allowed on browser, then dropdown remains 'false' forever. Which matches our current behavior 
  //on the older version of the site, so we'll keep this as is for now.
  const [dropdown, setDropdown] = useState<boolean>(false)

  const headerClassNames = dropdown ? `${styles.header} ${styles.dropdown}` : styles.header
  const hamburgerClassNames = dropdown ? `${styles.hamburger} ${styles.x}` : styles.hamburger

  return (
    <header className={headerClassNames}>
      <div className={styles.drawerTopContainer}></div>
      <a href="/" className={styles["logo-container"]}>
        <h1 className={styles.name}>Ryan O'Connor</h1>
      </a>
        
      <div className={styles.navBackground}>
        <nav className={styles.nav}>
          <a className={styles.link} href="/#about">About</a>
          <a className={styles.link} href="/#projects">Projects</a>
          <a className={styles.link} href="/blog">Blog</a>
          <a className={styles.link} href="#contact-info">Contact</a>
          
        </nav>
      </div>
      
      <div className={hamburgerClassNames}
        onClick={() => {
          setDropdown(!dropdown) //toggle dropdown
        }}
      >
        <div></div>
        <div></div>
        <div></div>
      </div>

    </header>
  );
}