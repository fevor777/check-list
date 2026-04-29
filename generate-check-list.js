const fs = require('fs');
const path = require('path');

const MONTH_NAMES = [
    '', 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const args = process.argv.slice(2);
if (args.length < 2) {
    console.error('Usage: node generate-check-list.js MM YYYY');
    console.error('Example: node generate-check-list.js 03 2007');
    process.exit(1);
}

const startMonth = parseInt(args[0], 10);
const startYear = parseInt(args[1], 10);

if (startMonth < 1 || startMonth > 12 || isNaN(startYear)) {
    console.error('Invalid month or year');
    process.exit(1);
}

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
}

function isWeekend(year, month, day) {
    const dow = new Date(year, month - 1, day).getDay();
    return dow === 0 || dow === 6;
}

function getMonthData(year, month) {
    if (month > 12) { month -= 12; year++; }
    const numDays = getDaysInMonth(year, month);
    const weekends = new Set();
    for (let d = 1; d <= numDays; d++) {
        if (isWeekend(year, month, d)) weekends.add(d);
    }
    return { year, month, numDays, weekends, name: `${MONTH_NAMES[month]}, ${year}` };
}

function rowHeader(ri, height) {
    return `<th id="1549026899R${ri}" style="height: ${height}px;" class="row-headers-background"><div class="row-header-wrapper" style="line-height: ${height}px">${ri + 1}</div></th>`;
}

function dayClass(day, weekends) {
    return weekends.has(day) ? 's7' : 's8';
}

function taskCellClass(day, weekends, isLast) {
    if (isLast) return weekends.has(day) ? 's13' : 's21';
    return weekends.has(day) ? 's11' : 's12';
}

function genMonth(monthData, ri, isFirst) {
    const { numDays, weekends, name } = monthData;
    const extra = 31 - numDays;
    let rows = '';

    if (isFirst) {
        rows += `<tr style="height: 20px">${rowHeader(ri, 20)}<td class="s0"></td><td class="s1"></td>`;
        for (let i = 0; i < numDays; i++) rows += '<td class="s2"></td>';
        for (let i = 0; i < extra; i++) rows += '<td class="s6"></td>';
        rows += '</tr>';
        ri++;
    }

    // Title row
    rows += `<tr style="height: 32px">${rowHeader(ri, 32)}`;
    rows += isFirst ? '<td class="s3"></td><td class="s4"></td>' : '<td class="s20"></td><td class="s8"></td>';
    rows += `<td class="s5" dir="ltr" colspan="${numDays}">${name}</td>`;
    for (let i = 0; i < extra; i++) rows += isFirst ? '<td class="s6" dir="ltr"></td>' : '<td class="s22"></td>';
    rows += '</tr>';
    ri++;

    // Day numbers row
    rows += `<tr style="height: 32px">${rowHeader(ri, 32)}`;
    rows += isFirst ? '<td class="s3"></td><td class="s4"></td>' : '<td class="s20"></td><td class="s8"></td>';
    for (let d = 1; d <= numDays; d++) rows += `<td class="${dayClass(d, weekends)}">${d}</td>`;
    for (let i = 0; i < extra; i++) rows += isFirst ? '<td class="s6" dir="ltr"></td>' : '<td class="s22"></td>';
    rows += '</tr>';
    ri++;

    // 5 task rows
    for (let t = 1; t <= 5; t++) {
        rows += `<tr style="height: 32px">${rowHeader(ri, 32)}`;
        rows += `<td class="s9"></td><td class="s10">${t}</td>`;
        for (let d = 1; d <= numDays; d++) rows += `<td class="${taskCellClass(d, weekends, d === numDays)}"></td>`;
        for (let i = 0; i < extra; i++) rows += isFirst ? '<td class="s6" dir="ltr"></td>' : '<td class="s22"></td>';
        rows += '</tr>';
        ri++;
    }

    return { rows, ri };
}

function genSeparator(ri, nextMonthDays) {
    let rows = `<tr style="height: 20px">${rowHeader(ri, 20)}<td class="s14"></td><td class="s15"></td>`;
    for (let i = 0; i < 31; i++) rows += '<td class="s14"></td>';
    rows += '</tr>';
    ri++;

    rows += `<tr style="height: 20px">${rowHeader(ri, 20)}<td class="s14"></td><td class="s16"></td>`;
    for (let i = 0; i < nextMonthDays; i++) rows += '<td class="s2"></td>';
    for (let i = nextMonthDays; i < 31; i++) rows += '<td class="s14"></td>';
    rows += '</tr>';
    ri++;

    return { rows, ri };
}

// Build 3 months
const months = [
    getMonthData(startYear, startMonth),
    getMonthData(startYear, startMonth + 1),
    getMonthData(startYear, startMonth + 2)
];

let tbody = '';
let ri = 0;

for (let i = 0; i < 3; i++) {
    if (i > 0) {
        const sep = genSeparator(ri, months[i].numDays);
        tbody += sep.rows;
        ri = sep.ri;
    }
    const m = genMonth(months[i], ri, i === 0);
    tbody += m.rows;
    ri = m.ri;
}

// Column headers
let colHeaders = '<th class="row-header freezebar-origin-ltr"></th>';
colHeaders += '<th id="1549026899C0" style="width:11px;" class="column-headers-background">A</th>';
colHeaders += '<th id="1549026899C1" style="width:160px;" class="column-headers-background">B</th>';
const colNames = ['C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','AA','AB','AC','AD','AE','AF','AG'];
colNames.forEach((name, i) => {
    colHeaders += `<th id="1549026899C${i + 2}" style="width:33px;" class="column-headers-background">${name}</th>`;
});

const styles = '.ritz .waffle a { color: inherit; }.ritz .waffle .s6{border:none;background-color:#ffffff;text-align:center;font-weight:bold;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s20{border-right:1px SOLID #000000;background-color:#ffffff;text-align:center;color:#000000;font-family:Arial;font-size:12pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s3{border-right:1px SOLID #000000;background-color:#ffffff;text-align:center;color:#000000;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s14{border:none;background-color:#ffffff;}.ritz .waffle .s18{border-right:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:12pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s1{border-bottom:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s15{background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s17{border-bottom:1px SOLID #000000;background-color:#ffffff;text-align:center;font-weight:bold;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s2{border-bottom:1px SOLID #000000;background-color:#ffffff;}.ritz .waffle .s19{border-bottom:1px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:12pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s4{border-bottom:1px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:center;color:#000000;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s13{border-bottom:2px SOLID #000000;border-right:1px SOLID #000000;background-color:#efefef;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s0{background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s9{border-right:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#666666;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s22{border:none;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s11{border-bottom:2px SOLID #000000;border-right:1px SOLID #cccccc;background-color:#efefef;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s8{border-bottom:1px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:center;color:#000000;font-family:Arial;font-size:12pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s21{border-bottom:2px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s7{border-bottom:1px SOLID #000000;border-right:1px SOLID #000000;background-color:#efefef;text-align:center;color:#000000;font-family:Arial;font-size:12pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s12{border-bottom:2px SOLID #000000;border-right:1px SOLID #cccccc;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s5{border-bottom:1px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:center;color:#000000;font-family:Arial;font-size:15pt;vertical-align:middle;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s10{border-bottom:2px SOLID #000000;border-right:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#666666;font-family:Arial;font-size:12pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}.ritz .waffle .s16{border-bottom:1px SOLID #000000;background-color:#ffffff;text-align:left;color:#000000;font-family:Arial;font-size:10pt;vertical-align:bottom;white-space:nowrap;direction:ltr;padding:0px 3px 0px 3px;}';

const hideCss = '.ritz .waffle thead tr{height:0!important;overflow:hidden;line-height:0!important;font-size:0!important;}.ritz .waffle thead th{height:0!important;padding:0!important;border:none!important;line-height:0!important;font-size:0!important;overflow:hidden;}.ritz .waffle th.row-headers-background{width:0!important;min-width:0!important;max-width:0!important;padding:0!important;border:none!important;font-size:0!important;overflow:hidden;}.row-header-wrapper{display:none;}.ritz .waffle th.freezebar-origin-ltr{width:0!important;min-width:0!important;max-width:0!important;padding:0!important;border:none!important;background:none!important;}';

const html = `<meta http-equiv="Content-Type" content="text/html; charset=utf-8"><link type="text/css" rel="stylesheet" href="resources/sheet.css" >\n<style type="text/css">${styles}${hideCss}</style><div class="ritz grid-container" dir="ltr"><table class="waffle" cellspacing="0" cellpadding="0"><thead><tr>${colHeaders}</tr></thead><tbody>${tbody}</tbody></table></div>`;

const outPath = path.resolve(__dirname, 'app.html');
fs.writeFileSync(outPath, html);
console.log(`Generated checklist: ${months.map(m => m.name).join(', ')}`);
console.log(`Written to ${outPath}`);
