const posts = [
  {
    id: "attention",
    number: "01",
    title: "The quiet architecture of attention",
    category: "Consciousness",
    topic: "consciousness",
    date: "May 18, 2026",
    readingTime: "4 min read",
    excerpt: "What we notice shapes the world we experience. A reflection on attention as a way of meeting life, not escaping it.",
    paragraphs: [
      "There is a small space between what happens and the meaning we give it. Attention lives there. It is not a spotlight we control perfectly; it is more like a window we can learn to open.",
      "For a long time, I thought paying attention meant concentrating harder. But the moments that changed me were quieter: listening without preparing a reply, noticing the first breath after a difficult conversation, staying with a question instead of rushing to solve it.",
      "What we attend to becomes, in part, the texture of our days. This doesn’t mean that difficulty disappears when we look elsewhere. It means we have some say in what else is allowed into the frame: tenderness, curiosity, the ordinary evidence that we are still here.",
      "Maybe practice begins there—not with perfect focus, but with the gentle return. Again, and then again, to the life that is actually happening."
    ]
  }
];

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

function openPost(post) {
  document.querySelector("#dialog-category").textContent = post.category;
  document.querySelector("#dialog-title").textContent = post.title;
  document.querySelector("#dialog-meta").textContent = `${post.date} · ${post.readingTime}`;

  const body = document.querySelector("#dialog-body");
  body.replaceChildren(...post.paragraphs.map((paragraph) => {
    const element = document.createElement("p");
    element.textContent = paragraph;
    return element;
  }));
  dialog.showModal();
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
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderPosts();
