const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2];

const server = http.createServer(async (req, res) => {

  if (req.method === 'GET' && req.url === '/data') {

    try {
      const data = await fs.readFile('data.json', 'utf8');
      const json = JSON.parse(data);

      res.writeHead(200, {
        'Content-Type': 'application/json'
      });

      res.end(JSON.stringify(json));

    } catch (err) {

      res.writeHead(400, {
        'Content-Type': 'application/json'
      });

      res.end(JSON.stringify({
        error: 'Invalid JSON or file error'
      }));
    }

  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port);