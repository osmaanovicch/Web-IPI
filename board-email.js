const emailDialog = document.getElementById("emailDialog");
const recipient = document.getElementById("recipient");

document.getElementById("emailBtn").addEventListener("click", () => emailDialog.showModal());
document.getElementById("cancelEmail").addEventListener("click", () => emailDialog.close());
document.getElementById("emailForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const address = encodeURIComponent(recipient.value.trim()).replace(/%40/g, "@");
  const subject = encodeURIComponent(event.currentTarget.dataset.subject);
  emailDialog.close();
  window.location.href = "mailto:" + address + "?subject=" + subject;
});
