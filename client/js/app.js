const { app, BrowserWindow } = require("electron");
const path = require("path");

app.whenReady().then(() => {
    const win = new BrowserWindow({ width: 1000, height: 700 });
    win.loadFile(path.join(__dirname, "index.html"));
});

app.on("window-all-closed", () => app.quit());