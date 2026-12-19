import { useState } from "react";

export default function note({client,onClose,onAddNote,onDeleteNote}){
  const [noteText,setNoteText]=useState('');

  const handleSubmit=e=>{
    e.preventDefault();
    if(!noteText.trim())return;
    onAddNote(noteText.trim());
    setNoteText('');
  };

return (
  <div style={{position:'fixed',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,0.4)',display:'flex',justifyContent:'center',alignItems:'center',zIndex:'999'}}>
    <div style={{backgroundColor:'#fff',width:'480px',maxWidth:'90%',borderRadius:'10px',padding:'24px',boxShadow:'0 10px 25px rgba(0,0,0,0.15)'}}>

      {/* 标题栏 */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'16px',borderBottom:'1px solid #e5e7eb',paddingBottom:'12px'}}>
        <div>
          <div style={{fontSize:'16px',fontWeight:'bold',color:'#111827',}}>{client.name}的跟进记录</div>
          <div style={{fontSize:'12px',marginTop:'2px',color:'#6b7280'}}>{client.company}</div>
        </div>
        <button onClick={onClose} style={{background:'transparent',border:'none',fontSize:'20px',color:'#9ca3af',cursor:'pointer'}}>×</button>
      </div>

      {/*新增跟进输入框*/}
      <form onSubmit={handleSubmit} style={{display:'flex',gap:'8px',marginBottom:'16px'}}>
        <input type="text" placeholder="记一笔最新的跟进情况..." value={noteText} onChange={e=>setNoteText(e.target.value)} style={{flex:1,padding:'6px 12px',border:'1px solid #d1d5db',borderRadius:'6px',fontSize:'14px'}}/>
        <button type='submit' style={{padding:'8px 16px',borderRadius:'6px',border:'none',backgroundColor:'#3b82f6',color:'#fff',fontWeight:'bold',cursor:'pointer',fontSize:'14px'}}>Add</button>
      </form>

      {/*历史记录表 */}
      <div style={{maxHeight:'300px',overflowY:'auto',display:'flex',flexDirection:'column',gap:'10px'}}>
        {(client.notes&&client.notes.length>0)?client.notes.map(note=>(
          <div key={note.id} style={{backgroundColor:'#f9fafb',border:'1px solid #e5e7eb',borderRadius:'6px',padding:'10px 12px'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'4px'}}>
              <span style={{fontSize:'12px',color:'#9ca3af'}}>{note.date}</span>
              <button onClick={()=>onDeleteNote(note.id)} style={{background:'transparent',border:'none',color:'#ef4444',cursor:'pointer',fontSize:'12px'}}>Delete</button>
            </div>
            <div style={{fontSize:'14px',color:'#1f2937',whiteSpace:'pre-wrap'}}>{note.text}</div>
          </div>
        )):<div style={{textAlign:'center',color:'#9ca3af',padding:'24px 0',fontSize:'14px'}}>还没有跟进记录</div>}
      </div>

    </div>
  </div>
);  //return 结束

}  //出口函数结束