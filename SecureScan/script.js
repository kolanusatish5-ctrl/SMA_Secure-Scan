// SecureScan demo interactions. No APK is executed, uploaded, or inspected.
const apkInput = document.getElementById('apkInput');
const dropZone = document.getElementById('dropZone');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const scanButton = document.getElementById('scanButton');
const removeFile = document.getElementById('removeFile');
const emptyState = document.getElementById('emptyState');
const scanProgress = document.getElementById('scanProgress');
const resultContent = document.getElementById('resultContent');
let selectedFile = null;
let scanTimer = null;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function selectFile(file) {
  if (!file) return;
  // Validate the extension for the demo flow only. This is not a security check.
  if (!file.name.toLowerCase().endsWith('.apk')) {
    alert('Please choose a file with the .apk extension. This check does not verify file safety.');
    return;
  }
  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = formatBytes(file.size);
  filePreview.hidden = false;
  scanButton.disabled = false;
  emptyState.hidden = false;
  scanProgress.hidden = true;
  resultContent.hidden = true;
}

apkInput.addEventListener('change', event => selectFile(event.target.files[0]));
['dragenter', 'dragover'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault(); dropZone.classList.add('drag-over');
}));
['dragleave', 'drop'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault(); dropZone.classList.remove('drag-over');
}));
dropZone.addEventListener('drop', event => selectFile(event.dataTransfer.files[0]));

function clearSelection() {
  selectedFile = null;
  apkInput.value = '';
  filePreview.hidden = true;
  scanButton.disabled = true;
  scanProgress.hidden = true;
  resultContent.hidden = true;
  emptyState.hidden = false;
  if (scanTimer) clearInterval(scanTimer);
}
removeFile.addEventListener('click', clearSelection);

scanButton.addEventListener('click', () => {
  if (!selectedFile) return;
  scanButton.disabled = true;
  emptyState.hidden = true;
  resultContent.hidden = true;
  scanProgress.hidden = false;
  let progress = 0;
  const status = document.getElementById('scanStatus');
  const percent = document.getElementById('progressPercent');
  const fill = document.getElementById('progressFill');
  const detail = document.getElementById('progressDetail');
  const stages = [
    [12, 'Reading file details…', 'Displaying basic local file metadata'],
    [35, 'Preparing report layout…', 'No APK contents are being inspected'],
    [62, 'Running visual simulation…', 'No antivirus signatures are being checked'],
    [88, 'Finalizing demo report…', 'Generating illustrative sample data'],
    [100, 'Demonstration complete', 'This is not a real malware scan']
  ];
  let stageIndex = 0;
  scanTimer = setInterval(() => {
    progress = Math.min(progress + Math.floor(Math.random() * 7) + 4, 100);
    while (stageIndex < stages.length - 1 && progress >= stages[stageIndex][0]) stageIndex++;
    status.textContent = stages[stageIndex][1];
    detail.textContent = stages[stageIndex][2];
    percent.textContent = `${progress}%`;
    fill.style.width = `${progress}%`;
    if (progress >= 100) {
      clearInterval(scanTimer);
      setTimeout(showDemoResult, 450);
    }
  }, 170);
});

function showDemoResult() {
  scanProgress.hidden = true;
  resultContent.hidden = false;
  const name = selectedFile ? selectedFile.name : 'sample.apk';
  const size = selectedFile ? formatBytes(selectedFile.size) : '—';
  // Deterministic illustrative variation based on file size, not file contents or filename.
  // It must never be interpreted as an assessment of the uploaded APK.
  const demoTypes = [
    {score: 92, level: 'SAFE', title: 'Illustrative low-risk layout', desc: 'Example presentation only', issues: 'Not assessed', text: 'No security checks were performed. This example simply demonstrates how a low-risk report might look.' , cls: ''},
    {score: 68, level: 'SUSPICIOUS', title: 'Illustrative caution layout', desc: 'Example presentation only', issues: 'Not assessed', text: 'No suspicious behavior was detected because no behavior analysis took place. A real review would require permission and code analysis.', cls: 'suspicious'},
    {score: 24, level: 'HIGH RISK', title: 'Illustrative warning layout', desc: 'Example presentation only', issues: 'Not assessed', text: 'This warning state is sample UI content only. It does not mean the uploaded APK is dangerous.', cls: 'high'}
  ];
  const sample = demoTypes[Math.floor(Math.random() * demoTypes.length)];
  document.getElementById('resultAppName').textContent = name;
  document.getElementById('resultFileSize').textContent = size;
  document.getElementById('scoreValue').textContent = sample.score;
  document.getElementById('scoreRing').style.background = `conic-gradient(${sample.cls === 'high' ? '#ff5b68' : sample.cls === 'suspicious' ? '#ffc14d' : '#9bf36b'} ${sample.score}%, #263445 ${sample.score}%)`;
  const banner = document.getElementById('riskBanner');
  banner.className = `risk-banner ${sample.cls}`;
  document.getElementById('riskTitle').textContent = sample.title;
  document.getElementById('riskDescription').textContent = sample.desc;
  document.getElementById('riskBadge').textContent = sample.level;
  document.getElementById('scanResultStatus').textContent = 'Demo only';
  document.getElementById('issueCount').textContent = sample.issues;
  document.getElementById('completedAt').textContent = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  document.getElementById('issueText').textContent = sample.text;
}
document.getElementById('scanAgain').addEventListener('click', () => {
  if (!selectedFile) return;
  resultContent.hidden = true;
  emptyState.hidden = false;
  scanButton.disabled = false;
});

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Animate sample dashboard figures when they enter the viewport.
const counters = document.querySelectorAll('.counter');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting || entry.target.dataset.done) return;
    const el = entry.target;
    el.dataset.done = 'true';
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1300;
    function tick(now) {
      const ratio = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (ratio < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, {threshold: .35});
counters.forEach(counter => counterObserver.observe(counter));
