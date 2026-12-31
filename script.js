// =====================================================
// EDIT YAHAN SE KARO (VS Code mein)
// Rate badalna ho to neeche price: 300 ko badal do
// WhatsApp number badalna ho to whatsapp wala number badlo
// Photo badalna ho to images/owner.jpg replace kar do
// Logo badalna ho to images/logo.jpg replace kar do
// Address badalna ho to address wali line badlo
// =====================================================
const CONFIG = {
  whatsapp: "916392497016",
  googleSheetUrl: "https://script.google.com/macros/s/AKfycbxeRmGzGZkhoPzfv0jgc08mHuG-DslIKo2e1njNQ4UtjYbiypbZFMcUgM7YlZwtq0WO/exec", // Google Sheet Apps Script URL yahan daalein // 91 + 6392497016
  homeCharge: 100,
  address: "Badhaiyaveer, Near Income Tax Office, Sultanpur",
  tests: [
    {name:"CBC (Complete Blood Count)", price:300},
    {name:"LFT (Liver Function Test)", price:500},
    {name:"KFT (Kidney Function Test)", price:300},
    {name:"Lipid Profile", price:550},
    {name:"ESR", price:100},
    {name:"RA Factor", price:300},
    {name:"CRP", price:450},
    {name:"Calcium", price:200},
    {name:"Sodium", price:200},
    {name:"Potassium", price:200},
    {name:"Uric Acid", price:150},
    {name:"Thyroid Profile (T3, T4, TSH)", price:450},
    {name:"Iron Profile", price:600},
    {name:"RBS (Blood Sugar)", price:50},
    {name:"HbA1c", price:550},
    {name:"Widal", price:150},
    {name:"MP by Card (Malaria)", price:200},
    {name:"Vitamin D", price:950},
    {name:"Vitamin B12", price:900},
    {name:"Total IgE", price:950},
    {name:"Dengue", price:850},
    {name:"Urine R/M", price:150},
    {name:"Urine Culture", price:550},
    {name:"Sputum for AFB", price:300},
    {name:"Anti CCP", price:1350},
    {name:"HLA B27", price:1950},
    {name:"Typhoid Card", price:200},
    {name:"HIV", price:300},
    {name:"HCV", price:300},
    {name:"HBsAg", price:250},
    {name:"VDRL", price:250},
    {name:"HB (Haemoglobin)", price:100}
  ]
};

let lang = "en";
const grid = document.getElementById("testGrid");
const select = document.getElementById("testSelect");

const selectedTests = new Set();
window.toggleTest = function(i, checked){
  if(checked) selectedTests.add(i); else selectedTests.delete(i);
  document.querySelectorAll(`input[data-test-index="${i}"]`).forEach(c=>c.checked=checked);
  updateSummary();
};
window.bookTest = function(i){
  selectedTests.add(i);
  document.querySelectorAll(`input[data-test-index="${i}"]`).forEach(c=>c.checked=true);
  document.getElementById('book').scrollIntoView({behavior:'smooth'});
  updateSummary();
};
function renderTests(filter=""){
  grid.innerHTML=""; select.innerHTML="";
  CONFIG.tests.forEach((t,i)=>{
    const label=document.createElement("label");
    label.style.cssText="display:flex;justify-content:space-between;gap:10px;align-items:center;cursor:pointer";
    label.innerHTML=`<span><input type="checkbox" data-test-index="${i}" ${selectedTests.has(i)?"checked":""} onchange="toggleTest(${i},this.checked)"> ${t.name}</span><strong>₹${t.price}</strong>`;
    select.appendChild(label);
    if(t.name.toLowerCase().includes(filter.toLowerCase())){
      const d=document.createElement("div"); d.className="card";
      d.innerHTML=`<h3>${t.name}</h3><div class="price">₹${t.price}</div><label style="display:block;margin:8px 0"><input type="checkbox" data-test-index="${i}" ${selectedTests.has(i)?"checked":""} onchange="toggleTest(${i},this.checked)"> Select</label><button type="button" class="btn small" onclick="bookTest(${i})">Book</button>`;
      grid.appendChild(d);
    }
  });
}
function selectedList(){
  return [...selectedTests].sort((a,b)=>a-b).map(i=>CONFIG.tests[i]);
}
function updateSummary(){
  const list=selectedList();
  const place=document.querySelector('input[name=place]:checked').value;
  const subtotal=list.reduce((s,t)=>s+t.price,0);
  const total=subtotal+(place==="Ghar par"&&list.length?CONFIG.homeCharge:0);
  document.getElementById("summary").innerHTML=list.length
    ? list.map(t=>`${t.name}: ₹${t.price}`).join("<br>") + `<br>${place}${place==="Ghar par"?" + ₹"+CONFIG.homeCharge:""}<br><strong>Total: ₹${total}</strong>`
    : "Koi test select nahi kiya — upar se tick karo.";
}
document.getElementById("search").addEventListener("input",e=>renderTests(e.target.value));
document.querySelectorAll('input[name=place]').forEach(r=>r.addEventListener("change",updateSummary));

document.getElementById("bookForm").addEventListener("submit",e=>{
  e.preventDefault();
  const f=new FormData(e.target); const list=selectedList();
  if(!list.length){ alert(lang==="en" ? "Please select at least one test" : "Kam se kam ek test select karo"); return; }
  const testNames=list.map(t=>`${t.name} (Rs ${t.price})`).join(", ");
  const place=f.get("place"); const total=list.reduce((s,t)=>s+t.price,0)+(place==="Ghar par"?CONFIG.homeCharge:0);
  const msg=`New Booking - Vyas Diagnostic Centre%0AName: ${encodeURIComponent(f.get("name"))}%0AMobile: ${f.get("mobile")}%0ATests: ${encodeURIComponent(testNames)}%0ADate: ${f.get("date")}%0ATime: ${encodeURIComponent(f.get("slot"))}%0APlace: ${encodeURIComponent(place)}%0AAddress: ${encodeURIComponent(f.get("address")||"-")}%0ATotal: Rs ${total}`;
  if (CONFIG.googleSheetUrl) {
    fetch(CONFIG.googleSheetUrl, {method:"POST", mode:"no-cors", headers:{"Content-Type":"text/plain"}, body: JSON.stringify({name:f.get("name"), mobile:f.get("mobile"), address:f.get("address"), test:testNames, place, total, time:f.get("slot")})}).catch(()=>{});
  }
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${msg}`,"_blank");
});

document.getElementById("langToggle").addEventListener("click",()=>{
  lang = lang==="en" ? "hi" : "en";
  document.querySelectorAll("[data-en]").forEach(el=>el.textContent=el.dataset[lang]);
});

renderTests(); updateSummary();

// Owner / Patient portal
const OWNER_PASSWORD = "vyas123"; // Owner password yahan badlein
let ownerLoggedIn = false;
document.getElementById("ownerForm").addEventListener("submit", e => {
  e.preventDefault();
  const pw = new FormData(e.target).get("password");
  if (pw === OWNER_PASSWORD) {
    ownerLoggedIn = true;
    document.getElementById("ownerForm").style.display = "none";
    document.getElementById("ownerPanel").style.display = "block"; renderOwnerReports();
  } else {
    alert(lang === "en" ? "Wrong password" : "Galat password hai");
  }
});
document.getElementById("ownerLogout").addEventListener("click", () => {
  ownerLoggedIn = false;
  document.getElementById("ownerPanel").style.display = "none";
  document.getElementById("ownerForm").style.display = "";
  document.getElementById("ownerForm").reset();
});
document.getElementById("uploadForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!ownerLoggedIn) return;
  const f = new FormData(e.target);
  const file = f.get("report");
  const send = (dataUrl) => {
    fetch(CONFIG.googleSheetUrl, {method:"POST", headers:{"Content-Type":"text/plain"}, body: JSON.stringify({
      action:"uploadReport", password:OWNER_PASSWORD, name:f.get("name"), mobile:f.get("mobile"),
      pin:f.get("pin"), test:f.get("test"), fileData:dataUrl || "", fileName:file && file.name ? file.name : "report.jpg",
      fileType:file && file.type ? file.type : "image/jpeg"
    })}).then(r => r.json()).then(res => {
      alert(res.ok ? (lang === "en" ? "Report uploaded successfully" : "Report upload ho gayi") : "Error: " + (res.error || ""));
      if (res.ok) { e.target.reset(); renderOwnerReports(); }
    }).catch(() => alert(lang === "en" ? "Upload failed, try again" : "Upload nahi hua, dobara try karo"));
  };
  if (file && file.size) { const reader = new FileReader(); reader.onload = () => send(reader.result); reader.readAsDataURL(file); }
  else send("");
});
document.getElementById("patientForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const box = document.getElementById("patientReports");
  box.innerHTML = `<p>${lang === "en" ? "Loading..." : "Report dhundh rahe hain..."}</p>`;
  fetch(`${CONFIG.googleSheetUrl}?mobile=${encodeURIComponent(f.get("mobile"))}&pin=${encodeURIComponent(f.get("pin"))}`)
    .then(r => r.json()).then(res => {
      const reports = res.reports || [];
      box.innerHTML = reports.length
        ? reports.map(r => `<div style="margin:12px 0"><p><strong>${r.test}</strong> — ${new Date(r.date).toLocaleDateString("en-IN")}</p>${r.file ? `<img src="${r.file}" alt="Report" style="max-width:100%;border-radius:12px" onerror="this.style.display='none'"><br><a class="btn small" href="${r.file}" target="_blank">${lang === "en" ? "View / Download Report" : "Report Dekho / Download Karo"}</a>` : ""}</div>`).join("")
        : `<p>${lang === "en" ? "No report found. Please check your number and PIN." : "Koi report nahi mili. Number aur PIN check karein."}</p>`;
    }).catch(() => { box.innerHTML = `<p>${lang === "en" ? "Something went wrong, try again." : "Kuch gadbad hui, dobara try karo."}</p>`; });
});
function renderOwnerReports() {
  const box = document.getElementById("ownerReports");
  box.innerHTML = `<p>${lang === "en" ? "Loading..." : "Reports load ho rahi hain..."}</p>`;
  fetch(`${CONFIG.googleSheetUrl}?action=listReports&password=${encodeURIComponent(OWNER_PASSWORD)}`)
    .then(r => r.json()).then(res => {
      const reports = res.reports || [];
      box.innerHTML = reports.length
        ? reports.map(r => `<p><strong>${r.name}</strong> (${r.mobile}) — ${r.test} — ${new Date(r.date).toLocaleDateString("en-IN")} <button class="btn small outline" type="button" onclick="deleteReport(${r.row})">${lang === "en" ? "Delete" : "Delete Karo"}</button></p>`).join("")
        : `<p>${lang === "en" ? "No reports uploaded yet." : "Abhi koi report upload nahi hui."}</p>`;
    }).catch(() => { box.innerHTML = ""; });
}
window.deleteReport = function(row) {
  if (!ownerLoggedIn) return;
  if (!confirm(lang === "en" ? "Delete this report?" : "Ye report delete kar dein?")) return;
  fetch(CONFIG.googleSheetUrl, {method:"POST", headers:{"Content-Type":"text/plain"}, body: JSON.stringify({action:"deleteReport", password:OWNER_PASSWORD, row})})
    .then(r => r.json()).then(() => renderOwnerReports());
};
