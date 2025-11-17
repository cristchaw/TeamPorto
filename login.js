const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");
const forgotModal = document.getElementById("forgotModal");
const loginBtn = document.getElementById("loginBtn");
const orderMenu = document.getElementById("orderMenu");

// open
loginBtn.onclick = () => { loginModal.style.display = "flex"; };

function showLogin() {
  registerModal.style.display = "none";
  forgotModal.style.display = "none";
  loginModal.style.display = "flex";
}

function showRegister() {
  loginModal.style.display = "none";
  forgotModal.style.display = "none";
  registerModal.style.display = "flex";
}

function showForgot() {
  loginModal.style.display = "none";
  registerModal.style.display = "none";
  forgotModal.style.display = "flex";
}

// register
function doRegister() {
  let email = document.getElementById("regEmail").value;
  let pass = document.getElementById("regPass").value;

  if (email === "" || pass === "") return alert("Fill all the data!");

  if (localStorage.getItem(email))
    return alert("Email already regist!");

  localStorage.setItem(email, pass);
  alert("Registration Success! Please login.");
  showLogin();
}

// login
function doLogin() {
  let email = document.getElementById("loginEmail").value;
  let pass = document.getElementById("loginPass").value;

  let storedPass = localStorage.getItem(email);

  if (storedPass === null) return alert("Account can't be found!");
  if (storedPass !== pass) return alert("Password Incorrect!");

  // save
  localStorage.setItem("loggedIn", email);

  alert("Login Success!");
  loginModal.style.display = "none";
  loginBtn.style.display = "none";
  orderMenu.style.display = "block";
}

// password
function doForgot() {
  let email = document.getElementById("forgotEmail").value;

  if (!localStorage.getItem(email))
    return alert("Email not registered yet!");

  alert("Your password: " + localStorage.getItem(email));
  showLogin();
}

window.onload = () => {
  let user = localStorage.getItem("loggedIn");
  if (user) {
    loginBtn.style.display = "none";
    orderMenu.style.display = "block";
  }
};
