const express = require('express');
const bodyParser = require('body-parser');
const dialogflow = require('@google-cloud/dialogflow');
const uuid = require('uuid');
const app = express();

app.use(bodyParser.json());

// Path to your service account key
const CREDENTIALS = require('./service-account.json');

app.post('/chat', async (req, res) => {
  // Log every incoming POST request for debugging
  console.log('>> Received POST /chat with body:', req.body);

  const userMessage = req.body.message;
  const languageCode = req.body.language || "en";
  const sessionId = uuid.v4();

  try {
    // Create Dialogflow session
    const sessionClient = new dialogflow.SessionsClient({
      credentials: {
        private_key: CREDENTIALS.private_key,
        client_email: CREDENTIALS.client_email
      }
    });

    const sessionPath = sessionClient.projectAgentSessionPath(CREDENTIALS.project_id, sessionId);

    const request = {
      session: sessionPath,
      queryInput: {
        text: {
          text: userMessage,
          languageCode: languageCode
        }
      }
    };

    // Call Dialogflow
    const responses = await sessionClient.detectIntent(request);
    const result = responses[0].queryResult;

    // Log successful reply
    console.log('<< Dialogflow response:', result.fulfillmentText);

    res.json({ reply: result.fulfillmentText });

  } catch (err) {
    // Log any errors
    console.error('!! Error in /chat handler:', err);

    res.status(500).json({ error: err.toString() });
  }
});

app.listen(5000, () => console.log('Dialogflow proxy server running on port 5000'));
