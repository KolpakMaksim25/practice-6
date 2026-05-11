const http = require('http');
const fs = require('fs');

const FILE = 'data.json';

const server = http.createServer((req, res) => {
    if (!req.url.startsWith('/data/') || req.method !== 'DELETE') {
        res.statusCode = 404;
        return res.end('Not Found');
    }

    const id = parseInt(req.url.split('/')[2]);

    // 1. перевірка чи файл існує
    if (!fs.existsSync(FILE)) {
        res.statusCode = 500;
        return res.end('File not found');
    }

    // 2. читаємо файл
    fs.readFile(FILE, 'utf8', (err, data) => {
        if (err) {
            res.statusCode = 500;
            return res.end('Server error');
        }

        let json;

        // 3. перевірка JSON
        try {
            json = JSON.parse(data);
        } catch (e) {
            res.statusCode = 400;
            return res.end('Malformed JSON');
        }

        // 4. шукаємо елемент
        const index = json.findIndex(item => item.id === id);

        if (index === -1) {
            res.statusCode = 404;
            return res.end('Not Found');
        }

        // 5. видаляємо
        json.splice(index, 1);

        // 6. запис назад у файл
        fs.writeFile(FILE, JSON.stringify(json, null, 2), (err) => {
            if (err) {
                res.statusCode = 500;
                return res.end('Write error');
            }

            res.statusCode = 200;
            res.end('Deleted');
        });
    });
});

// запуск сервера
const PORT = process.argv[2] || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});