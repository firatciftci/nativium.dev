import "./issues.css";

const issues = [
  { name: "Keyboard covers the last field", status: "open", age: "12 minutes" },
  { name: "Crash when the list is empty", status: "open", age: "2 hours" },
  { name: "Dates ignore the time zone", status: "open", age: "5 hours" },
  { name: "Search misses accented letters", status: "open", age: "1 day" },
  { name: "Text clips at the largest size", status: "open", age: "2 days" },
  { name: "Images blur after a rotation", status: "open", age: "3 days" },
  { name: "Back button skips a page", status: "open", age: "6 days" },
  { name: "Wrong icon in dark mode", status: "closed", age: "8 days" },
  { name: "Toast covers the tab bar", status: "closed", age: "9 days" },
];

const list = document.querySelector("ul")!;
const search = document.querySelector("input")!;
const status = document.querySelector("select")!;

function render(): void {
  const term = search.value.toLowerCase();
  list.innerHTML = issues
    .filter((issue) => issue.status === status.value)
    .filter((issue) => issue.name.toLowerCase().includes(term))
    .map(
      ({ name, age }) =>
        `<li><strong>${name}</strong><small>Opened ${age} ago</small></li>`,
    )
    .join("");
}

search.addEventListener("input", render);
status.addEventListener("change", render);
render();
