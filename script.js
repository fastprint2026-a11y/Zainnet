const API_URL = "https://crypto-api-zain.onrender.com/screener" // ganti dengan URL backend kamu
const coinTable = document.querySelector("#coinTable tbody")
const modal = document.getElementById("modal")
const modalTitle = document.getElementById("modalTitle")
const finalSignal = document.getElementById("finalSignal")
const detailTable = document.querySelector("#detailTable tbody")
const btnClose = document.getElementById("btnClose")
const btnKeterangan = document.getElementById("btnKeterangan")
const reasonsBox = document.getElementById("reasonsBox")
const reasonsList = document.getElementById("reasonsList")
const confidenceLevel = document.getElementById("confidenceLevel")
const manualRefresh = document.getElementById("manualRefresh")

let currentData = []

// === Fetch Data ===
async function fetchData() {
  try {
    const res = await fetch(API_URL)
    const data = await res.json()
    currentData = data
    renderTable(data)
  } catch (err) {
    console.error("Gagal ambil data:", err)
  }
}

// === Render Tabel ===
function renderTable(data) {
  coinTable.innerHTML = ""
  data.forEach((c, i) => {
    const row = document.createElement("tr")
    row.className = "border-t border-gray-700"
    row.innerHTML = `
      <td class="p-2">${c.symbol}</td>
      <td class="p-2">${c.volume.toLocaleString()}</td>
      <td class="p-2 font-bold ${c.finalSignal.includes("LONG") ? "text-green-400" : c.finalSignal.includes("SHORT") ? "text-red-400" : "text-gray-400"}">${c.finalSignal}</td>
      <td class="p-2">
        <button class="bg-blue-500 hover:bg-blue-600 px-3 py-1 rounded-lg text-sm" onclick="openDetail(${i})">Lihat</button>
      </td>
    `
    coinTable.appendChild(row)
  })
}

// === Modal Detail ===
function openDetail(index) {
  const coin = currentData[index]
  modalTitle.textContent = `Detail Analisa: ${coin.symbol}`
  finalSignal.innerHTML = `Final Signal: <span class="${coin.finalSignal.includes("LONG") ? "text-green-400" : coin.finalSignal.includes("SHORT") ? "text-red-400" : "text-gray-400"}">${coin.finalSignal}</span>`

  detailTable.innerHTML = ""
  let totalScore = 0
  let reasonItems = []

  for (const [tf, data] of Object.entries(coin.analysis)) {
    const entry = data.harga
    let stoploss = null
    let takeprofit = null

    if (data.signal.includes("LONG")) {
      stoploss = entry * 0.99
      takeprofit = entry + (entry - stoploss) * 3
    } else if (data.signal.includes("SHORT")) {
      stoploss = entry * 1.01
      takeprofit = entry - (stoploss - entry) * 3
    }

    const row = document.createElement("tr")
    row.className = "border-t border-gray-600"
    row.innerHTML = `
      <td class="p-2">${tf}</td>
      <td class="p-2 ${data.signal.includes("LONG") ? "text-green-400" : data.signal.includes("SHORT") ? "text-red-400" : "text-gray-400"}">${data.signal}</td>
      <td class="p-2">$${entry.toFixed(2)}</td>
      <td class="p-2 text-sm">
        ${stoploss && takeprofit ? `
          ?? Entry: $${entry.toFixed(2)} <br>
          ? SL: $${stoploss.toFixed(2)} <br>
          ? TP: $${takeprofit.toFixed(2)} <br>
          ?? Rasio: 1:3
        ` : "-"}
      </td>
    `
    detailTable.appendChild(row)

    data.reasons.forEach(r => reasonItems.push(`<li><strong>${tf}</strong>: ${r}</li>`))
    totalScore += data.score
  }

  reasonsList.innerHTML = reasonItems.join("")
  confidenceLevel.textContent = `Level Keyakinan: ${Math.min(10, totalScore)}/10`

  reasonsBox.classList.add("hidden")
  modal.classList.remove("hidden")
}

// === Tutup Modal ===
btnClose.addEventListener("click", () => modal.classList.add("hidden"))

// === Toggle Keterangan ===
btnKeterangan.addEventListener("click", () => {
  reasonsBox.classList.toggle("hidden")
})

// === Manual Refresh ===
manualRefresh.addEventListener("click", fetchData)

// === Auto Refresh setiap 5 menit ===
setInterval(fetchData, 300000)

// === Load awal ===
fetchData()
