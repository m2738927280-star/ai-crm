import { useState,useEffect } from "react";

export function useClientSort(){
  const [budgetSort,setBudgetSort]=useState(()=>localStorage.getItem('crm_budgetSort')||'none');
  const [dateSort,setDateSort]=useState(()=>localStorage.getItem('crm_dateSort')||'none');
  const [statusSort,setStatusSort]=useState(()=>localStorage.getItem('crm_statusSort')||'none');

  const [sortPriority,setSortPriority]=useState(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem('crm_sortPriority'));
      if(Array.isArray(saved)&&saved.length>0)return saved;
    }  
    catch{}
    const init=[];
    if(localStorage.getItem('crm_budgetSort')==='desc')init.push('budget');
    if(localStorage.getItem('crm_dateSort')==='asc')init.push('date');
    if(localStorage.getItem('crm_statusSort')==='priority')init.push('status');
    return init;
  });

  const [justAddedId,setJsutAddedId]=useState(null);

  useEffect(()=>{
    localStorage.setItem('crm_budgetSort',budgetSort);
    localStorage.setItem('crm_dateSort',dateSort);
    localStorage.setItem('crm_statusSort',statusSort);
    localStorage.setItem('crm_sortPriority',JSON.stringify(sortPriority));
  },[budgetSort,dateSort,statusSort,sortPriority]);

  const updatePriority=(key,val)=>{
    setSortPriority(prev=>{
      if(val==='none')return prev.filter(k=>k!==key);
      return prev.includes(key)?prev:[...prev,key];
    });
    setJsutAddedId(null);
  };

  const setBudget=val=>{setBudgetSort(val);updatePriority('budget',val);};
  const setDate=val=>{setDateSort(val);updatePriority('date',val);};
  const setStatus=val=>{setStatusSort(val);updatePriority('status',val);};

  const applySort=list=>{
    const statusRank={'following up':1,'potential client':2,'closed-won':3};

    return [...list].sort((a,b)=>{
      // 刚新增的客户临时置顶
      if(a.id===justAddedId)return -1;
      if(b.id===justAddedId)return 1;

      // 星标
      if(Boolean(a.isStarred)!==Boolean(b.isStarred))return a.isStarred?-1:1;

      for(const key of sortPriority){

        if(key==='budget'&&budgetSort==='desc'){
          const diff=(parseFloat(b.budget)||0) - (parseFloat(a.budget)||0);
          if(diff!==0)return diff;}

        if(key==='date'&&dateSort==='asc'){
          if(a.NextContact&&b.NextContact&&a.NextContact!==b.NextContact){
            return a.NextContact<b.NextContact?-1:1;}
          if(Boolean(a.NextContact)!==Boolean(b.NextContact))return a.NextContact?-1:1;}

        if(key==='status'&&statusSort==='priority'){
          const diff=(statusRank[a.status]||9) - (statusRank[b.status]||9);
          if(diff!==0)return diff;}

      }
      return 0;
    });
  };
  return {budgetSort,dateSort,statusSort,setBudget,setDate,setStatus,pinNewClient:setJsutAddedId,applySort};
}


export default function SortHeader({sort}){
  const selectStyle={padding:"2px 6px",borderRadius:'4px',border:'1px solid #d1d5db',fontSize:'12px',color:'#374151',backgroundColor:'#fff',cursor:'pointer'};

  return (
    <thead>
      <tr style={{borderBottom:'2px solid #e5e7eb',color:'#6b7280',fontSize:'14px'}}>
        <th style={{padding:'12px'}}>Client Name</th>
        <th style={{padding:'12px'}}>Client Company</th>

        <th style={{padding:'12px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
            <span>Client Budget</span>
            <select value={sort.budgetSort} onChange={e=>sort.setBudget(e.target.value)} style={selectStyle}>
              <option value='none'>Default Sort</option>
              <option value='desc'>High to Low</option>
            </select>
          </div>
        </th>

        <th style={{padding:'12px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
            <span>Next Contact</span>
            <select value={sort.dateSort} onChange={e=>sort.setDate(e.target.value)} style={selectStyle}>
              <option value='none'>Default Sort</option>
              <option value='asc'>Early to Late</option>
            </select>
          </div>
        </th>

        <th style={{padding:'12px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
            <span>Status</span>
            <select value={sort.statusSort} onChange={e=>sort.setStatus(e.target.value)} style={selectStyle}>
              <option value='none'>Default Sort</option>
              <option value='priority'>{'Follow > Potential > Won'}</option>
            </select>
          </div>
        </th>

        <th style={{padding:'12px'}}>Action</th>
      </tr>
    </thead>);
}
