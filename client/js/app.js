const { app, BrowserWindow } = require("electron");
const path = require("path");

async function main() {
    await app.whenReady()

    const window = new BrowserWindow({
         show: false,
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            symbolColor: '#FFF',
            color: '#77664F',
            height: 30
        }
    })

     window.maximize();
    window.show();

    window.on('closed', () => app.quit())
    window.loadFile(path.join(__dirname, "..", "index.html"))
}

main()
