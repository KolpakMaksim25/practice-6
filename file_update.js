const http = require("http");
const fs = require("fs");

const PORT = process.argv[2] || 3000;
const FILE = "data.json";

const server = http.createServer((req, res) => {
  if (req.method === "PUT" && req.url.startsWith("/data/")) {
    const id = Number(req.url.split("/")[2]);

    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      let parsedBody;

      // 1. Перевірка JSON (400)
      try {
        parsedBody = JSON.parse(body);
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Invalid JSON" }));
      }

      // 2. Читання файлу (500 якщо немає)
      fs.readFile(FILE, "utf8", (err, data) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "File not found" }));
        }

        let items;

        try {
          items = JSON.parse(data);
        } catch (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "Invalid file data" }));
        }

        // 3. Пошук об'єкта
        const index = items.findIndex(item => item.id === id);

        if (index === -1) {
          res.writeHead(404, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "Not found" }));
        }

        // 4. Оновлення об'єкта
        items[index] = {
          ...items[index],
          ...parsedBody,
          id: items[index].id
        };

        // 5. Запис назад у файл
        fs.writeFile(FILE, JSON.stringify(items, null, 2), err => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(JSON.stringify({ message: "Write error" }));
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(items[index]));
        });
      });
    });
  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});