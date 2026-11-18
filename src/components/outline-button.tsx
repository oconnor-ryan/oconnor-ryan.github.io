import styles from './outline-button.module.scss';
import { CSSProperties } from "react";


export default function OutlineButton({str, active, href, interactable, css, onClick, newTab = false} : {
  str: string, 
  active?: boolean, 
  href?: string, //if an href is specified, the button becomes an anchor and links to that href
  interactable?: boolean //interactable determines if button will highlight itself when hovered over
  css?: CSSProperties | undefined, //some css properties for the root element of this component
  newTab?: boolean
  onClick?: () => void
}) {
  if(interactable === undefined) {
    interactable = true;
  }

  if(href) {
    return <a onClick={onClick} style={css} href={href} target={ newTab ? "_blank" : ""} className={`${styles.button} ${interactable ? styles.interact : ""} ${active ? styles.active : ""}`}>
      {str}
    </a>
  } else {
    return <div onClick={onClick} style={css} className={`${styles.button} ${interactable ? styles.interact : ""}`}>
      {str}
    </div>
  }
}