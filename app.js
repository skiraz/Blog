const posts = window.blogPosts;

if (!Array.isArray(posts)) {
  throw new Error("Blog posts did not load. Check the post script references in index.html.");
}

const postList = document.querySelector("#post-list");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#post-search");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const dialog = document.querySelector("#article-dialog");
let activeFilter = "all";

function renderPosts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const visiblePosts = posts.filter((post) => {
    const matchesFilter = activeFilter === "all" || post.topic === activeFilter;
    const searchableText = `${post.title} ${post.category} ${post.excerpt}`.toLocaleLowerCase();
    return matchesFilter && searchableText.includes(query);
  });

  postList.replaceChildren(...visiblePosts.map((post) => {
    const row = document.createElement("article");
    row.className = "post-row";

    const number = document.createElement("span");
    number.className = "post-number";
    number.textContent = post.number;

    const content = document.createElement("div");
    content.className = "post-content";
    const category = document.createElement("p");
    category.className = "post-category";
    category.textContent = post.category;
    const title = document.createElement("button");
    title.className = "post-title";
    title.type = "button";
    title.textContent = post.title;
    title.setAttribute("aria-label", `Read ${post.title}`);
    title.addEventListener("click", () => openPost(post));
    const excerpt = document.createElement("p");
    excerpt.className = "post-excerpt";
    excerpt.textContent = post.excerpt;
    content.append(category, title, excerpt);

    const date = document.createElement("span");
    date.className = "post-date";
    date.textContent = `${post.date} · ${post.readingTime}`;

    const arrow = document.createElement("span");
    arrow.className = "post-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    row.append(number, content, date, arrow);
    return row;
  }));
  emptyState.hidden = visiblePosts.length > 0;
}

let postLoadVersion = 0;

async function openPost(post) {
  const loadVersion = ++postLoadVersion;
  document.querySelector("#dialog-category").textContent = post.category;
  document.querySelector("#dialog-title").textContent = post.title;
  document.querySelector("#dialog-meta").textContent = `${post.date} · ${post.readingTime}`;

  const body = document.querySelector("#dialog-body");
  body.textContent = "Loading reflection…";
  dialog.showModal();

  try {
    const response = await fetch(post.contentFile);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const markdown = await response.text();
    if (loadVersion !== postLoadVersion || !dialog.open) return;
    renderMarkdown(body, markdown);
  } catch (error) {
    if (loadVersion !== postLoadVersion || !dialog.open) return;
    body.textContent = "This reflection could not be loaded. Please try again.";
    console.error(`Could not load post content from ${post.contentFile}`, error);
  }
}

function renderMarkdown(container, markdown) {
  container.replaceChildren();
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    const fence = line.match(/^```([a-zA-Z0-9_-]*)$/);
    if (fence) {
      index += 1;
      const codeLines = [];
      while (index < lines.length && !/^```\s*$/.test(lines[index].trim())) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;

      const code = document.createElement("code");
      if (fence[1]) code.className = `language-${fence[1]}`;
      code.textContent = codeLines.join("\n");
      const pre = document.createElement("pre");
      pre.append(code);
      container.append(pre);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const element = document.createElement(`h${heading[1].length}`);
      appendInlineMarkdown(element, heading[2]);
      container.append(element);
      index += 1;
      continue;
    }

    if (/^(---+|\*\*\*+|___+)$/.test(line)) {
      container.append(document.createElement("hr"));
      index += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      const quote = document.createElement("blockquote");
      const paragraph = document.createElement("p");
      appendInlineMarkdown(paragraph, quoteLines.join(" "));
      quote.append(paragraph);
      container.append(quote);
      continue;
    }

    const firstListItem = line.match(/^([-*+])\s+(.+)$|^(\d+)\.\s+(.+)$/);
    if (firstListItem) {
      const ordered = firstListItem[3] !== undefined;
      const list = document.createElement(ordered ? "ol" : "ul");
      const listPattern = ordered ? /^\d+\.\s+(.+)$/ : /^[-*+]\s+(.+)$/;

      while (index < lines.length) {
        const item = lines[index].trim().match(listPattern);
        if (!item) break;
        const listItem = document.createElement("li");
        appendInlineMarkdown(listItem, item[1]);
        list.append(listItem);
        index += 1;
      }
      container.append(list);
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isMarkdownBlock(lines[index].trim())) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    const paragraph = document.createElement("p");
    appendInlineMarkdown(paragraph, paragraphLines.join(" "));
    container.append(paragraph);
  }
}

function isMarkdownBlock(line) {
  return /^(#{1,6}\s|```|>\s?|[-*+]\s+|\d+\.\s+|---+$|\*\*\*+$|___+$)/.test(line);
}

function appendInlineMarkdown(element, text) {
  const tokenPattern = /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)]+\))/g;
  let cursor = 0;

  for (const match of text.matchAll(tokenPattern)) {
    element.append(document.createTextNode(text.slice(cursor, match.index)));
    const token = match[0];
    let formatted;

    if (token.startsWith("**") || token.startsWith("__")) {
      formatted = document.createElement("strong");
      formatted.textContent = token.slice(2, -2);
    } else if (token.startsWith("~~")) {
      formatted = document.createElement("del");
      formatted.textContent = token.slice(2, -2);
    } else if (token.startsWith("`")) {
      formatted = document.createElement("code");
      formatted.textContent = token.slice(1, -1);
    } else if (token.startsWith("*") || token.startsWith("_")) {
      formatted = document.createElement("em");
      formatted.textContent = token.slice(1, -1);
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const protocol = linkMatch[2].match(/^([a-z][a-z\d+.-]*):/i);
      if (protocol && !["http", "https", "mailto"].includes(protocol[1].toLowerCase())) {
        element.append(document.createTextNode(token));
        cursor = match.index + token.length;
        continue;
      }
      formatted = document.createElement("a");
      formatted.href = linkMatch[2];
      formatted.textContent = linkMatch[1];
    }

    element.append(formatted);
    cursor = match.index + token.length;
  }

  element.append(document.createTextNode(text.slice(cursor)));
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    renderPosts();
  });
});

searchInput.addEventListener("input", renderPosts);
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  postLoadVersion += 1;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderPosts();
