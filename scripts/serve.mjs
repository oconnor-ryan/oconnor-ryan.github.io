import handler from 'serve-handler';
import http from 'http'
import path from 'path';

const server = http.createServer((request, response) => {
  // You pass two more arguments for config and middleware
  // More details here: https://github.com/vercel/serve-handler#options
  return handler(request, response, {
    trailingSlash: true,
    public: path.resolve("./out"),
    
  });
});

server.listen(3000, () => {
  console.log('Running at http://localhost:3000');
});