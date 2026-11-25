"use client"

import Script from "next/script";
import styles from "./modal-image.module.scss";
import { CSSProperties, MouseEvent, ReactNode, useState } from "react";

/*
  The ModalImage component will display a popup of the image specified by the imgSrc parameter
  when the user clicks inside the ModalImage or its children. 
  
  The Modal Image is NOT THE MODAL BY ITSELF,
  it is a wrapper that contains both the popup that displays the image over the entire screen and 
  a list of children that it displays when the popup is not visible.
*/
export default function ModalImage ({imgSrc, caption, className, style, children} : {
  imgSrc: string, 
  caption: string, 
  className?: string, 
  style?: CSSProperties, 
  children: ReactNode 
}) {

  //if no Javascript is enabled, then 'open' remains permanently false, which hides the modal as intended.
  const [open, setOpen] = useState<boolean>(false)

  const onClickModal = (e: MouseEvent) => {
    e.stopPropagation()
    document.body.classList.add("no-scroll"); //dont let the webpage scroll behind the modal
    setOpen(true)
  }

  const onClickClose = (e: MouseEvent) => {
    //prevents issue where when close button is clicked, the 
    //event gets propagated to any parent elements, including the frame.
    //This means that if you press the X button, the modal's 'visible' class is
    //removed, then the frame's event listener is called immediately after this,
    //inserting the 'visible' class back into the modal's classList

    e.stopPropagation()
    document.body.classList.remove("no-scroll"); //dont let the webpage scroll behind the modal 
    setOpen(false)
  }

  const modalClassNames = open ? `${styles.modal} ${styles.visible} ${className ? className : ""}` : `${styles.modal} ${className ? className : ""}`



  //allow style to be modified and allow classNames to be appended to the root div's className
  return <div onClick={onClickModal} style={style} className={modalClassNames}>
    <div className={styles.popup}>
      <span onClick={onClickClose} className={styles.close}>&times;</span>
      <img className={styles.image} src={imgSrc}></img>
      {/* If there is no caption, add some invisible padding to bottom of image */}
      {caption != "" ? <div className={styles.caption}>{caption}</div> : <div style={{padding: "2em"}}></div>}
    </div>
    
    <div className={styles.wrappedContent}>{children}</div>
  </div>
}