//负责“星标排最前 + 按预算排队”的规矩
export function sortClients(list,sortOrder){
  return [...list].sort((a,b)=>{
    if(Boolean(a.isStarred)!==Boolean(b.isStarred)){
      return a.isStarred?-1:1;
    }
    if(sortOrder==='desc'){
      const numA=parseFloat(a.budget)||0;
      const numB=parseFloat(b.budget)||0;
      return numB - numA;
    }
    return 0;
  });
}

// 负责“画星星 + 点亮/取消 + 和后面的名字并排摆好
export default function StarButton({client,clients,setClients,children}){
  const handleToggle=()=>{
    setClients(clients.map(c=>c.id===client.id?{...c,isStarred:!c.isStarred}:c));
  };

  return  (
  <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
    <button onClick={handleToggle} style={{background:'transparent',border:'none',cursor:'pointer',fontSize:'16px',padding:0,color:client.isStarred?'#f59e0b':'#d1d5db'}}>
      {client.isStarred?'★' : '☆'}
    </button>
    {children}
  </div>);
}