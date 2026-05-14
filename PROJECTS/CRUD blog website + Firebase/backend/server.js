const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();

// Resolve and validate blog file path to avoid using untrusted input as a file path
const BLOG_FILE = path.resolve(__dirname, 'blog.json');
if (!path.isAbsolute(BLOG_FILE) || !BLOG_FILE.startsWith(path.resolve(__dirname))) {
    throw new Error('Invalid blog file path');
}

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));



app.get('/', (req, res) => {
    try {
        fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Internal Server Error');
            }
            res.send(data);
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});
app.get('/all', (req, res) => {
    try {
        fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Internal Server Error');
            }
            res.send(data);
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});
app.get('/:id', (req, res) => {
    try {
        fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Internal Server Error');
            }
            const posts = JSON.parse(data);
            const postId = parseInt(req.params.id, 10);
            const post = posts.find(post => post.id === postId);
            if (!post) return res.status(404).send('Post not found.');
            res.send(post);
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});

let deletedIDs = [];

app.post('/', (req, res) => {
  try {
    fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Internal Server Error');
      }

      const posts = JSON.parse(data);
      let id;

      // check if post already exists
      const checkID = posts.find(post => post.id === req.body.id);

      if (checkID) {
        id = checkID.id;
      } else if (deletedIDs.length > 0) {
        id = deletedIDs.shift(); // use the next available deleted ID
      } else {
        id = posts.length + 1; // use the next available ID
      }

      const { title, body, datetime } = req.body;
      const newPost = {
        id: id,
        title,
        body,
        datetime
      };

      posts.push(newPost);
      fs.writeFile(BLOG_FILE, JSON.stringify(posts), 'utf8', err => {
        if (err) {
          console.error(err);
          return res.status(500).send('Internal Server Error');
        }
        res.send(newPost);
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

 // endpoint to delete a post by ID
app.delete('/:id', (req, res) => {
  try {
    fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Internal Server Error');
      }

      const posts = JSON.parse(data);
      const postId = parseInt(req.params.id, 10);
      const index = posts.findIndex(post => post.id === postId);

      if (index === -1) {
        return res.status(404).send(`Post with ID ${req.params.id} not found`);
      } else {
        // add the deleted ID to the deletedIDs array
        deletedIDs.push(posts[index].id);

        posts.splice(index, 1);
        fs.writeFile(BLOG_FILE, JSON.stringify(posts), 'utf8', err => {
          if (err) {
            console.error(err);
            return res.status(500).send('Internal Server Error');
          }
          res.send(`Post with ID ${req.params.id} deleted`);
        });
      }
    });
    
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});



app.patch('/:id', (req, res) => {
    try {
        fs.readFile(BLOG_FILE, 'utf8', (err, data) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Internal Server Error');
            }
            const posts = JSON.parse(data);
            const postId = parseInt(req.params.id, 10);
            const post = posts.find(post => post.id === postId);
            if (!post) return res.status(404).send('Post not found.');

            const { title, body, datetime } = req.body;
            if (title) post.title = title;
            if (body) post.body = body;
            if (datetime) post.datetime = datetime;

            fs.writeFile(BLOG_FILE, JSON.stringify(posts), 'utf8', err => {
                if (err) {
                    console.error(err);
                    return res.status(500).send('Internal Server Error');
                }

                res.json({
                    message: 'Post updated',
                    post: post
                });
            });
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
});



app.listen(5000, () => console.log('Listening on port 5000'));
