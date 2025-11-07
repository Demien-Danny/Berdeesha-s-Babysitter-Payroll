// Login credentials
const correctUsername = "Berdeesha Danny";
const correctPassword = "1242dexmarn";
const hourlyRate = 3.5;

// State variables
let records = JSON.parse(localStorage.getItem("bbp_records")) || [];
let payments = JSON.parse(localStorage.getItem("bbp_payments")) || [];
let totalPay = 0;
let day = records.length;

// Login function
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorMsg = document.getElementById("login-error");

  if (username === correctUsername && password === correctPassword) {
    document.getElementById("login-section").style.display = "none";
    document.getElementById("payroll-section").style.display = "block";
    errorMsg.textContent = "";
    renderTable();
  } else {
    errorMsg.textContent = "❌ Incorrect username or password.";
  }
}

// Add daily hours
function addEntry() {
  const date = document.getElementById("date").value;
  const hours = parseFloat(document.getElementById("hours").value);

  if (!date || isNaN(hours) || hours <= 0) {
    alert("Please enter a valid date and hours.");
    return;
  }

  // Check if entry exists for this date
  const existingIndex = records.findIndex(r => r.date === date);
  const pay = hours * hourlyRate;

  if (existingIndex !== -1) {
    // Update existing
    totalPay -= records[existingIndex].pay;
    records[existingIndex].hours = hours;
    records[existingIndex].pay = pay;
  } else {
    // New entry
    day++;
    records.push({ day, date, hours, pay });
  }

  totalPay = records.reduce((sum, r) => sum + r.pay, 0);
  localStorage.setItem("bbp_records", JSON.stringify(records));
  renderTable();
  document.getElementById("hours").value = "";
  document.getElementById("date").value = "";
}

// Render the records table
function renderTable() {
  const tbody = document.querySelector("#records tbody");
  tbody.innerHTML = "";

  records.forEach((r, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${r.day}</td>
      <td>${r.date}</td>
      <td>${r.hours.toFixed(2)}</td>
      <td>${r.pay.toFixed(2)}</td>
      <td>
        <button onclick="deleteEntry(${index})">❌</button>
      </td>
    `;
    tbody.appendChild(row);
  });

  document.getElementById("total").textContent = totalPay.toFixed(2);

  // Enable pay button if records exist
  document.getElementById("payBtn").disabled = records.length === 0;
}

// Delete single entry
function deleteEntry(index) {
  if (confirm("Remove this entry?")) {
    totalPay -= records[index].pay;
    records.splice(index, 1);
    localStorage.setItem("bbp_records", JSON.stringify(records));
    renderTable();
  }
}

// Clear all records
function clearAll() {
  if (confirm("Clear all records?")) {
    records = [];
    day = 0;
    totalPay = 0;
    localStorage.setItem("bbp_records", JSON.stringify(records));
    renderTable();
  }
}

// Pay function
function payNow() {
  if (!records.length) return alert("No hours to pay.");

  const paymentDate = new Date().toISOString().split("T")[0];
  payments.push({
    paymentDate,
    records: [...records],
    totalHours: records.reduce((sum, r) => sum + r.hours, 0),
    totalPay
  });

  localStorage.setItem("bbp_payments", JSON.stringify(payments));

  alert(`Payment of K${totalPay.toFixed(2)} completed!`);
  records = [];
  totalPay = 0;
  day = 0;
  localStorage.setItem("bbp_records", JSON.stringify(records));
  renderTable();
}

// Logout
function logout() {
  document.getElementById("payroll-section").style.display = "none";
  document.getElementById("login-section").style.display = "block";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
}

// History view
function showHistory() {
  document.getElementById("history-section").style.display = "block";
  renderHistory(payments);
}

function closeHistory() {
  document.getElementById("history-section").style.display = "none";
}

// Filter history by date range
function filterHistory() {
  const start = document.getElementById("historyStart").value;
  const end = document.getElementById("historyEnd").value;

  if (!start || !end) {
    alert("Select both start and end dates.");
    return;
  }

  const filtered = payments.filter(p => p.paymentDate >= start && p.paymentDate <= end);
  renderHistory(filtered);
}

// Render history table
function renderHistory(list) {
  const tbody = document.querySelector("#historyTable tbody");
  tbody.innerHTML = "";

  list.forEach((p, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${p.paymentDate}</td>
      <td>${p.totalHours.toFixed(2)}</td>
      <td>${p.totalPay.toFixed(2)}</td>
      <td>
        <button onclick="exportSingle(${index})">Export</button>
        <button onclick="deletePayment(${index})">❌</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Delete single payment from history
function deletePayment(index) {
  if (confirm("Delete this payment record?")) {
    payments.splice(index, 1);
    localStorage.setItem("bbp_payments", JSON.stringify(payments));
    renderHistory(payments);
  }
}

// Export single payment to Excel
function exportSingle(index) {
  const data = payments[index].records.map(r => ({
    "Day #": r.day,
    "Date": r.date,
    "Hours Worked": r.hours,
    "Daily Pay (K)": r.pay
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Payment");
  XLSX.writeFile(wb, `Payment_${payments[index].paymentDate}.xlsx`);
}

// Export all payments to Excel
function exportAll() {
  let allData = [];
  payments.forEach((p, i) => {
    p.records.forEach(r => {
      allData.push({
        "Payment #": i + 1,
        "Payment Date": p.paymentDate,
        "Day #": r.day,
        "Date": r.date,
        "Hours Worked": r.hours,
        "Daily Pay (K)": r.pay
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(allData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "All Payments");
  XLSX.writeFile(wb, "Berdeesha_All_Payments.xlsx");
}
