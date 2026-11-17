

export interface SlugWrapper {
  slug: string
  name: string
}


export function slugify(s: string) {
  //replace any character that is not a letter or number to a hyphen, then convert every letter to lowercase
  return s.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()
}