export default function DailyBanner({clients}){
  const today=new Date().toLocaleDateString('en-CA');
  const thisMonth=today.slice(0,7);

  const needContactCount=clients.filter(
    c=>c.status!=='closed-won'&&c.NextContact&&c.NextContact<=today
  ).length;

  const contactedTodayCount=clients.filter(c=>
  (c.notes||[]).some(n=>new Date(n.id).toLocaleDateString('en-CA')===today)
  ).length;

  const pendingBudget=clients.filter(c=>c.status!=='closed-won')
    .reduce((sum,c)=>sum+(parseFloat(c.budget)||0),0);

    const monthClosedBudget=clients.filter(c=>c.status==='closed-won'&&(!c.closedDate||c.closedDate.startsWith(thisMonth))).reduce((sum,c)=>sum+(parseFloat(c.budget)||0),0);

    const numStyle={
      color:'#991b1b',fontWeight:'bold',fontSize:'18px',borderBottom:'2px solid #991b1b',padding:'0 6px',margin:'0 2px'
    };

    return (
      <div style={{backgroundColor:'#fef2f2',border:'1px solid #fecaca',borderRadius:'8px',padding:'12px 16px',marginBottom:'16px',fontSize:'15px',color:'#374151',lineHeight:'1.8'}}>
        今天还需联系<span style={numStyle}>{needContactCount}</span>位客户，
        今天已联系<span style={numStyle}>{contactedTodayCount}</span>位客户，
        待成交总预算为<span style={numStyle}>{Number(pendingBudget)}</span>万美金，
        已签约<span style={numStyle}>{Number(monthClosedBudget)}</span>万美金，
        继续加油喔！
      </div>
    );
}