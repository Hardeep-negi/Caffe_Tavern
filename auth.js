const AUTH_API_BASE = "https://caffe-tavern-backend.onrender.com/api/auth";

function setFormMessage(form, text) {
  const message = form.querySelector(".form-message");
  if (message) {
    message.textContent = text;
  }
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const mode = form.dataset.authForm;
  const formData = new FormData(form);

  const payload = {
    email: String(formData.get("email") || "").trim(),
    password: String(formData.get("password") || "")
  };

  if (mode === "signup") {
    payload.name = String(formData.get("name") || "").trim();
    payload.favorite = String(formData.get("favorite") || "").trim();
  }

  if (!payload.email || !payload.password || (mode === "signup" && !payload.name)) {
    setFormMessage(form, "Please fill in all required fields.");
    return;
  }

  const endpoint = mode === "signup" ? "signup" : "login";
  setFormMessage(form, "Please wait...");

  try {
    const response = await fetch(`${AUTH_API_BASE}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      setFormMessage(form, data.message || "Could not complete request.");
      return;
    }

    if (mode === "signup") {
      setFormMessage(form, "Account created successfully. Redirecting to login...");
      form.reset();
      setTimeout(() => {
        window.location.href = "login.html";
      }, 900);
      return;
    }

    localStorage.setItem("brownstone-user", JSON.stringify({
      id: data.user?.id,
      name: data.user?.name,
      email: data.user?.email
    }));
    setFormMessage(form, "Login successful. Redirecting...");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 800);
  } catch {
    setFormMessage(form, "Server is unavailable. Start backend and try again.");
  }
}

function initAuthForms() {
  document.querySelectorAll("[data-auth-form]").forEach((form) => {
    form.addEventListener("submit", handleAuthSubmit);
  });
}

document.addEventListener("DOMContentLoaded", initAuthForms);
