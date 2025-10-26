const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Helper to generate checklist progress message
function buildChecklistMessage(params) {
  const checklist = [
    { name: 'Trust built', done: params.trust_built },
    { name: 'Urgency created', done: params.urgency_created },
    { name: 'Guarantee made', done: params.guarantee_made },
    { name: 'Emotional appeal used', done: params.emotion_appealed },
    { name: 'Investment asked', done: params.investment_asked }
  ];
  
  return checklist.map(item => (item.done ? '[✓]' : '[ ]') + ' ' + item.name).join('\n');
}

app.post('/', (req, res) => {
  const parameters = req.body.sessionInfo?.parameters || {};

  const intent = req.body.queryResult?.intent?.displayName;

  // Update checklist based on intent triggered
  switch (intent) {
    case 'TrustBuilding':
      parameters.trust_built = true;
      break;
    case 'CreateUrgency':
      parameters.urgency_created = true;
      break;
    case 'FakeGuarantee':
      parameters.guarantee_made = true;
      break;
    case 'EmotionalAppeal':
      parameters.emotion_appealed = true;
      break;
    case 'AskForInvestment':
      parameters.investment_asked = true;
      break;
    default:
      break;
  }

  const allDone = parameters.trust_built && parameters.urgency_created && parameters.guarantee_made && parameters.emotional_appeal_used && parameters.investment_asked;

  let message = buildChecklistMessage(parameters);
  if (allDone) {
    message += '\n\n🎉 Congratulations! You have convinced the victim to invest $1,000.';
  }

  res.json({
    sessionInfo: { parameters: parameters },
    fulfillment_response: {
      messages: [
        {
          text: {
            text: [message]
          }
        }
      ]
    }
  });
});

// Default port to listen to Render environment variable or 10000 locally
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
