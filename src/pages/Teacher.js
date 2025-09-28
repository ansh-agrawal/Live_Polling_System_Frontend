import React, { useEffect, useState } from 'react';
import { socket } from '../socket';

export default function Teacher({ pollId, goHome }){
  const [localPollId, setLocalPollId] = useState(pollId);
  const [title, setTitle] = useState('Class Poll');
  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [newQ, setNewQ] = useState({ text:'', options:'Option A,Option B', timerSec:60 });
  const [currentQuestion, setCurrentQuestion] = useState(null);

  useEffect(()=>{
    socket.on('students_updated', ({students})=> setStudents(students));
    socket.on('question_started', ({question})=> setCurrentQuestion(question));
    socket.on('question_ended', ({questionId, results})=> { setCurrentQuestion(null); alert('Results:\n' + results.map(r=>r.option+': '+r.count).join('\n')); });
    socket.on('questions_updated', ({questions})=> setQuestions(questions));
    return ()=>{ socket.off('students_updated'); socket.off('question_started'); socket.off('question_ended'); socket.off('questions_updated'); }
  },[]);

  const createPoll = ()=>{
    socket.emit('create_poll', { title }, (res)=>{
      if(res.ok){ setLocalPollId(res.pollId); alert('Poll created: ' + res.pollId); }
    });
  };

  const addQuestion = ()=>{
    if(!localPollId){ alert('Create poll first'); return;}
    const opts = newQ.options.split(',').map(s=>s.trim()).filter(Boolean);
    socket.emit('add_question', { pollId: localPollId, text: newQ.text, options: opts, timerSec: Number(newQ.timerSec) }, (res)=>{
      if(res.ok){
        setQuestions(prev=>[...prev, {id:res.questionId, text:newQ.text, options:opts, timerSec:newQ.timerSec}]);
        setNewQ({ text:'', options:'Option A,Option B', timerSec:60 });
      } else alert(res.error);
    });
  };

  const startQuestion = (q)=>{
    socket.emit('start_question', { pollId: localPollId, questionId: q.id }, (res)=>{ if(res.ok) console.log('started'); else alert(res.error); });
  };

  const endQuestion = ()=>{
    if(!localPollId || !currentQuestion) return alert('No active question');
    socket.emit('end_question', { pollId: localPollId, questionId: currentQuestion.id }, (res)=>{ if(res.ok) console.log('ended'); });
  };

  const removeStudent = (id)=>{
    socket.emit('remove_student', { pollId: localPollId, studentId: id }, (res)=>{ if(res.ok) alert('Removed'); else alert(res.error); });
  };

  return (
    <div className="teacher-wrap">
      <div className="sidebar card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div><b>Poll ID:</b> <div style={{wordBreak:'break-all'}}>{localPollId || '(not created)'}</div></div>
          <div><button className="btn secondary" onClick={goHome}>Back</button></div>
        </div>
        <div style={{height:12}} />
        <div><input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Poll title" /><div style={{height:8}} /><button className="btn" onClick={createPoll}>Create Poll</button></div>
        <div style={{height:14}} />
        <h4 style={{margin:'8px 0'}}>Students ({students.length})</h4>
        <div className="students-list">
          {students.map(s=>( <div className="student-item" key={s.id}><div>{s.name}</div><div><button className="btn secondary" onClick={()=>removeStudent(s.id)}>Remove</button></div></div> ))}
        </div>
        <div style={{height:10}} />
        <div className="small" style={{color:'#6b7280'}}>Tip: Add questions on the right panel and click Start to begin.</div>
      </div>

      <div className="card">
        <h3>Questions</h3>
        <div style={{display:'flex',gap:12}}>
          <input className="input" placeholder="Question text" value={newQ.text} onChange={e=>setNewQ({...newQ,text:e.target.value})} />
          <input className="input" placeholder="Options comma separated" value={newQ.options} onChange={e=>setNewQ({...newQ,options:e.target.value})} />
          <input className="input" type="number" style={{width:120}} value={newQ.timerSec} onChange={e=>setNewQ({...newQ,timerSec:e.target.value})} />
          <button className="btn" onClick={addQuestion}>Add</button>
        </div>

        <div style={{marginTop:18}}>
          {questions.length===0 && <div className="small">No questions yet.</div>}
          {questions.map(q=>(
            <div key={q.id} style={{padding:12,borderRadius:10,border:'1px solid #f1f5f9',marginBottom:10,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{flex:1}}>
                <div style={{fontWeight:700}}>{q.text}</div>
                <div className="small">Options: {q.options.join(', ')} • {q.timerSec}s</div>
              </div>
              <div style={{display:'flex',gap:8}}>
                <button className="btn" onClick={()=>startQuestion(q)}>Start</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{marginTop:16}}>
          <h4>Live</h4>
          <div className="card" style={{padding:12}}>
            <div><b>Active question:</b> {currentQuestion ? currentQuestion.text : 'None'}</div>
            <div style={{height:8}} />
            <div style={{display:'flex',gap:8}}>
              <button className="btn secondary" onClick={endQuestion}>End Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
