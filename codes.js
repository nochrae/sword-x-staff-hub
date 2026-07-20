const codeButtons = [...document.querySelectorAll(".copy-code")];
const copyAllButton = document.getElementById("copyAllCodes");
const searchInput = document.getElementById("codeSearch");
const codeCards = [...document.querySelectorAll(".code-card")];
const emptyState = document.getElementById("codesEmpty");
const toast = document.getElementById("copyToast");
let toastTimer;

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2100);
}

codeButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const code = button.dataset.copy;
    try {
      await copyText(code);
      const label = button.querySelector(".copy-code__label");
      const oldLabel = label.textContent;
      button.classList.add("is-copied");
      label.textContent = "Copiado";
      showToast(`${code} copiado`);
      window.setTimeout(() => {
        button.classList.remove("is-copied");
        label.textContent = oldLabel;
      }, 1600);
    } catch {
      showToast("Não foi possível copiar o código");
    }
  });
});

copyAllButton.addEventListener("click", async () => {
  const codes = codeCards.map((card) => card.dataset.code).join("\n");
  try {
    await copyText(codes);
    const original = copyAllButton.querySelector("strong").textContent;
    copyAllButton.querySelector("strong").textContent = "Todos copiados";
    showToast(`${codeCards.length} códigos copiados`);
    window.setTimeout(() => {
      copyAllButton.querySelector("strong").textContent = original;
    }, 1800);
  } catch {
    showToast("Não foi possível copiar os códigos");
  }
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;

  codeCards.forEach((card) => {
    const haystack = `${card.dataset.code} ${card.dataset.reward}`.toLowerCase();
    const matches = haystack.includes(query);
    card.hidden = !matches;
    if (matches) visible += 1;
  });

  emptyState.hidden = visible !== 0;
});
