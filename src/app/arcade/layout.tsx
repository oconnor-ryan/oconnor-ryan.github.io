
export const metadata = {
  title: "Arcade",
  description: `
  A page for all of the browser games and applications that I have made. 
  It will also include replays, high scores, and articles about of some of the games I have
  played over the years.  
  `
};

//note that this layout will inherit from any layout in the parent's directory
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    children
  )
}