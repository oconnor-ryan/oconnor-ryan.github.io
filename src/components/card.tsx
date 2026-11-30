import { PropsWithChildren } from "react";
import styles from "./card.module.scss";

export default function Card({ title, href, subtitle, children }: PropsWithChildren<{title: string, href?: string, subtitle?: string}>) {
  const cardBody = (
    <>
      <div className={styles.title}>
        <h4>{title}</h4>
        {subtitle ? <h5>{subtitle}</h5> : <></>}

      </div>
      <div className={styles.desc}>
        {children}
      </div>

    </>
  );

  if(href) {
    return (
      <a href={href} className={styles.card}>
        {cardBody}
      </a>
    )
  }
  return (
    <div className={styles.card}>
     {cardBody}
    </div>
  );
}