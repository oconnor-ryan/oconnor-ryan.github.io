import gameFetcher from "@/lib/arcade/arcade-game-fetcher"



import ArcadeGameList from "../page";
import { GAMES_PER_PAGE } from "@/lib/arcade/types";



export function generateStaticParams({params}: {params: {tag: string}}) {
  const numPages = gameFetcher.getNumPagesForTag(params.tag, GAMES_PER_PAGE)
  console.log(numPages)
  const pageSlugs: string[] = []

  for(let page = 2; page < numPages; page++) {
    pageSlugs.push(String(page))
  }
  return pageSlugs
}


export default function ArcadeGameListPage({params}: {params: {tag: string, page: string}}) {
  return ArcadeGameList({params})
}