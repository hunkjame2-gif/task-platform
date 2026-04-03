let currentUser = "";
let points = 0;
let level = 1;
let money = 0;

// REGISTER
async function register() {
  let username = document.getElementById("regUser").value;
  let password = document.getElementById("regPass").value;

  let res = await fetch("/register", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ username, password })
  });

  let data = await res.json();
  if (data.success) alert("Registered!");
}

// LOGIN
async function login() {
  let username = document.getElementById("loginUser").value;
  let password = document.getElementById("loginPass").value;

  let res = await fetch("/login", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ username, password })
  });

  let data = await res.json();

  if (!data.success) return alert("Wrong login");

  currentUser = username;
  points = data.points;
  level = data.level;
  money = data.money;

  document.getElementById("login").style.display = "none";
  document.getElementById("app").style.display = "block";

  document.getElementById("user").innerText = "User: " + username;

  updateUI();
  showPage("tasks");
}

// UI
function updateUI() {
  document.getElementById("balance").innerText = "Money: $" + money;
  document.getElementById("level").innerText = "Level: " + level;
}

// NAV
function showPage(page) {
  document.getElementById("homePage").style.display = "none";
  document.getElementById("tasksPage").style.display = "none";
  document.getElementById("profilePage").style.display = "none";

  if (page === "home") document.getElementById("homePage").style.display = "block";

  if (page === "tasks") {
    document.getElementById("tasksPage").style.display = "block";
    loadTasks();
  }

  if (page === "profile") {
    document.getElementById("profilePage").style.display = "block";
    document.getElementById("profileUser").innerText = currentUser;
    document.getElementById("profileMoney").innerText = "Money: $" + money;
  }
}

// SAVE
async function saveData() {
  await fetch("/save", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ username: currentUser, points, level, money })
  });
}

// TASKS
function loadTasks() {
  let tasksDiv = document.getElementById("tasks");
  tasksDiv.innerHTML = "";

  if (level === 2 && points >= 180) {
    addMoney();
    return;
  }

  function createTask(i, reward) {
    let card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>🎥 Video ${i}</h3>
      <div style="height:120px;background:#020617;border-radius:10px;margin-bottom:10px;display:flex;align-items:center;justify-content:center;">
        ▶ Preview
      </div>
      <button>Watch & Earn</button>
    `;

    let btn = card.querySelector("button");

    btn.onclick = function () {
      if (btn.disabled) return;
      btn.disabled = true;
      btn.innerText = "Watching...";

      setTimeout(async () => {
        points += 30;
        money += reward;

        btn.innerText = "✅ Done";

        updateUI();
        await saveData();
        checkLevelUp();
      }, 3000);
    };

    return card;
  }

  if (level === 1) {
    for (let i = 1; i <= 3; i++) {
      tasksDiv.appendChild(createTask(i, 2));
    }
  }

  if (level === 2) {
    for (let i = 1; i <= 3; i++) {
      tasksDiv.appendChild(createTask(i, 3));
    }
  }
}

// LEVEL UP
function checkLevelUp() {
  if (level === 1 && points >= 90) {
    level = 2;
    alert("Level 2 unlocked!");
    loadTasks();
  }
}

// ADD MONEY
function addMoney() {
  let tasksDiv = document.getElementById("tasks");

  tasksDiv.innerHTML = `
    <div class="card">
      <h2>🔒 Locked</h2>

      <p>Deposit to continue</p>

      <p><b>Name:</b>TASKS</p>
      <p><b>Wallet:</b>TP74RzfWHMrXpiomjkzq73z82pyaqSbAF1</p>

      <input type="file" id="proofFile"><br><br>

      <button onclick="uploadProof()">Upload Proof</button>
    </div>
  `;
}

// UPLOAD
async function uploadProof() {
  let file = document.getElementById("proofFile").files[0];
  if (!file) return alert("Select file");

  let formData = new FormData();
  formData.append("proof", file);
  formData.append("username", currentUser);

  let res = await fetch("/upload-proof", {
    method: "POST",
    body: formData
  });

  let data = await res.json();
  if (data.success) alert("Uploaded! Wait for admin");
}

// RESET
async function resetUser() {
  if (!confirm("Reset account?")) return;

  points = 0;
  level = 1;
  money = 0;

  await saveData();
  showPage("tasks");
}

// WITHDRAW
function withdraw() {
  alert("Withdraw requested");
}