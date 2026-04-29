const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: '/usr/bin/google-chrome',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    const htmlPath = 'file://' + path.resolve(__dirname, 'index.html');
    await page.goto(htmlPath, { waitUntil: 'load' });

    const dims = await page.evaluate(() => {
        const table = document.querySelector('table.waffle');
        return { width: table.scrollWidth, height: table.scrollHeight };
    });

    const pxToIn = 1 / 96;
    const w = (dims.width + 20) * pxToIn;
    const h = (dims.height + 20) * pxToIn;

    await page.pdf({
        path: path.resolve(__dirname, 'checklist.pdf'),
        printBackground: true,
        displayHeaderFooter: false,
        width: w + 'in',
        height: h + 'in',
        margin: { top: '2mm', right: '2mm', bottom: '2mm', left: '2mm' }
    });

    await browser.close();
    console.log('checklist.pdf generated');
})();
