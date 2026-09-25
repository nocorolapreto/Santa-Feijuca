const form = document.getElementById("registration-form");
const submitButton = document.getElementById("submit-button");
const loadingLabel = document.getElementById("loading-label");
const errorMessage = document.getElementById("error-message");
const successPanel = document.getElementById("success-panel");
const newRegistrationButton = document.getElementById("new-registration-button");
const vehicleType = document.getElementById("tipo_veiculo");
const modelInput = document.getElementById("modelo_veiculo");
const motoModelLabel = document.getElementById("modelo-label-moto");
const carroModelLabel = document.getElementById("modelo-label-carro");

let sdkReady = false;

function updateVehicleModelField() {
  const isCar = vehicleType.value === "Carro";
  carroModelLabel.classList.toggle("is-hidden", !isCar);
  motoModelLabel.classList.toggle("is-hidden", isCar);
  modelInput.placeholder = isCar ? "Ex.: Fiat Fiorino" : "Ex.: Honda CG 160";
}

function setSubmitting(isSubmitting) {
  submitButton.disabled = isSubmitting;
  submitButton.classList.toggle("opacity-60", isSubmitting);
  submitButton.classList.toggle("cursor-not-allowed", isSubmitting);
  loadingLabel.classList.toggle("is-hidden", !isSubmitting);
}

function showError() {
  errorMessage.classList.remove("is-hidden");
}

function clearError() {
  errorMessage.classList.add("is-hidden");
}

const dataHandler = {
  onDataChanged() {
    // Inscrições são privadas e não são exibidas neste formulário.
  }
};

async function initializeSheet() {
  const result = await window.dataSdk.init(dataHandler);
  sdkReady = result.isOk;

  if (!result.isOk) {
    showError();
  }
}

vehicleType.addEventListener("change", updateVehicleModelField);

form.addEventListener("submit", async function(event) {
  event.preventDefault();
  clearError();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  if (!sdkReady) {
    showError();
    return;
  }

  setSubmitting(true);

  const fields = new FormData(form);
  const result = await window.dataSdk.create({
    nome: fields.get("nome").trim(),
    email: fields.get("email").trim(),
    telefone: fields.get("telefone").trim(),
    cidade: fields.get("cidade").trim(),
    bairro: fields.get("bairro").trim(),
    tipo_veiculo: fields.get("tipo_veiculo"),
    modelo_veiculo: fields.get("modelo_veiculo").trim(),
    placa: fields.get("placa").trim().toUpperCase(),
    cnh_categoria: fields.get("cnh_categoria"),
    experiencia: fields.get("experiencia").trim(),
    observacoes: fields.get("observacoes").trim(),
    data_inscricao: new Date().toISOString()
  });

  setSubmitting(false);

  if (result.isOk) {
    form.classList.add("is-hidden");
    successPanel.classList.remove("is-hidden");
  } else {
    showError();
  }
});

newRegistrationButton.addEventListener("click", function() {
  form.reset();
  updateVehicleModelField();
  clearError();
  successPanel.classList.add("is-hidden");
  form.classList.remove("is-hidden");
  document.getElementById("nome").focus();
});

document.addEventListener("DOMContentLoaded", function() {
  lucide.createIcons();
  updateVehicleModelField();
  initializeSheet();
});
