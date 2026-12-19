import { useState } from "react";

export function useClientFilter(){
  const [selectedStatuses,setSelectedStatuses]=useState(['following up','potential client']);
  const [needContact,setNeedContact]=useState(false);
  const [contactedToday,setContactedToday]=useState(false);

  const today=new Date().toLocaleDateString('en-CA');

  const isNeedContact=c=>c.status!=='closed-won'&&Boolean(c.NextContact)&&c.NextContact<=today;
  const isContactedToday=c=>(c.notes||[]).some(n=>new Date(n.id).toLocaleDateString('en-CA')===today);

  const toggleStatus=status=>{
    setSelectedStatuses(prev=>
      prev.includes(status)?prev.filter(s=>s!==status):[...prev,status]
    );
  };

  const applyFilter=(list,searchText)=>{
    return list.filter(client=>{
      const matchSearch=client.name.includes(searchText)||client.company.includes(searchText);

      const matchStatus=selectedStatuses.length===0||selectedStatuses.includes(client.status);
      const matchNeed=!needContact||isNeedContact(client);
      const matchContacted=!contactedToday||isContactedToday(client);
      return matchSearch&&matchStatus&&matchNeed&&matchContacted;
    });
  };

  return {
    selectedStatuses,toggleStatus,needContact,toggleNeedContact:()=>setNeedContact(v=>!v),contactedToday,
    toggleContactedToday:()=>setContactedToday(v=>!v),isNeedContact,isContactedToday,applyFilter
  };
}


export default function FilterBar({filter,clients}){
  const getBtnStyle=(active,activeColor)=>({
    padding:'6px 12px',borderRadius:'6px',cursor:'pointer',fontSize:'13px', 
    border:active?`1px solid ${activeColor}`:`1px solid #d1d5db`, 
    fontWeight:active?'bold':'normal',
    backgroundColor:active?activeColor:'#fff',
    color:active?'#fff':"#374151"
  });

  const statuses=['following up','potential client','closed-won'];

  return (
    <div style={{display:'flex',gap:'8px',marginLeft:'16px',flexWrap:'wrap'}}>
      {statuses.map(status=>{
        const count=clients.filter(c=>c.status===status).length;
        const active=filter.selectedStatuses.includes(status);
        return (
          <button key={status} onClick={()=>filter.toggleStatus(status)} style={getBtnStyle(active,'#3b82f6')}>
            {status}({count})
          </button>
        );
      })}

      <button onClick={filter.toggleNeedContact} style={getBtnStyle(filter.needContact,'#dc2626')}>
        Contact Today({clients.filter(filter.isNeedContact).length})
      </button>

      <button onClick={filter.toggleContactedToday} style={getBtnStyle(filter.contactedToday,'#16a34a')}>
        Contacted Today({clients.filter(filter.isContactedToday).length})
      </button>
    </div>
  );
}