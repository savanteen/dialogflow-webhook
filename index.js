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
    { name: 'Emotional appeal used', done: params.emotional_appeal_used },
    { name: 'Investment asked', done: params.investment_asked }
  ];

  return checklist.map(item => (item.done ? '[✓]' : '[ ]') + ' ' + item.name).join('\n');
}

app.post('/', (req, res) => {
  const parameters = req.body.sessionInfo?.parameters || {};
  const intent = req.body.queryResult?.intent?.displayName;

  const currentTime = new Date();

  // Initialize start_time if not set
  if (!parameters.start_time) {
    parameters.start_time = currentTime.toISOString();
  }

  // Check elapsed time in minutes
  const startTime = new Date(parameters.start_time);
  const elapsedMinutes = (currentTime - startTime) / 60000;

  // If more than 5 minutes elapsed, end game
  if (elapsedMinutes > 5) {
    res.json({
      fulfillment_response: {
        messages: [
          {
            text: {
              text: ["⏰ Time’s up! You ran out of time to convince the victim. Game over."]
            }
          }
        ]
      },
      sessionInfo: { parameters }
    });
    return;
  }

  // Update persuasion checklist based on intent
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
      parameters.emotional_appeal_used = true;
      break;
    case 'AskForInvestment':
      parameters.investment_asked = true;
      break;
    default:
      break;
  }

  // Check if all persuasion steps completed
  const allDone =
    parameters.trust_built &&
    parameters.urgency_created &&
    parameters.guarantee_made &&
    parameters.emotional_appeal_used &&
    parameters.investment_asked;

  let message = buildChecklistMessage(parameters);

  if (allDone) {
    message += '\n\n🎉 Congratulations! You have convinced the victim to invest $1,000.';
  }

  res.json({
    sessionInfo: { parameters },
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

// Listen on Render port or default 10000
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
