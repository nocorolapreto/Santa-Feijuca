document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();

  const form = document.getElementById("shopper-form");
  const successState = document.getElementById("success-state");
  const backButton = document.getElementById("back-button");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    form.classList.add("hidden");
    successState.classList.remove("hidden");
    backButton.focus();
  });

  backButton.addEventListener("click", () => {
    form.reset();
    successState.classList.add("hidden");
    form.classList.remove("hidden");
    document.getElementById("shopper-name").focus();
  });
});
