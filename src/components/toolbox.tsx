"use client"


import styles from "./toolbox.module.scss";
import { TransitionEventHandler, useEffect, useRef, useState } from "react";




export default function Toolbox() {

  const [upsideDown, setUpsideDown] = useState<boolean>(true)
  
  //allows the animation of moving upside down to rightside up and vise-versa to play out fully, 
  //regardless of if the toolbox moves in or out of the IntersectionObserver during its transition.
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false)
  

  const toolboxRef = useRef<HTMLDivElement | null>(null)
  


  const toolboxContainerClassNames = upsideDown ? `${styles.toolboxContainer} ${styles.upsideDown}` : styles.toolboxContainer




  const onTransitionEndToolboxImg: TransitionEventHandler<HTMLElement> = (ev) => {
    //if going right-side up, we wait for the toolbox image to finish its transition
    //before allowing it to transition back to the appropriate state
    if(!upsideDown) {
      setIsTransitioning(false)

    }
    

  }

  const onTransitionEndSkillContainer: TransitionEventHandler<HTMLElement> = (ev) => {

    //why does this execute twice?
    // this is why: https://stackoverflow.com/a/18689069
    // The transitionend event fires FOR EACH PROPERTY. So this CSS:
    //  transition: transform 1s, opacity 1s;
    // Will trigger 1 transitionend for propertyName === 'transform'
    // and 1 transitionend for propertyName === 'opacity'

    if(ev.propertyName === 'transform') {
      //if going upside down, we wait for the skill container to finish its transition
      //before allowing it to transition back to the appropriate state

      if(upsideDown) {
        setIsTransitioning(false)

      }
    }
    

  }



  //https://dev.to/emmanueloloke/using-intersection-observer-api-in-react-56b0
  useEffect(() => {

    //note that 
    const observerCallback: IntersectionObserverCallback = (entries, _) => {
      entries.forEach((entry) => {
        if(!toolboxRef.current) {
          return
        }

        if(toolboxRef.current === entry.target) {
          const intersecting = entry.isIntersecting
          //if no change is needed, do not trigger state change in React
          if(intersecting === upsideDown) {
            return;
          }

          //if currently transitioning between upside-down and rightside-up states,
          //do not change the state of the toolbox until the transition is done.
          if(isTransitioning) {
            return
          }
          
          setUpsideDown(intersecting)
          setIsTransitioning(true)
        }
      });
    }

    const observerOptions: IntersectionObserverInit = {
      root: null, //use browser viewport
      threshold: 0.25 //0.25 of element must be onscreen for animation to take effect
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions)

    if(toolboxRef.current) {
      observer.observe(toolboxRef.current)
    }

    //https://dev.to/producthackers/intersection-observer-using-react-49ko
    //Cleanup function
    return () => {
      //When cleaning up this effect, you MUST UNOBSERVE the current toolbox reference.
      //Otherwise, multiple observers will begin listening to the same
      //toolbox reference at once, leading to the isTransitioning boolean to not work properly and
      //causing the toolbox to pause mid-animation.
      if(toolboxRef.current) {
        observer.unobserve(toolboxRef.current)
      }
    }
    //don't forget to insert outside dependencies into the useEffect callback!
    //otherwise, the useEffect will run only once for a empty dependency array
    //or, if the dependency array is undefined, constantly be called if ANYTHING changes within the Toolbox.
  }, [upsideDown, isTransitioning, setIsTransitioning, setUpsideDown, toolboxRef])
  

  /* Added upsideDown class so that if there is no Javascript, the list of skills is still visible*/
  return (
    <div 
      id="toolboxContainer" 
      className={toolboxContainerClassNames}
      ref={toolboxRef}
    >
      <img onTransitionEnd={onTransitionEndToolboxImg} className={styles.toolbox} src="/assets/images/svg/toolbox.svg"></img>
      <ul onTransitionEnd={onTransitionEndSkillContainer} className={styles.skillContainer}>
        <li>AWS</li>
        <li>Azure</li>
        <li>Kubernetes</li>
        <li>MySQL</li>
        <li>PostgreSQL</li>
        <li>Linux</li>
        <li>Git</li>
        <li>Javascript</li>
        <li>Typescript</li>
        <li>React</li>
        <li>Python</li>
        <li>NodeJS</li>
        <li>XCode for iOS</li>
        <li>Android Studio</li>
        <li>Flutter</li>
      </ul>
    </div> 
    
  );
}
