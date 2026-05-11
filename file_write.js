const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2];

const server = http.createServer(async (req, res) => {

  if (req.method === 'POST' && req.url === '/data') {

    let body = '';

    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', async () => {

      try {
        const json = JSON.parse(body);

        await fs.writeFile('data.json', JSON.stringify(json));

        res.writeHead(200, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({ status: 'saved' }));

      } catch (err) {

        res.writeHead(400, {
          'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });

  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port);