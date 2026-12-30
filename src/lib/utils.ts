

export interface SlugWrapper {
  slug: string
  name: string
}


export function slugify(s: string) {
  //replace any character that is not a letter or number to a hyphen, then convert every letter to lowercase
  return s.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
}

export function formatDateAsYYYYMMDD(date: Date) {
  //remember that ISO 8601 strings are formatted as YYYY-MM-DDTHH:MM:SSZ
  //https://stackoverflow.com/a/29774197
  return date.toISOString().split('T')[0]
}