# Journal posts

Each post has a JavaScript metadata file and a Markdown (`.md`) body file in this folder. To add one:

1. Copy the existing `.js` and `.md` files, giving both the next number and a short title, such as `02-your-post-title.js` and `02-your-post-title.md`.
2. Update the post details in the `.js` file. Keep `id` unique and set `number` to its position in the journal. Set `contentFile` to the Markdown path, such as `posts/02-your-post-title.md`.
3. Write the essay in the `.md` file. Separate paragraphs with a blank line. Headings, **bold**, *italic*, lists, quotes, links, and code are supported.
4. Add a script tag for the `.js` file in `index.html`, before the `app.js` script. The order of post script tags determines the order shown on the site.
5. If you use a new topic, add a matching filter button in `index.html` with the same `data-filter` value as the post's `topic`.

The site is static, so publish both new post files and the updated `index.html` to GitHub Pages along with your other changes. Markdown loading requires opening the site through GitHub Pages or a local web server, rather than directly as a `file://` page.
