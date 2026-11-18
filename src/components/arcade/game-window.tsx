"use client"

import OutlineButton from "@/components/outline-button"
import style from "./game-window.module.scss"

export default function ArcadeGameWindow({gameUrl, width, height}: {gameUrl: string, width: number, height: number}) {
  /*
  Since we use JSX and Godot only supports exporting to HTML, use a iframe that can be fullscreened 
  so that we can use the generated HTML + assets without embedding into JSX using dangerouslySetInnerHTML 
  or rewriting the exported HTML into JSX.
  */
  return <div className={style.gameWindow}>
    <iframe
      id="game_window"
      title="I am the Airforce"
      width={width}
      height={height}
      src={gameUrl}
      allow="fullscreen *"   //modern way
      allowFullScreen={true} //legacy way
      loading="lazy"
    ></iframe>
    

    <OutlineButton 
      str="Fullscreen" 
      interactable={true} 
      onClick={() => {
        const d = document.getElementById("game_window")!
        d.requestFullscreen()
      }}
    />

    <noscript>
      <b>You need to enable Javascript to play this game!</b>
    </noscript>
      

  </div>
}