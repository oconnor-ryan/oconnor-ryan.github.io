/*
  This file serves as a singleton to store the configuration of this project. These configuration
  parameters will mostly be provided via environment variables, though they may come from additional sources
  as necessary.
  
  You should use this over retrieving environment variables through `process.env` since this config singleton enforces specific
  types and values for its parameters rather than assuming everything is a nullable string like process.env does.
   
*/
export interface Config {
  env: 'production' | 'development' | 'test'
  baseURL: string
}

if(!process.env.BASE_URL) {
  throw new Error("BASE_URL is not set in environment, cannot start application!")
}

const CONFIG: Config = {
  env: process.env.NODE_ENV,
  baseURL: process.env.BASE_URL 
}

export default CONFIG