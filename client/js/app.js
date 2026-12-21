const { app, BrowserWindow } = require("electron")
const path = require("path")

async function main() {
    await app.whenReady()

    const window = new BrowserWindow({
        show: false,
        title: "What2Cook",
        icon: path.join(__dirname, "..", "webp", "icone.svg"),
        autoHideMenuBar: true
    })

    window.maximize()
    window.show()

    window.on('closed', () => app.quit())
    window.loadFile(path.join(__dirname, "..", "index.html"))
}

main()
