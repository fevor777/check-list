const puppeteer = require('puppeteer-core');
const path = require('path');
const { existsSync } = require('fs');
const { pathToFileURL } = require('url');

function findChrome() {
    const candidates = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium-browser',
        '/usr/bin/chromium'
    ];
    const chrome = candidates.find(candidate => existsSync(candidate));
    if (chrome) return chrome;
    throw new Error('Chrome not found');
}

(async () => {
    const browser = await puppeteer.launch({
        executablePath: findChrome(),
        args: ['--no-sandbox']
    });
    try {
        const page = await browser.newPage();
        const htmlUrl = pathToFileURL(path.resolve(__dirname, 'app.html'));
        await page.goto(htmlUrl.href, { waitUntil: 'load' });
        const { width, height } = await page.$eval('table.waffle', table => ({
            width: table.scrollWidth,
            height: table.scrollHeight
        }));

        await page.pdf({
            path: path.resolve(__dirname, 'checklist.pdf'),
            printBackground: true,
            width: `${width + 20}px`,
            height: `${height + 20}px`,
            margin: { top: '2mm', right: '2mm', bottom: '2mm', left: '2mm' }
        });
        console.log('checklist.pdf generated');
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
