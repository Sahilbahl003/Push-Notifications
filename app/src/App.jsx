import { useEffect, useState } from 'react'
import { messaging } from './firebase';
import { getToken } from 'firebase/messaging';
import './App.css'

function App() {
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('Requesting notification permission...');
 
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
        setMessage('Notification token generated.');
      } else if (permission === 'denied') {
        setMessage('You denied notifications.');
        console.log('Unable to get permission to notify.');
      } else {
        setMessage('Notification permission was dismissed.');
      }
    } catch (error) {
      console.error('Error while getting notification token:', error);
      setMessage('Could not generate notification token. Check the console.');
    }
  }


  useEffect(()=>{
    requestPermission();
  },[])
  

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
    </main>
  )
}

export default App
