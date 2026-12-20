const $ = (selector) => document.querySelector(selector);
const form = $("form");
const fields = ["client", "phone", "car", "plate", "notes", "discount"];
const key = "auto-ribas-v1";
const money = (cents) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
let current, dirty, quote;

function cents(input) {
  const value = input.value.trim();
  const valid = /^\d{1,7}([.,]\d{1,2})?$/.test(value);
  input.setCustomValidity(
    valid || (!value && !input.required)
      ? ""
      : "Informe um valor como 125,50, sem separador de milhar.",
  );
  return valid ? Math.round(Number(value.replace(",", ".")) * 100) : 0;
}

function calculate() {
  let parts = 0,
    labor = 0;
  const items = Array.from(document.querySelectorAll(".row"), (row) => {
    const [type, description, quantity, price] =
      row.querySelectorAll("select,input");
    const unit = cents(price);
    const subtotal = unit * Number(quantity.value);
    if (type.value === "Peça") parts += subtotal;
    else labor += subtotal;
    return {
      type: type.value,
      description: description.value,
      quantity: quantity.value,
      price: price.value,
      unit,
      subtotal,
    };
  });
  const discount = cents($("#discount"));
  if (discount > parts + labor)
    $("#discount").setCustomValidity("O desconto supera o subtotal.");
  const total = parts + labor - discount;
  $("#parts").textContent = money(parts);
  $("#labor").textContent = money(labor);
  $("output").textContent = total < 0 ? "Desconto inválido" : money(total);
  for (const input of form.querySelectorAll(
    "input[required]:not([type=number]):not([inputmode])",
  )) {
    input.setCustomValidity(input.value.trim() ? "" : "Preencha este campo.");
  }
  const data = Object.fromEntries(fields.map((id) => [id, $("#" + id).value]));
  quote = {
    ...data,
    items,
    total,
    discountCents: discount,
    date: $("time").textContent,
    id: current,
  };
  $("article").textContent = [
    data.client + "   " + data.phone,
    data.car + "   " + data.plate,
    "",
    ...items.map(
      (i) =>
        i.type +
        " • " +
        i.description +
        " — " +
        i.quantity +
        " × " +
        money(i.unit) +
        " = " +
        money(i.subtotal),
    ),
    "",
    "Desconto: " + money(discount),
    "Total: " + money(total),
    "",
    data.notes,
  ].join("\n");
}

function change() {
  dirty = true;
  $("small").textContent = "Alterações ainda não salvas.";
  calculate();
}

function add(item) {
  const row = $("template").content.firstElementChild.cloneNode(true);
  if (item)
    row.querySelectorAll("select,input").forEach((field, index) => {
      field.value = item[["type", "description", "quantity", "price"][index]];
    });
  row.querySelector("button").onclick = () => {
    row.remove();
    if (!$(".row")) add();
    change();
  };
  $("#items").append(row);
}

function openQuote(record) {
  if (dirty && !confirm("Descartar alterações não salvas?")) return;
  current = record?.id;
  $("h1").textContent = current ? "Editar orçamento" : "Novo orçamento";
  $("time").textContent =
    record?.date || new Date().toLocaleDateString("pt-BR");
  fields.forEach((id) => ($("#" + id).value = record?.[id] || ""));
  $("#items").replaceChildren();
  (record?.items || [null]).forEach(add);
  $("dialog").close();
  dirty = false;
  $("small").textContent = "Dados salvos apenas neste navegador.";
  calculate();
  window.scrollTo(0, 0);
}

function historyList() {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
form.oninput = change;
form.onsubmit = (event) => {
  event.preventDefault();
  calculate();
  try {
    const records = historyList().filter((r) => r.id !== current);
    quote.id = current || crypto.randomUUID?.() || String(Date.now());
    localStorage.setItem(key, JSON.stringify([quote, ...records]));
    current = quote.id;
    dirty = false;
    $("h1").textContent = "Editar orçamento";
    $("small").textContent = "Orçamento salvo neste navegador.";
  } catch {
    $("small").textContent =
      "Falha ao salvar. Confira o espaço e as permissões do navegador.";
  }
};
$("#historyBtn").onclick = () => {
  const list = $("#saved");
  list.replaceChildren();
  try {
    const records = historyList();
    if (!records.length) list.textContent = "Nenhum orçamento salvo.";
    for (const record of records) {
      const button = document.createElement("button");
      button.textContent = [
        record.client,
        record.car,
        record.date,
        money(record.total),
      ].join(" • ");
      button.onclick = () => openQuote(record);
      list.append(button);
    }
  } catch {
    list.textContent = "Não foi possível ler o histórico.";
  }
  $("dialog").showModal();
};
$("#close").onclick = () => $("dialog").close();
$("#newBtn").onclick = () => openQuote();
$("#add").onclick = () => {
  add();
  change();
};
$("#printBtn").onclick = () => {
  calculate();
  if (form.reportValidity()) window.print();
};
window.onbeforeunload = (event) => {
  if (dirty) {
    event.preventDefault();
    event.returnValue = true;
  }
};
openQuote();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
