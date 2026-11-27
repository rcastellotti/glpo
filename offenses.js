const list = document.querySelector(".spec");
const authorTemplate = document.querySelector("#author-template");
const template = document.querySelector("#offense-template");

try {
  const response = await fetch(new URL("./offenses.json", import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const sections = document.createDocumentFragment();
  const links = document.createDocumentFragment();
  const groupsByAuthor = new Map();

  for (const { id, author, date, severity, quote } of await response.json()) {
    let group = groupsByAuthor.get(author);
    if (!group) {
      const section = authorTemplate.content.firstElementChild.cloneNode(true);
      section.querySelector("h2").textContent = author;
      sections.append(section);

      const item = document.createElement("li");
      const initials = document.createElement("span");
      initials.textContent = author;
      const offenseLinks = document.createElement("span");
      offenseLinks.className = "spec-links";
      item.append(initials, offenseLinks);
      links.append(item);

      group = { section, offenseLinks };
      groupsByAuthor.set(author, group);
    }

    const entry = template.content.firstElementChild.cloneNode(true);
    entry.id = id.toLowerCase();

    const label = entry.querySelector(".offense-color");
    label.classList.add(`severity-${Math.max(1, severity)}`);
    label.title = `Gravità dell’offesa: ${severity} su 10`;
    label.textContent = id;

    const time = entry.querySelector("time");
    time.dateTime = date;
    const [year, month, day] = date.split("-");
    time.textContent = `${day}/${month}/${year.slice(-2)}`;

    entry.querySelector("blockquote p").textContent = quote;
    group.section.append(entry);

    const link = document.createElement("a");
    link.href = `#${entry.id}`;
    link.textContent = id;
    group.offenseLinks.append(link);
  }

  authorTemplate.before(sections);
  list.append(links);
} catch (error) {
  const status = document.querySelector("#offense-error");
  status.textContent = "Impossibile caricare il catalogo delle offese.";
  status.hidden = false;
  console.error(error);
}
