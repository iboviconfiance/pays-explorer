import { formatDate } from "../utils/format.js";
import { escapeHtml } from "../utils/dom.js";

export function holidayList(holidays = [], year = new Date().getFullYear(), error = "", nextHoliday = null) {
  const years = [year - 1, year, year + 1];
  const upcoming = nextHoliday || holidays.filter((holiday) => holiday.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const rows = holidays.slice().sort((a, b) => a.date.localeCompare(b.date)).map((holiday) => {
    const isUpcoming = holiday.date === upcoming?.date;
    return `<li class="holiday-row${isUpcoming ? " is-upcoming" : ""}"><time datetime="${escapeHtml(holiday.date)}">${escapeHtml(formatDate(holiday.date, { day: "numeric", month: "short" }))}</time><span>${escapeHtml(holiday.localName || holiday.name)}</span>${isUpcoming ? '<span class="upcoming-label">Next</span>' : ""}</li>`;
  }).join("");
  return `<section class="panel holidays-panel" aria-labelledby="holidays-title">
    <div class="panel-heading"><div><p class="eyebrow">Plan around local life</p><h2 id="holidays-title">Public holidays</h2></div>
      <label class="year-select">Year<select aria-label="Holiday year" data-holiday-year>${years.map((item) => `<option value="${item}"${item === year ? " selected" : ""}>${item}</option>`).join("")}</select></label>
    </div>
    ${upcoming ? `<p class="next-holiday">Next up: <strong>${escapeHtml(upcoming.localName || upcoming.name)}</strong> · ${escapeHtml(formatDate(upcoming.date, { day: "numeric", month: "long", year: "numeric" }))}</p>` : ""}
    ${error ? `<p class="inline-notice">${escapeHtml(error)}</p>` : rows ? `<ul class="holiday-list">${rows}</ul>` : '<p class="quiet-copy">No holiday dates were returned for this year.</p>'}
  </section>`;
}