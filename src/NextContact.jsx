export default function NextContact({client,clients,setClients,}){
  const today=new Date().toLocaleDateString('en-CA');
  const date=client.NextContact||'';

  const isClosed=client.status==='closed-won';
  const isOverdue=!isClosed&&date&&date<today;
  const isToday=!isClosed&&date&&date===today;

  const handleDateChange=e=>{
    const newDate=e.target.value;
    setClients(clients.map(c=>c.id===client.id?{...c,NextContact:newDate}:c));
  };

  return (
  <div style={{display:'inline-block',position:'relative'}}>

    <input  type="date" value={date} onChange={handleDateChange} style={{width:'205px',padding:'4px 8px',borderRadius:'4px',fontSize:'12px',cursor:'pointer',border:isOverdue?'1px solid #ef4444':isToday?'1px solid #f59e0b':'1px solid #d1d5db',backgroundColor:isOverdue?'#fef2f2':isToday?'#fffbeb':'#fff',color:isOverdue?'#dc2626':isToday?'#d97706':'#374151'}}/>
    
    {(isOverdue||isToday)&&(
      <span style={{position:'absolute',right:'28px',top:'50%',transform:'translateY(-50%)',fontSize:'11px',fontWeight:'bold',color:isOverdue?"#dc2626":'#d97706',pointerEvents:'none'}}>
        {isOverdue?'Overdue':'Contact Today'}
      </span>)}

  </div>);
}