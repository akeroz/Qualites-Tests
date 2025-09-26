function query(selector) {
	return document.querySelector(selector);
}

function showError(id, message) {
	const el = query(`#${id}`);
	if (el) el.textContent = message || "";
}

function validateEmail(email) {
	return /\S+@\S+\.\S+/.test(email);
}

function saveUserLocally(user) {
	const key = "signupUsers";
	const existing = JSON.parse(localStorage.getItem(key) || "[]");
	existing.push(user);
	localStorage.setItem(key, JSON.stringify(existing));
}

function handleSubmit(event) {
	event.preventDefault();

	const usernameInput = query('#username');
	const emailInput = query('#email');
	const passwordInput = query('#password');
	const success = query('#success-message');

	let valid = true;

	// Username
	if (!usernameInput.value.trim()) {
		showError('username-error', "Le nom d'utilisateur est requis.");
		valid = false;
	} else {
		showError('username-error', "");
	}

	// Email
	if (!emailInput.value.trim()) {
		showError('email-error', "L'email est requis.");
		valid = false;
	} else if (!validateEmail(emailInput.value.trim())) {
		showError('email-error', "L'email n'est pas valide.");
		valid = false;
	} else {
		showError('email-error', "");
	}

	// Password
	if (!passwordInput.value) {
		showError('password-error', "Le mot de passe est requis.");
		valid = false;
	} else if (passwordInput.value.length < 6) {
		showError('password-error', "Au moins 6 caractères.");
		valid = false;
	} else {
		showError('password-error', "");
	}

	if (!valid) {
		if (success) success.hidden = true;
		return;
	}

	// Save locally to simulate account creation
	saveUserLocally({
		username: usernameInput.value.trim(),
		email: emailInput.value.trim(),
		password: passwordInput.value
	});

	if (success) {
		// Ensure the element becomes visible in all browsers
		success.hidden = false;
		success.removeAttribute('hidden');
		success.textContent = "Compte créé avec succès.";
	}
	(event.target).reset();
}

document.addEventListener('DOMContentLoaded', () => {
	const form = query('#signup-form');
	if (form) {
		form.addEventListener('submit', handleSubmit);
	}
});


