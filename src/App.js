import React, { useState } from 'react';
import Home from './pages/Home';
import Teacher from './pages/Teacher';
import Student from './pages/Student';

export default function App(){
  const [route, setRoute] = useState('home');
  const [pollId, setPollId] = useState(null);
  return (
    <div className="app-frame">
      <header className="topbar">
        <div className="brand">Intervue — Live Polling</div>
      </header>
      <main className="main">
        {route === 'home' && <Home onChoose={(r)=>setRoute(r)} onSetPollId={setPollId} />}
        {route === 'teacher' && <Teacher pollId={pollId} goHome={()=>setRoute('home')} />}
        {route === 'student' && <Student pollId={pollId} goHome={()=>setRoute('home')} />}
      </main>
      <footer className="footer">Built for Intervue assignment • Good luck!</footer>
    </div>
  );
}
