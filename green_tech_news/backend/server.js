const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const db = require('./database');
const app = express();

const PORT = 3000;
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'ani_index.html'));
});
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/img', express.static(path.join(__dirname, '../img')));

const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        await ensureImgFolder();
        cb(null, path.join(__dirname, '../img'));
    },
    filename: (req, file, cb) => {
        const filename = `article_${Date.now()}_${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`;
        cb(null, filename);
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
}).single('image');

async function ensureImgFolder() {
    const imgDir = path.join(__dirname, '../img');
    try {
        await fs.mkdir(imgDir, { recursive: true });
    } catch (err) {
        console.error('Failed to create img folder:', err);
    }
}

function initializeSampleData() {
    db.run(`
        CREATE TABLE IF NOT EXISTS articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            summary TEXT NOT NULL,
            url TEXT NOT NULL,
            published_date TEXT NOT NULL,
            imageUrl TEXT
        )
    `, (err) => {
        if (err) {
            console.error('Failed to create articles table:', err);
            return;
        }
        db.get('SELECT COUNT(*) as count FROM articles', (err, row) => {
            if (err) {
                console.error('Failed to check table data:', err);
                return;
            }
            if (row.count === 0) {
                db.run(
                    'INSERT INTO articles (title, summary, url, published_date, imageUrl) VALUES (?, ?, ?, ?, ?)',
                    ['Sample News', 'This is a summary', 'https://example.com', '2023-10-01', ''],
                    (err) => {
                        if (err) {
                            console.error('Failed to insert sample data:', err);
                        } else {
                            console.log('Sample data inserted');
                        }
                    }
                );
            }
        });
    });
}

app.get('/articles', async (req, res) => {
    try {
        await ensureImgFolder();
        db.all('SELECT * FROM articles ORDER BY published_date DESC', [], (err, rows) => {
            if (err) {
                console.error('Failed to get articles:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    } catch (err) {
        console.error('Server error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/articles', (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            console.error('File upload failed:', err);
            return res.status(500).json({ error: 'File upload failed' });
        }
        const { title, summary, url, published_date } = req.body;
        if (!title || !summary || !url || !published_date) {
            return res.status(400).json({ error: 'title, summary, url, published_date are required' });
        }

        const imageUrl = req.file ? `/img/${req.file.filename}` : '';

        db.run(
            'INSERT INTO articles (title, summary, url, published_date, imageUrl) VALUES (?, ?, ?, ?, ?)',
            [title, summary, url, published_date, imageUrl],
            function (err) {
                if (err) {
                    console.error('Failed to insert article:', err);
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.status(201).json({ id: this.lastID, title, summary, url, published_date, imageUrl });
            }
        );
    });
});

app.put('/articles/:id', (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            console.error('File upload failed:', err);
            return res.status(500).json({ error: 'File upload failed' });
        }
        const { id } = req.params;
        const { title, summary, url, published_date, imageUrl: oldImageUrl } = req.body;
        if (!title || !summary || !url || !published_date) {
            return res.status(400).json({ error: 'title, summary, url, published_date are required' });
        }

        try {
            db.get('SELECT imageUrl FROM articles WHERE id = ?', [id], async (err, row) => {
                if (err) {
                    console.error('Failed to query article:', err);
                    return res.status(500).json({ error: err.message });
                }
                if (!row) {
                    return res.status(404).json({ error: 'Article not found' });
                }

                const imageUrl = req.file ? `/img/${req.file.filename}` : (oldImageUrl || row.imageUrl || '');

                db.run(
                    'UPDATE articles SET title = ?, summary = ?, url = ?, published_date = ?, imageUrl = ? WHERE id = ?',
                    [title, summary, url, published_date, imageUrl, id],
                    async function (err) {
                        if (err) {
                            console.error('Failed to update article:', err);
                            return res.status(500).json({ error: err.message });
                        }
                        if (this.changes === 0) {
                            return res.status(404).json({ error: 'Article not found' });
                        }

                        if (req.file && row.imageUrl && row.imageUrl !== imageUrl) {
                            const oldImgPath = path.join(__dirname, '../', row.imageUrl);
                            try {
                                await fs.unlink(oldImgPath);
                                console.log(`Deleted old image: ${oldImgPath}`);
                            } catch (err) {
                                console.error(`Failed to delete old image ${oldImgPath}:`, err);
                            }
                        }

                        res.json({ id, title, summary, url, published_date, imageUrl });
                    }
                );
            });
        } catch (err) {
            console.error('Server error:', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
});

app.delete('/articles/:id', async (req, res) => {
    const { id } = req.params;
    db.get('SELECT imageUrl FROM articles WHERE id = ?', [id], async (err, row) => {
        if (err) {
            console.error('Failed to query article:', err);
            res.status(500).json({ error: err.message });
            return;
        }

        db.run('DELETE FROM articles WHERE id = ?', id, async function (err) {
            if (err) {
                console.error('Failed to delete article:', err);
                res.status(500).json({ error: err.message });
                return;
            }

            if (row && row.imageUrl) {
                const imgPath = path.join(__dirname, '../', row.imageUrl);
                try {
                    await fs.unlink(imgPath);
                    console.log(`Deleted image: ${imgPath}`);
                } catch (err) {
                    console.error(`Failed to delete image ${imgPath}:`, err);
                }
            }

            res.json({ deleted: this.changes });
        });
    });
});

db.serialize(() => {
    initializeSampleData();
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
