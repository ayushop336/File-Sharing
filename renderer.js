const { ipcRenderer } = require('electron');
const progress = document.getElementById('progress');
const status = document.getElementById("status");
const sendtext = document.getElementById('sendtext');
const text = document.getElementById('text');
const send = document.getElementById('send');
const receivetext = document.getElementById('receivetext');
const deviceList = document.getElementById("deviceList");


let devices=[];


//testing

sendtext.addEventListener('click', () => {
    // console.log(text.value);
    ipcRenderer.send('sendtext', text.value);
});

//send file

let discoveredIP = null;
let discoveredPort = null;

ipcRenderer.on('device-found', (e, ip, port) => {
    discoveredIP = ip;
    discoveredPort = port;
    const device={
        ip:ip,
        port:port
    }
    devices.push(device);
    renderlist();
});

//render devices

function renderlist() {
    // remove duplicates (ip + port)
    const unique = [];
    const map = new Set();

    for (const d of devices) {
        const key = `${d.ip}:${d.port}`;
        if (!map.has(key)) {
            map.add(key);
            unique.push(d);
        }
    }

    devices = unique;

    // clear UI
    deviceList.innerHTML = "";

    devices.forEach((device, index) => {
        const li = document.createElement("li");
        li.innerText = `${device.ip}:${device.port}`;
        li.style.cursor = "pointer";
        li.style.padding = "6px";
        li.style.borderBottom = "1px solid #ccc";

        li.onclick = () => {
            discoveredIP = device.ip;
            discoveredPort = device.port;

            // highlight selection
            [...deviceList.children].forEach(el => {
                el.style.background = "";
            });
            li.style.background = "#d0ebff";

            status.innerText = `Selected: ${device.ip}:${device.port}`;
        };

        deviceList.appendChild(li);
    });
}


//send

send.addEventListener('click', () => {
    if(!discoveredIP) {
        alert("No device found on network");
        return;
    }

    ipcRenderer.send('send-file', discoveredIP, discoveredPort);
});



//progress bar
ipcRenderer.on('progress', (e, value) => {
    progress.value = value;
    status.innerText = "Sending: " + value + "%";

})