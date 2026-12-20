const { app, BrowserWindow } = require("electron");
const path = require("path");

async function main() {
    await app.whenReady()

    const window = new BrowserWindow({
        width: 1000, height: 700,
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            symbolColor: '#FFF',
            color: '#77664F',
            height: 10
        }
    })

    window.on('closed', () => app.quit())
    window.loadFile(path.join(__dirname, "..", "index.html"))
}

main()
