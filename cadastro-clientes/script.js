const form = document.getElementById('cadastro-form');
const submitButton = document.getElementById('submit-button');
const successMessage = document.getElementById('success-message');
const errorMessage = document.getElementById('error-message');
let sdkReady = false;

function setMessage(type) {
  successMessage.classList.toggle('hidden', type !== 'success');
  errorMessage.classList.toggle('hidden', type !== 'error');
}

function setFieldError(fieldName, message) {
  const field = document.getElementById(fieldName);
  const error = document.getElementById(fieldName + '-error');
  error.textContent = message;
  error.classList.toggle('hidden', !message);
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateForm() {
  const nome = document.getElementById('nome').value.trim();
  const telefone = document.getElementById('telefone').value.replace(/\D/g, '');
  const email = document.getElementById('email').value.trim();
  const endereco = document.getElementById('endereco').value.trim();
  let valid = true;

  setFieldError('nome', nome ? '' : 'Informe o nome completo.');
  setFieldError('telefone', telefone.length >= 10 ? '' : 'Informe um telefone válido.');
  setFieldError('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Informe um e-mail válido.');
  setFieldError('endereco', endereco ? '' : 'Informe o endereço.');

  if (!nome || telefone.length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !endereco) {
    valid = false;
  }

  return valid;
}

function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
  if (digits.length <= 10) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 6) + '-' + digits.slice(6);
  return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
}

document.getElementById('telefone').addEventListener('input', function () {
  this.value = formatPhone(this.value);
});

form.addEventListener('submit', async function (event) {
  event.preventDefault();
  setMessage('');

  if (!validateForm()) {
    return;
  }

  if (!sdkReady) {
    setMessage('error');
    return;
  }

  submitButton.disabled = true;

  const result = await window.dataSdk.create({
    nome: document.getElementById('nome').value.trim(),
    telefone: document.getElementById('telefone').value.trim(),
    email: document.getElementById('email').value.trim(),
    endereco: document.getElementById('endereco').value.trim()
  });

  submitButton.disabled = false;

  if (result.isOk) {
    form.reset();
    setMessage('success');
  } else {
    setMessage('error');
  }
});

async function initializeSheet() {
  const handler = {
    onDataChanged() {
      // Este formulário é somente para envio; não exibe dados cadastrados.
    }
  };

  const result = await window.dataSdk.init(handler);
  sdkReady = result.isOk;

  if (!result.isOk) {
    setMessage('error');
  }
}

document.addEventListener('DOMContentLoaded', function () {
  lucide.createIcons();
  initializeSheet();
});
