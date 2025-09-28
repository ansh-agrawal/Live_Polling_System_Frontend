import React, { useState } from 'react';

export default function Home({ onChoose, onSetPollId }){
  const [pollId, setPollId] = useState('');
  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h1 style={{margin:0}}>Create live polls & get instant feedback</h1>
        <div style={{textAlign:'right', color:'#6b7280'}}>Intervue • SDE Intern</div>
      </div>
      <div style={{height:18}} />
      <div className="home-grid">
        <div className="card persona">
          <h2>I'm a Teacher</h2>
          <p>Create polls, start questions & view live results.</p>
          <button className="btn" onClick={()=>onChoose('teacher')}>Go to Teacher Panel</button>
        </div>
        <div className="card persona">
          <h2>I'm a Student</h2>
          <p>Join with Poll ID and answer live questions.</p>
          <input className="input" placeholder="Enter Poll ID" value={pollId} onChange={e=>setPollId(e.target.value)} />
          <div style={{height:12}} />
          <button className="btn secondary" onClick={()=>{ if(pollId.trim()){ onSetPollId(pollId.trim()); onChoose('student'); } else alert('Enter poll id') }}>Join Poll</button>
        </div>
      </div>
    </div>
  );
}
