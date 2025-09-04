const express = require('express');
const { app, BrowserWindow } = require("electron");
const path = require("path");
const net = require('net');

const root = path.join(__dirname);
const server = express();
let mainWindow;
let loginWindow;
let PORT;

function findAvailablePort() {
    return new Promise((resolve, reject) => {
        const testServer = net.createServer();
        testServer.listen(0, () => {
            const port = testServer.address().port;
            testServer.close(() => resolve(port));
        });
    });
}

async function createLoginWindow() {
    loginWindow = new BrowserWindow({
        width: 400,
        height: 300,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        autoHideMenuBar: true,
        resizable: false
    });

    PORT = await findAvailablePort();
    
    server.get("/login", (req, res) => {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Login | Lucky Draw</title>
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/antd/4.16.13/antd.min.css">
                <script src="https://cdnjs.cloudflare.com/ajax/libs/antd/4.16.13/antd.min.js"></script>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        margin: 0;
                        background-color: white;
                    }
                    .login-form {
                        background: white;
                        padding: 20px;
                        border-radius: 8px;
                    }
                    input {
                        display: block;
                        margin: 10px 0;
                        padding: 8px;
                        width: 200px;
                    }
                    button {
                        width: 100%;
                        padding: 10px;
                        background-color: #ae8f3d;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                    }
                    .error {
                        color: red;
                        display: none;
                    }
                    #loading {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: rgba(255, 255, 255, 0.9);
                        display: none;
                        justify-content: center;
                        align-items: center;
                        z-index: 1000;
                    }
                </style>
            </head>
            <body>
                <div id="loading">
                    <div class="ant-spin ant-spin-lg ant-spin-spinning">
                        <span class="ant-spin-dot ant-spin-dot-spin">
                            <i class="ant-spin-dot-item"></i>
                            <i class="ant-spin-dot-item"></i>
                            <i class="ant-spin-dot-item"></i>
                            <i class="ant-spin-dot-item"></i>
                        </span>
                        <div class="ant-spin-text">Loading...</div>
                    </div>
                </div>
                <div class="login-form">
                    <h2>Đăng nhập</h2>
                    <div id="error" class="error">Sai thông tin Đăng nhập</div>
                    <input type="text" id="username" placeholder="Username" style="width: 100%" required>
                    <input type="password" id="password" placeholder="Password" style="width: 100%" required>
                    <button onclick="login()">Login</button>
                </div>
                <script>
                    function showLoading() {
                        document.getElementById('loading').style.display = 'flex';
                    }

                    async function login() {
                        const username = document.getElementById('username').value;
                        const password = document.getElementById('password').value;
                        const error = document.getElementById('error');
                        
                        if (username === 'admin' && password === 'Niso@123') {
                            showLoading();
                            try {
                                const response = await fetch('/auth-success', {
                                    method: 'POST'
                                });
                                if (response.ok) {
                                    // No need to call window.close() here
                                }
                            } catch (err) {
                                error.style.display = 'block';
                            }
                        } else {
                            error.style.display = 'block';
                        }
                    }
                </script>
            </body>
            </html>
        `);
    });

    server.use(express.static(root));
    server.get("/", (req, res) => {
        res.sendFile('index.html', { root });
    });

    server.post("/auth-success", async (req, res) => {
        await createMainWindow();
        if (loginWindow) {
            loginWindow.destroy();
            loginWindow = null;
        }
        res.sendStatus(200);
    });

    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        loginWindow.loadURL(`http://localhost:${PORT}/login`);
    });
}

async function createMainWindow() {
    if (mainWindow) return;

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        autoHideMenuBar: true,
        frame: false
    });

    mainWindow.maximize();
    mainWindow.setFullScreen(true);

    try {
        await mainWindow.loadURL(`http://localhost:${PORT}/`);
    } catch (error) {
        console.error('Error loading main window:', error);
    }

    mainWindow.on("closed", () => {
        mainWindow = null;
        app.quit();
    });
}

app.on("ready", createLoginWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

app.on("activate", () => {
    if (loginWindow === null && mainWindow === null) {
        createLoginWindow();
    }
});