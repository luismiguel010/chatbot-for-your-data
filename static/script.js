const baseUrl = "";
let lightMode = true;
let isFirstMessage = true;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Clean user input
const cleanTextInput = (value) => {
  return value
    .trim()
    .replace(/[\n\t]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>&;]/g, "");
};

// Scroll chat to bottom
const scrollToBottom = () => {
  const messageList = document.getElementById("message-list");
  messageList.scrollTop = messageList.scrollHeight;
};

// Show loading animation
async function showBotLoadingAnimation() {
  await sleep(200);
  $(".loading-animation").show();
  document.getElementById("send-button").disabled = true;
  scrollToBottom();
}

// Hide loading animation
function hideBotLoadingAnimation() {
  $(".loading-animation").hide();
  if (!isFirstMessage) {
    document.getElementById("send-button").disabled = false;
  }
}

// Send message to backend
const processUserMessage = async (userMessage) => {
  let response = await fetch(baseUrl + "/process-message", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ userMessage: userMessage }),
  });
  response = await response.json();
  return response;
};

// Send document to backend
const processDocument = async (fileData) => {
  let response = await fetch(baseUrl + "/process-document", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ fileData: fileData }),
  });
  response = await response.json();
  return response;
};

// Display user message
const populateUserMessage = (userMessage) => {
  $("#message-input").val("");
  $("#message-list").append(
    `<div class='message-line my-text'><div class='message-box my-text${
      !lightMode ? " dark" : ""
    }'><div class='me'>${userMessage}</div></div></div>`
  );
  scrollToBottom();
};

// Display bot response
const populateBotResponse = async (userMessage) => {
  await showBotLoadingAnimation();

  if (isFirstMessage) {
    // First message: show greeting with upload button
    hideBotLoadingAnimation();
    const uploadButtonHtml = `<div class="upload-btn-wrapper"><label for="file-upload"><i class="fas fa-file-upload"></i> Upload a PDF to get started</label></div>`;
    $("#message-list").append(
      `<div class='message-line'><div class='message-box${
        !lightMode ? " dark" : ""
      }'>Hello! I'm your PDF assistant. Upload a PDF document and I'll answer your questions about it.<br>${uploadButtonHtml}</div></div>`
    );
    isFirstMessage = false;
    scrollToBottom();
    return;
  }

  // Regular message: get response from backend
  const response = await processUserMessage(userMessage);
  hideBotLoadingAnimation();

  $("#message-list").append(
    `<div class='message-line'><div class='message-box${
      !lightMode ? " dark" : ""
    }'>${response.botResponse.trim()}</div></div>`
  );
  scrollToBottom();
};

// Initialize: show first bot message
$(document).ready(function () {
  populateBotResponse();
});

// Send message on button click
$("#send-button").click(function () {
  const userMessage = cleanTextInput($("#message-input").val());
  if (userMessage) {
    populateUserMessage(userMessage);
    populateBotResponse(userMessage);
  }
});

// Send message on Enter key
$("#message-input").keypress(function (e) {
  if (e.which === 13) {
    const userMessage = cleanTextInput($(this).val());
    if (userMessage) {
      populateUserMessage(userMessage);
      populateBotResponse(userMessage);
    }
  }
});

// File upload handler
$("#file-upload").on("change", function () {
  const file = this.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function (e) {
    await showBotLoadingAnimation();

    // Show uploading message
    $("#message-list").append(
      `<div class='message-line my-text'><div class='message-box my-text${
        !lightMode ? " dark" : ""
      }'><i class="fas fa-file-pdf"></i> ${file.name}</div></div>`
    );

    const response = await processDocument(e.target.result);
    hideBotLoadingAnimation();

    $("#message-list").append(
      `<div class='message-line'><div class='message-box${
        !lightMode ? " dark" : ""
      }'>${response.botResponse} Now ask me anything about the document!</div></div>`
    );

    // Enable send button after document is processed
    document.getElementById("send-button").disabled = false;
    scrollToBottom();
  };
  reader.readAsDataURL(file);
});

// Reset chat
$("#reset-button").click(function () {
  $("#message-list").empty();
  isFirstMessage = true;
  populateBotResponse();
});

// Light/Dark mode toggle
$("#light-dark-mode-switch").change(function () {
  $("body").toggleClass("dark-mode");
  $(".message-box").toggleClass("dark");
  $(".loading-dots").toggleClass("dark");
  $(".dot").toggleClass("dark-dot");
  lightMode = !lightMode;
});
