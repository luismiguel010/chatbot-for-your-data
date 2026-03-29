import os
import base64
import tempfile
from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import worker  # import the worker module

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Create uploads directory if it doesn't exist
os.makedirs("uploads", exist_ok=True)


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")


@app.route("/process-document", methods=["POST"])
def process_document_route():
    data = request.json
    file_data = data.get("fileData")

    if not file_data:
        return jsonify({"botResponse": "No file data received."}), 400

    # The frontend sends the file as a base64 data URL
    # Format: "data:application/pdf;base64,<base64_data>"
    header, encoded = file_data.split(",", 1)
    binary_data = base64.b64decode(encoded)

    # Save to a temporary file
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf", dir="uploads")
    tmp.write(binary_data)
    tmp.close()

    # Process the document
    worker.process_document(tmp.name)

    return jsonify({"botResponse": "Document processed successfully. You can now ask questions about it."})


@app.route("/process-message", methods=["POST"])
def process_message_route():
    data = request.json
    user_message = data.get("userMessage", "")

    if not user_message:
        return jsonify({"botResponse": "Please enter a message."}), 400

    bot_response = worker.process_prompt(user_message)

    return jsonify({"botResponse": bot_response})


if __name__ == "__main__":
    app.run(debug=True, port=8000, host="0.0.0.0")
