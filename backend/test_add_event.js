const axios = require('axios');
const FormData = require('form-data');

async function testAddEvent() {
  const form = new FormData();
  form.append('eventName', 'Live Standup Comedy Special');
  form.append('eventDate', '2026-09-15');
  form.append('venue', 'Comedy County Club');
  form.append('city', 'Mumbai');
  form.append('ticketPrice', '499');
  form.append('eventTime', '19:00:00');
  form.append('ticketing_url', 'https://example.com');
  // optional fields omitted

  try {
    const resp = await axios.post('http://localhost:5000/api/events', form, {
      headers: form.getHeaders()
    });
    console.log('Response:', resp.data);
  } catch (err) {
    if (err.response) {
      console.error('Error status:', err.response.status);
      console.error('Error data:', err.response.data);
    } else {
      console.error('Error:', err.message);
    }
  }
}

testAddEvent();
