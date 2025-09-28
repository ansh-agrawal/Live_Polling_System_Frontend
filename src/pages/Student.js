import React, { useEffect, useState } from 'react';
import { socket } from '../socket';

function ResultBars({ results }){
  const total = results.reduce((s,r)=>s+r.count,0) || 0;
  return (
    <div>
      {results.map((r,i)=>{
        const pct = total ? Math.round((r.count/total)*100) : 0;
        return (
          <div key={i} style={{marginTop:8}}>
            <div style={{display:'flex',justifyContent:'space-between'}}><div style={{fontWeight:700}}>{r.option}</div><div className="small">{r.count} • {pct}%</div></div>
            <div className="bar"><div className="bar-fill" style={{width: pct + '%'}}>{pct ? pct+'%' : ''}</div></div>
          </div>
        )
      })}
    </div>
  )
}

export default function Student({ pollId, goHome }){
  const [poll, setPoll] = useState(pollId || '');
  const [name, setName] = useState('');
  const [joined, setJoined] = useState(false);
  const [currentQ, setCurrentQ] = useState(null);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(()=>{
    socket.on('question_started', ({question})=>{
      setCurrentQ(question); setResults(null); setSelected(null);
      setRemaining(question.timerSec || 60);
      const iv = setInterval(()=> setRemaining(r=>{ if(r<=1){ clearInterval(iv); return 0 } return r-1 }), 1000);
    });
    socket.on('question_ended', ({questionId, results})=>{ setResults(results); setCurrentQ(null); setRemaining(0); });
    socket.on('connect', ()=>console.log('connected as student'));
    return ()=>{ socket.off('question_started'); socket.off('question_ended'); socket.off('connect'); }
  },[]);

  const join = ()=>{
    if(!poll || !name) return alert('Enter poll id and name');
    socket.emit('student_join', { pollId: poll, name }, (res)=>{
      if(res.ok){ setJoined(true); alert('Joined poll: ' + res.pollTitle);
        fetch(`http://localhost:4000/poll/${poll}`).then(r=>r.json()).then(data=>{
          if(data.currentQuestionIndex !== -1){
            const q = data.questions[data.currentQuestionIndex];
            setCurrentQ({ id:q.id, text:q.text, options:q.options, timerSec:q.timerSec });
            setRemaining(q.timerSec || 60);
          }
        }).catch(()=>{});
      } else alert(res.error);
    });
  };

  const submit = ()=>{
    if(!currentQ) return alert('No active question');
    if(selected === null) return alert('Select an option');
    socket.emit('submit_answer', { pollId: poll, questionId: currentQ.id, optionIndex: selected }, (res)=>{
      if(res.ok){ alert('Answer submitted'); } else alert(res.error);
    });
  };

  return (
    <div className="student-center">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h2>Student</h2>
        <button className="btn secondary" onClick={goHome}>Back</button>
      </div>

      {!joined && <div className="card" style={{marginTop:14}}>
        <input className="input" placeholder="Poll ID" value={poll} onChange={e=>setPoll(e.target.value)} />
        <input className="input" placeholder="Your name (unique per tab)" value={name} onChange={e=>setName(e.target.value)} />
        <div style={{height:8}} />
        <button className="btn" onClick={join}>Join Poll</button>
      </div>}

      {joined && <div style={{marginTop:14}} className="card question-box">
        {!currentQ && !results && <div className="small">Waiting for question...</div>}
        {currentQ && (
          <div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{fontSize:18,fontWeight:700}}>{currentQ.text}</div>
              <div className="timer">{remaining}s</div>
            </div>
            <div style={{marginTop:12}}>
              {currentQ.options.map((o,i)=>(
                <div key={i} className="option" onClick={()=>setSelected(i)} style={{borderColor: selected===i ? 'rgba(59,130,246,0.18)' : undefined}}>
                  <input type="radio" name="opt" checked={selected===i} readOnly />
                  <div>{o}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:12,display:'flex',gap:8}}>
              <button className="btn" onClick={submit}>Submit</button>
            </div>
          </div>
        )}

        {results && (
          <div>
            <h3>Results</h3>
            <ResultBars results={results} />
          </div>
        )}
      </div>}
    </div>
  );
}
