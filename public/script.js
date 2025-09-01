// Get DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Message ID for the temporary "Thinking..." message
let thinkingMessageId = null;

// Function to append a message to the chat box
function appendMessage(sender, text, messageId = null) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;

  if (messageId) {
    msg.id = messageId;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// Function to update an existing message
function updateMessage(messageId, newText) {
  const msg = document.getElementById(messageId);
  if (msg) {
    msg.textContent = newText;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

// Function to handle the form submission
async function handleFormSubmit(e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Append user's message
  appendMessage('user', userMessage);
  input.value = '';

  // Show temporary "Thinking..." message
  thinkingMessageId = `thinking-${Date.now()}`;
  appendMessage('bot', 'Thinking...', thinkingMessageId);

  try {
    // Send the user's message to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: userMessage }
        ]
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.result;

    if (aiResponse) {
      updateMessage(thinkingMessageId, aiResponse);
    } else {
      updateMessage(thinkingMessageId, 'Sorry, no response received.');
    }

  } catch (error) {
    console.error('Failed to get response from server:', error);
    updateMessage(thinkingMessageId, 'Failed to get response from server.');
  }
}

// Add event listener to the form
form.addEventListener('submit', handleFormSubmit);
