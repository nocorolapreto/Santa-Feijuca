const form = document.getElementById('partner-form');
const submitButton = document.getElementById('submit-button');
const validationMessage = document.getElementById('validation-message');
const errorView = document.getElementById('error-view');
const formView = document.getElementById('form-view');
const successView = document.getElementById('success-view');
let sdkReady = false;

const handler = {
  onDataChanged() {
    // Este formulário é privado: nenhuma solicitação é exibida no navegador.
  }
};

async function initialiseStorage() {
  const result = await window.dataSdk.init(handler);
  sdkReady = result.isOk;
  if (!result.isOk) {
    errorView.classList.remove('hidden');
  }
}

form.addEventListener('submit', async function(event) {
  event.preventDefault();
  validationMessage.classList.add('hidden');
  errorView.classList.add('hidden');

  if (!form.checkValidity()) {
    validationMessage.classList.remove('hidden');
    form.reportValidity();
    return;
  }

  if (!sdkReady) {
    errorView.classList.remove('hidden');
    return;
  }

  submitButton.disabled = true;
  const result = await window.dataSdk.create({});

  if (result.isOk) {
    formView.classList.add('hidden');
    successView.classList.remove('hidden');
    lucide.createIcons();
  } else {
    errorView.classList.remove('hidden');
    submitButton.disabled = false;
  }
});

document.addEventListener('DOMContentLoaded', function() {
  lucide.createIcons();
  initialiseStorage();
});
