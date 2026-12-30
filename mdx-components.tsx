import type { MDXComponents } from 'mdx/types'
import ArcadeGameWindow from '@/components/arcade/game-window'
import Frame from '@/components/frame'

const components: MDXComponents = {
  ArcadeGameWindow,
  Frame,
}

export function useMDXComponents(): MDXComponents {
  return components
}