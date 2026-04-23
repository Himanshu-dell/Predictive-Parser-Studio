export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function setStatus(id, type, message) {
  const element = document.getElementById(id);
  if (!message) {
    element.innerHTML = "";
    return;
  }

  const className = type === "success"
    ? "alert-success"
    : type === "error"
      ? "alert-error"
      : type === "warn"
        ? "alert-warn"
        : "alert-info";

  element.innerHTML = `<div class="alert ${className}">${message}</div>`;
}

export function showTab(name) {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === name);
  });

  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === `page-${name}`);
  });
}

export function download(name, content, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
}

export function resetParseTree() {
  document.getElementById("parse-tree-svg").innerHTML = `
    <text x="400" y="200" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono" font-size="14">
      Run a successful parse in Step 5 to generate tree
    </text>
  `;
}

