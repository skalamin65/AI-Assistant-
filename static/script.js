/**
 * Wire a form to a Flask endpoint.
 *
 * @param {Object} cfg
 * @param {string} cfg.formId     id of the <form>
 * @param {string} cfg.url        Flask route to POST to
 * @param {string} cfg.loadingId  id of the "processing..." element
 * @param {string} cfg.outputId   id of the element that shows the result
 */
function setupForm({ formId, url, loadingId, outputId }) {
  const form = document.getElementById(formId);
  const loading = document.getElementById(loadingId);
  const output = document.getElementById(outputId);
  const button = form.querySelector("button[type='submit']");

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stop the page from reloading

    // Reset the UI and show the loading state
    output.textContent = "";
    output.classList.remove("error");
    loading.style.display = "block";
    button.disabled = true;

    try {
      const response = await fetch(url, {
        method: "POST",
        body: new FormData(form), // sends fields as request.form on the server
      });

      // Flask returns an HTML error page on a crash, so parse carefully
      let data = null;
      try {
        data = await response.json();
      } catch {
        /* not JSON */
      }

      if (!response.ok) {
        throw new Error(
          (data && (data.error || data.response)) ||
            `Request failed (status ${response.status}).`
        );
      }

      // textContent (not innerHTML) so model output can't inject HTML
      output.textContent = data.response;
    } catch (err) {
      output.classList.add("error");
      output.textContent =
        err instanceof TypeError
          ? "Couldn't reach the server. Check your connection and try again."
          : err.message;
    } finally {
      loading.style.display = "none";
      button.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupForm({
    formId: "askform",
    url: "/ask",
    loadingId: "Ask-loading",
    outputId: "answer",
  });

  setupForm({
    formId: "emailform",
    url: "/summarize",
    loadingId: "summary-loading",
    outputId: "summary",
  });
});