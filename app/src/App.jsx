import { useEffect, useState } from 'react'
import { messaging } from './firebase';
import { getToken, onMessage } from 'firebase/messaging';
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('Requesting notification permission...');
  const [sendTitle, setSendTitle] = useState('Test notification');
  const [sendBody, setSendBody] = useState('This notification came from the backend server.');
  const [sendStatus, setSendStatus] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function saveTokenToBackend(generatedToken) {
    const response = await fetch(`${API_URL}/api/notifications/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token: generatedToken,
        userAgent: navigator.userAgent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Backend rejected the notification token');
    }
  }

  async function sendNotification(event) {
    event.preventDefault();
    setIsSending(true);
    setSendStatus('Sending notification from server...');

    try {
      const response = await fetch(`${API_URL}/api/notifications/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: sendTitle,
          body: sendBody,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || 'Backend could not send notification');
      }

      if (result.successCount === 0 && result.errors?.length) {
        setSendStatus(`Server sent 0 notifications: ${result.errors[0].code}`);
      } else {
        setSendStatus(
          `Sent from server. Success: ${result.successCount}, Failed: ${result.failureCount}`
        );
      }
    } catch (error) {
      console.error('Error while sending notification:', error);
      setSendStatus(error.message || 'Could not send notification.');
    } finally {
      setIsSending(false);
    }
  }
 
  async function requestPermission() {
    try {
      console.log('Requesting permission...');

      const permission = await Notification.requestPermission();

      if (permission === 'granted') {


        console.log('Notification permission granted.');
        const generatedToken = await getToken(messaging, {
          vapidKey: 'BMMXB32couXrbKnk_xDh7RvjdiXjTPv90w2Ek05o8N-BANhTBGHa5tXRvgUsd0xwORBvCNgOUZQTj5M_V39g3Fo',
        });

        console.log('token generated', generatedToken);
        setToken(generatedToken);
        setMessage('Notification token generated. Saving to backend...');

        await saveTokenToBackend(generatedToken);
        setMessage('Notification token saved.');
      } else if (permission === 'denied') {
        setMessage('You denied notifications.');
        console.log('Unable to get permission to notify.');
      } else {
        setMessage('Notification permission was dismissed.');
      }
    } catch (error) {
      console.error('Error while getting notification token:', error);
      setMessage('Could not finish notification setup. Check the console.');
    }
  }


  useEffect(()=>{
    requestPermission();
  },[])

  useEffect(() => {
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Received foreground message:', payload);

      const title = payload.notification?.title || payload.data?.title || 'Notification';
      const body = payload.notification?.body || payload.data?.body || '';

      setSendStatus(`Received: ${title}`);

      if (Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: payload.notification?.icon || '/icons.svg',
        });
      }
    });

    return unsubscribe;
  }, []);

  

  return (
    <main className="app">
      <h1>Firebase Notification Token</h1>
      <p>{message}</p>

      {token && (
        <section className="token-box">
          <h2>Token</h2>
          <textarea readOnly value={token} />
        </section>
      )}

      <form className="send-box" onSubmit={sendNotification}>
        <h2>Send From Server</h2>
        <label>
          Title
          <input
            value={sendTitle}
            onChange={(event) => setSendTitle(event.target.value)}
            required
          />
        </label>
        <label>
          Body
          <textarea
            value={sendBody}
            onChange={(event) => setSendBody(event.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={isSending}>
          {isSending ? 'Sending...' : 'Send notification'}
        </button>
        {sendStatus && <p>{sendStatus}</p>}
      </form>
    </main>
  )
}

export default App
