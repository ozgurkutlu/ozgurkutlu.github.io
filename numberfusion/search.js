const input = document.querySelector('input[type=search]');
const rows = Array.from(document.querySelectorAll('details'));
const locale = document.documentElement.lang;
const fold = value => value.toLocaleLowerCase(locale).normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const contents = rows.map(row => fold(row.textContent + ' ' + row.dataset.tags));
function filterQuestions() {
    const terms = fold(input.value).trim().split(/\s+/);
    rows.forEach((row, index) => {
        row.hidden = !terms.every(term => contents[index].includes(term));
    });
    document.getElementById('empty').hidden = rows.some(row => !row.hidden);
}
input.closest('.search').hidden = false;
input.addEventListener('input', filterQuestions);
window.addEventListener('pageshow', filterQuestions);
