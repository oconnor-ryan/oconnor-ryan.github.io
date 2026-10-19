export interface ArcadeGame {
  title: string,
  game_url: string,
  caption: string
  img_url: string
};

export const GAMES: ArcadeGame[] = [
  {
    title: "I am the Airforce!",
    game_url: "/blog/post/i-am-the-airforce-godot-edition",
    img_url: "/arcade/game/i-am-the-airforce/Thumbnail.jpg",
    caption: "A remake of my first ever video game from my 1st year programming in high school. Created using Godot 4.3."
  }
];
