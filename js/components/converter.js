import { formatCurrency } from "../utils/format.js";
import { escapeHtml, icon } from "../utils/dom.js";

const COMMON_CURRENCIES = ["XAF", "USD", "EUR", "GBP", "JPY", "CAD", "AUD", "INR", "KES", "BRL", "CHF", "CNY", "MXN", "ZAR"];

function currencyOptions(currencies, selected) {
  const options = [...new Set([...COMMON_CURRENCIES, ...currencies])].sort();
  return options.map((code) => `<option value="${code}"${code === selected ? " selected" : ""}>${code}</option>`).join("");
}

export function converter(countryCurrency, baseCurrency, rates = null, amount = 100) {
  const from = countryCurrency || baseCurrency || "XAF";
  const to = baseCurrency || "XAF";
  let converted = null;
  let rate = null;
  if (rates?.[to]) {
    converted = Number(amount) * rates[to];
    rate = rates[to];
  }
  return `<section class="panel converter-panel" aria-labelledby="converter-title">
    <div class="panel-heading"><div><p class="eyebrow">A little context for your budget</p><h2 id="converter-title">Currency exchange</h2></div>${icon("globe", 22)}</div>
    <form class="converter-form" data-converter>
      <label>Amount<input type="number" min="0" step="any" value="${amount}" data-convert-amount></label>
      <label>From<select data-convert-from>${currencyOptions([from], from)}</select></label>
      <button class="icon-button swap-button" type="button" data-swap-currencies aria-label="Swap currencies" title="Swap currencies">${icon("swap", 18)}</button>
      <label>To<select data-convert-to>${currencyOptions([to], to)}</select></label>
      <button class="button converter-submit" type="submit">Convert</button>
    </form>
    <div class="conversion-result" data-conversion-result aria-live="polite">${converted === null ? `<p>Choose currencies and convert to see the latest rate.</p>` : `<strong>${escapeHtml(formatCurrency(converted, to))}</strong><span>1 ${escapeHtml(from)} = ${escapeHtml(formatCurrency(rate, to))}</span>`}</div>
    <p class="data-note">Rates provided by ExchangeRate-API. They are indicative and may differ from your bank.</p>
  </section>`;
}