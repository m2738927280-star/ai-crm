import { useState,useEffect } from "react";
import { sumExactBudgets } from "./exactTool";

import ClientList from "./ClientList";
import AIKnowledge from "./AIKnowledge";

const initialClients=[
  {id:1,name:'John',company:'ABC company',budget:'15w dollars',status:'following up'},
  {id:2,name:'Anna',company:'zbot company',budget:'50w dollars',status:'closed-won'},
  {id:3,name:'George',company:'R company',budget:'8w dollars',status:'potential client'},
  {id:4,name:'Ivaca',company:'远景教育咨询',budget:'22w dollars',status:'following up'},
  {id:5,name:'Jack',company:'封顶物流股份',budget:'35w dollars',status:'closed-won'}
];

export default function App() {
  const [activeTab, setActiveTab] = useState('clients');
  const [role,setRole]=useState('manager');
  const [clients,setClients]=useState(()=>{
    const saved=localStorage.getItem('my_crm_clients');
    return  saved?JSON.parse(saved):initialClients;
  });

  useEffect(()=>{
    localStorage.setItem('my_crm_clients',JSON.stringify(clients));
  },[clients]);

  // 实时统计各状态客户人数
  const totalCount=clients.length;
  const closedCount=clients.filter(c=>c.status==='closed-won').length;
  const followingCount=clients.filter(c=>c.status==='following up').length;
  const potentialCount=clients.filter(c=>c.status==='potential client').length;

  // 已成交客户预算总金额
  const closedBudget=sumExactBudgets(clients.filter(c=>c.status==='closed-won'));

  const getPercent=count=>{
    if(totalCount===0)return 0;
    return Math.round((count/totalCount)*100);
  };

  const statusStats=[
    {label:'closed-won',count:closedCount,percent:getPercent(closedCount),color:'#16a34a'},
    {label:'following up',count:followingCount,percent:getPercent(followingCount),color:'#3b82f6'},
    {label:'potential client',count:potentialCount,percent:getPercent(potentialCount),color:'#9ca3af'}
  ];

  // 成交率
  const winRate=totalCount>0?Math.round((closedCount/totalCount)*100):0;

  const menuItems = [
    { id: 'dashboard', label: 'data overview' },
    { id: 'clients', label: 'client manage' },
    { id: 'knowledge', label: 'AI knowledgeBase' },
  ];

  const currentTitle = menuItems.find(item => item.id === activeTab)?.label;

  return (
    <div style={{display:'flex', height: '100vh', width: '100vw'}}>
      <aside style={{
        width: '220px',
        backgroundColor: '#1e293b',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 12px'
      }}>
        <div style={{marginBottom:'32px'}}>
          <div style={{fontSize:'20px',fontWeight:'bold',color:'#fff'}}>
            HM Softplants
          </div>
          <div style={{fontSize:'13px',color:'#9ca3af',marginTop:'6px'}}>
            Enterprise Custom Software
          </div>
        </div>

        <nav style={{ marginTop: '20px', flex: 1 }}>
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '12px 16px',
                marginBottom: '8px',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '15px',
                backgroundColor: activeTab === item.id ? '#3b82f6' : 'transparent',
                color: activeTab === item.id ? '#fff' : '#cbd5e1',
              }}>
              {item.label}
            </button>
          ))}
        </nav>

          {/* 经理/员工身份切换 */}
        <div style={{borderTop:'1px solid #374151',paddingTop:'16px'}}>
          <div style={{fontSize:'16px',color:'#cbd5e1'}}>
            Your role:
          </div>

          <div style={{fontSize:'20px',fontWeight:'bold',color:'#fff',marginTop:'6px',marginBottom:'10px',textAlign:'center'}}>
            {role==='manager'?'Sales Manager':'Regular Staff'}
          </div>

          <button onClick={()=>setRole(role==='manager'?'staff':'manager')} style={{
            display:'block',
            margin:'0 auto',
            padding:'6px 14px',
            borderRadius:'6px',
            border:'1px solid #475569',
            background:'#334155',
            color:'#f8fafc',
            cursor:'pointer',
            fontSize:'16px'}}>
            Switch to {role==='manager'?'staff':'manager'}
          </button>

            <div style={{fontSize:'16px',color:'#cbd5e1',marginTop:'14px',textAlign:'center'}}>
            Enterprise Solutions Dept.
          </div>
        </div>

      </aside>

            {/* 顶部标题栏 */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{
          height: '60px',
          backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb', display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          fontSize: '18px',
          fontWeight: 'bold',
        }}>
          {currentTitle}
        </header>

            {/* 中间内容区 */}
        <section style={{
          flex: 1,
          padding: '24px',
          overflow: 'auto',
        }}>
          {activeTab === 'dashboard' && (
            <div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'20px'}}>

              <div style={{background:'#fff',padding:'24px',borderRadius:'8px',borderLeft:'4px solid #3b82f6'}}>
                <div style={{color:'#6b7280',fontSize:'14px',}}>Total Clients</div>
                <div style={{color:'#111827',fontSize:'32px',fontWeight:'bold',marginTop:'8px'}}>{totalCount}</div>
              </div>
              
              <div style={{background:'#fff',padding:'24px',borderRadius:'8px',borderLeft:'4px solid #16a34a',}}>
                <div style={{color:'#6b7280',fontSize:'14px',}}>Closed-Won</div>
                <div style={{fontSize:'32px',fontWeight:'bold',marginTop:'8px',color:'#16a34a'}}>{closedCount}</div>
              </div>

              <div style={{background:'#fff',padding:'24px',borderRadius:'8px',borderLeft:'4px solid #2563eb'}}>
                <div style={{color:'#6b7281',fontSize:'14px'}}>Following Up</div>
                <div style={{color:'#2563ec',fontSize:'32px',fontWeight:'bold',marginTop:'8px'}}>{followingCount}</div>
              </div>

              <div style={{background:'#fff',padding:'24px',borderRadius:'8px',borderLeft:'4px solid #6b7280'}}>
                <div style={{color:'#6b7272',fontSize:'14px',}}>Potential Clients</div>
                <div style={{color:'#374155',fontSize:'32px',fontWeight:'bold',marginTop:'8px'}}>{potentialCount}</div>
              </div>
            </div> 
            
            
            <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'20px',marginTop:'20px'}}>
              {/* 总收入卡片 */}
              <div style={{background:'#fff',padding:'24px',borderRadius:'8px',borderTop:'4px solid #16a34a'}}>
                <div style={{color:'#6b7280',fontSize:'14px',}}>Closed-Won Revenue</div>
                <div style={{color:'#16a34a',fontSize:'32px',fontWeight:'bold',marginTop:'8px'}}>
                  {closedBudget}w dollars
                </div>
              </div>

              {/* 成交率 */}
              <div style={{background:'#fff',padding:'24px',borderRadius:"8px",borderTop:'4px solid #3b82f6'}}>
                <div style={{color:'#6b7280',fontSize:'14px',}}>Win Rate</div>
                <div style={{color:'#111827',fontSize:'32px',fontWeight:'bold',marginTop:'8px',}}>{winRate}%</div>
             
              {/* 进度条*/}
                <div style={{width:'100%',height:'8px',backgroundColor:'#e5e7eb',borderRadius:'4px',marginTop:'12px',     overflow:'hidden'}}>
                  <div style={{width:`${winRate}%`,height:'100%',backgroundColor:'#3b82f6',transition:'width 0.3s'}}></div>
                </div> 
              </div>
            </div>

            <div style={{background:'#fff',padding:'24px',borderRadius:'8px',marginTop:'20px',
              boxShadow:'0 1px 3px rgba(0,0,0,0.05)'}}>
              <h3 style={{textAlign:'center',margin:'0 0 20px 0',fontSize:'20px',color:'#1f2937'}}>
                已成交、跟进、潜在客户占比（共{totalCount}位）
              </h3>

              <div style={{display:'flex',flexDirection:'column',gap:'16px',maxWidth:'600px',margin:'0 auto'}}>
                { statusStats.map(item=>(
                  <div key={item.label} style={{backgroundColor:'#f9fafb',border:'1px solid #e5e7eb',borderRadius:'8px',padding:'16px'}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px',fontSize:'14px',color:'#374151'}}>
                        <span style={{fontWeight:'500'}}>{item.label}</span>
                        <span style={{fontWeight:'bold',color:item.color}}>{item.count}位({item.percent}%)</span>
                      </div>

                      

                      <div style={{width:'100%',height:'10px',backgroundColor:'#e5e7eb',borderRadius:'5px',overflow:'hidden'}}>
                        <div style={{width:`${item.percent}%`,height:'100%',backgroundColor:item.color,borderRadius:'5px',transition:'width 0.3s ease'}}/>
                      </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {activeTab==='clients'&&<ClientList role={role} clients={clients} setClients={setClients}/>}
        {activeTab==='knowledge'&&<AIKnowledge clients={clients} closedBudget={closedBudget}/>}
        </section>
      </main>
    </div>
  );
}