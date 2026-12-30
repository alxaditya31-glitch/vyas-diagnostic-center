// =====================================================
// EDIT YAHAN SE KARO (VS Code mein)
// Rate badalna ho to neeche price: 300 ko badal do
// WhatsApp number badalna ho to whatsapp wala number badlo
// Photo badalna ho to images/owner.jpg replace kar do
// Logo badalna ho to images/logo.jpg replace kar do
// Address badalna ho to address wali line badlo
// =====================================================
const CONFIG = {
  whatsapp: "916392497016", // 91 + 6392497016
  homeCharge: 100,
  address: "Badhaiyaveer, Near Income Tax Office, Sultanpur",
  tests: [
    {name:"CBC (Complete Blood Count)", price:300},
    {name:"LFT (Liver Function Test)", price:300},
    {name:"KFT (Kidney Function Test)", price:300},
    {name:"RBS / FBS (Blood Sugar)", price:300},
    {name:"Thyroid Profile (T3, T4, TSH)", price:300},
    {name:"Hormone Tests", price:300},
    {name:"Lipid Profile", price:300},
    {name:"Cardiac Markers (Troponin, CK-MB)", price:300},
    {name:"Vitamin B12", price:300},
    {name:"Vitamin D", price:300},
    {name:"Urine & Stool Examination", price:300},
    {name:"ECG", price:300}
  ]
};

let lang = "en";
const grid = document.getElementById("testGrid");
const select = document.getElementById("testSelect");

function renderTests(filter=""){
  grid.innerHTML=""; select.innerHTML="";
  CONFIG.tests.forEach((t,i)=>{
    const opt=document.createElement("option"); opt.value=i; opt.textContent=`${t.name} — ₹${t.price}`; select.appendChild(opt);
    if(t.name.toLowerCase().includes(filter.toLowerCase())){
      const d=document.createElement("div"); d.className="card";
      d.innerHTML=`<h3>${t.name}</h3><div class="price">₹${t.price}</div><button class="btn small" onclick="document.getElementById('testSelect').value=${i};document.getElementById('book').scrollIntoView({behavior:'smooth'});updateSummary()">Book</button>`;
      grid.appendChild(d);
    }
  });
}
function updateSummary(){
  const t=CONFIG.tests[select.value||0];
  const place=document.querySelector('input[name=place]:checked').value;
  const total=t.price+(place==="Ghar par"?CONFIG.homeCharge:0);
  document.getElementById("summary").textContent=`${t.name}: ₹${t.price} | ${place}${place==="Ghar par"?" + ₹"+CONFIG.homeCharge:""} | Total: ₹${total}`;
}
document.getElementById("search").addEventListener("input",e=>renderTests(e.target.value));
select.addEventListener("change",updateSummary);
document.querySelectorAll('input[name=place]').forEach(r=>r.addEventListener("change",updateSummary));

document.getElementById("bookForm").addEventListener("submit",e=>{
  e.preventDefault();
  const f=new FormData(e.target); const t=CONFIG.tests[f.get("test")];
  const place=f.get("place"); const total=t.price+(place==="Ghar par"?CONFIG.homeCharge:0);
  const msg=`New Booking - Vyas Diagnostic Centre%0AName: ${encodeURIComponent(f.get("name"))}%0AMobile: ${f.get("mobile")}%0ATest: ${encodeURIComponent(t.name)}%0ADate: ${f.get("date")}%0ATime: ${encodeURIComponent(f.get("slot"))}%0APlace: ${encodeURIComponent(place)}%0AAddress: ${encodeURIComponent(f.get("address")||"-")}%0ATotal: Rs ${total}`;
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
    document.getElementById("ownerPanel").style.display = "block";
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
  const reports = JSON.parse(localStorage.getItem("vdcReports") || "[]");
  reports.push({name:f.get("name"), mobile:f.get("mobile"), pin:f.get("pin"), test:f.get("test"), date:new Date().toLocaleDateString("en-IN")});
  localStorage.setItem("vdcReports", JSON.stringify(reports));
  alert(lang === "en" ? "Report saved successfully" : "Report save ho gayi");
  e.target.reset();
});
document.getElementById("patientForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const reports = JSON.parse(localStorage.getItem("vdcReports") || "[]")
    .filter(r => r.mobile === f.get("mobile") && r.pin === f.get("pin"));
  document.getElementById("patientReports").innerHTML = reports.length
    ? reports.map(r => `<p><strong>${r.test}</strong> — ${r.date}</p>`).join("")
    : `<p>${lang === "en" ? "No report found. Please check your number and PIN." : "Koi report nahi mili. Number aur PIN check karein."}</p>`;
});
