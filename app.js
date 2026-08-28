const grid = document.querySelector("#project-grid");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const platformFilter = document.querySelector("#platform-filter");
const resultCount = document.querySelector("#result-count");
const projectCount = document.querySelector("#project-count");
const emptyState = document.querySelector("#empty-state");

let projects = [];

const previewUrl = (url) =>
  `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=960&h=600`;

const escapeHtml = (value) => {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
};

function populateFilter(select, values) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const platform = platformFilter.value;

  const filtered = projects.filter((project) => {
    const searchable = `${project.title} ${project.description} ${project.category} ${project.platform}`.toLowerCase();
    return (
      (!query || searchable.includes(query)) &&
      (category === "all" || project.category === category) &&
      (platform === "all" || project.platform === platform)
    );
  });

  grid.innerHTML = filtered
    .map(
      (project) => `
        <article class="project-card">
          <a class="preview-link" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer" aria-label="Visit ${escapeHtml(project.title)}">
            <img src="${previewUrl(project.url)}" alt="${escapeHtml(project.title)} website preview" loading="lazy">
          </a>
          <div class="card-body">
            <div class="tags">
              <span class="tag">${escapeHtml(project.category)}</span>
              <span class="tag">${escapeHtml(project.platform)}</span>
            </div>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.description)}</p>
            <a class="visit-link" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">View live site →</a>
          </div>
        </article>`
    )
    .join("");

  grid.setAttribute("aria-busy", "false");
  resultCount.textContent = `${filtered.length} of ${projects.length} projects`;
  emptyState.hidden = filtered.length !== 0;
}

async function init() {
  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`Could not load projects (${response.status})`);
    projects = await response.json();

    populateFilter(categoryFilter, [...new Set(projects.map(({ category }) => category))].sort());
    populateFilter(platformFilter, [...new Set(projects.map(({ platform }) => platform))].sort());
    projectCount.textContent = projects.length;
    render();
  } catch (error) {
    grid.setAttribute("aria-busy", "false");
    resultCount.textContent = "Portfolio unavailable";
    emptyState.hidden = false;
    emptyState.textContent = "The project catalog could not be loaded. Please refresh the page.";
    console.error(error);
  }
}

[searchInput, categoryFilter, platformFilter].forEach((control) => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

init();

