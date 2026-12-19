import { useState,useEffect } from "react";

export default function AIKnowledge({clients,closedBudget}){
  const [input,setInput]=useState('');
  const [isLoading,setIsLoading]=useState(false);
  const welcomeMessage={
    id:1,sender:'ai',text:'你好！我是您的企业助手，已连上您的客户名单。您可以直接问我问题。'
  };

  const [messages,setMessages]=useState(()=>{
    const saved=localStorage.getItem('my_crm_ai_messages');
    return saved?JSON.parse(saved):[welcomeMessage];
  });

  useEffect(()=>{
    localStorage.setItem('my_crm_ai_messages',JSON.stringify(messages));
  },[messages]);

  //一键清空全部记录
  const handleClearAll=()=>{
    if(window.confirm('确定要清空所有历史对话吗？')){
      setMessages([welcomeMessage]);
    }
  };

  //删除某一条记录
  const handleDeleteMessage=id=>{
    setMessages(prev=>prev.filter(m=>m.id!==id));
  }

  //快捷按钮和答案一一对应
  const quickActions=[
    {
      label:'目前一共有多少客户？',
      getReply:()=>{
        const closed=clients.filter(c=>c.status==='closed-won').length;
        const following=clients.filter(c=>c.status==='following up').length;
        const potential=clients.filter(c=>c.status==='potential client').length;
        return `目前系统一共有 ${clients.length} 位客户。其中：已成交 ${closed}位，跟进中 ${following} 位，潜在客户 ${potential}位。`;
      }
    },

    {
      label:'已经成交的客户有哪些？',
      getReply:()=>{
        const list=clients.filter(c=>c.status==='closed-won');
        if(list.length===0) return '目前还没有已成交的客户。';
        const names=list.map(c=>`${c.name}(${c.company}，预算 ${c.budget})`).join('；');
        return `目前共有 ${list.length}位已成交客户，分别是：${names}。`;
      }
    },

    {
      label:'正在跟进的客户有哪些？',
      getReply:()=>{
        const list =clients.filter(c=>c.status==='following up');
        if(list.length===0)return '目前没有正在跟进的客户。';
        const names=list.map(c=>`${c.name}(${c.company})`).join('；');
        return `正在跟进的客户有 ${list.length}位：${names}。`;
      }
    },
    
    {
      label:'潜在客户有哪些？',
      getReply:()=>{
        const list=clients.filter(c=>c.status==='potential client');
        if(list.length===0)return '目前没有潜在客户。';
        const names=list.map(c=>`${c.name}(${c.company})`).join('；');
        return `潜在客户有 ${list.length}位：${names}`;
      }
    },

    {
      label:'已成交总金额是多少？',
      getReply:()=>{
        const closedList=clients.filter(c=>c.status==='closed-won');
        return `目前共有 ${closedList.length}位已成交客户，已成交总金额为 ${closedBudget}w dollars。`;
      }
    },

    {
      label:'预算最高的客户是谁？',
      getReply:()=>{
        if(clients.length===0)return '目前系统还没有客户。';
        const sorted=[...clients].sort((a,b)=>(parseFloat(b.budget)||0)-(parseFloat(a.budget)||0));
        const top=sorted[0];
        return `预算最高的客户是 ${top.name} (${top.company}),预算为 ${top.budget},当前状态：${top.status}。`;
      }
    }
  ];

  const handleQuickClick=action=>{
    const userMessage={id:Date.now(),sender:'user',text:action.label};
    setMessages(prev=>[...prev,userMessage]);
    
    setTimeout(()=>{
      const aiMessage={id:Date.now()+1,sender:'ai',text:action.getReply()};
      setMessages(prev=>[...prev,aiMessage]);
    },300);
  };

  const handleSubmit=async(e)=>{
    e.preventDefault();
    const cleanText=input.trim();
    if(!cleanText||isLoading)return;

    const userMessage={id:Date.now(),sender:'user',text:cleanText};
    setMessages(prev=>[...prev,userMessage]);
    setInput('');
    setIsLoading(true);

    const clientSummary=clients.map(c=>`name:${c.name},company:${c.company},budget:${c.budget},status:${c.status}`).join('\n');

    try{
      const response=await fetch('https://api.deepseek.com/chat/completions',{
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'Authorization':'Bearer sk-395b8c3072bd4be9928445bc14f201e6'
        },
        body:JSON.stringify({
          model:'deepseek-chat',
          messages:[
            {role:'system',content:`你是一位专业、干练的企业销售助理。请严格根据以下最新客户名单回答问题，不要编造名单里没有的客户。回答要简明扼要，条理清晰。\n\n当前客户名单：\n${clientSummary}`},{
              role:'user',
              content:cleanText
            }
          ]
        })
      });

      const data=await response.json();

      if(data.choices&&data.choices[0]){
        const aiText=data.choices[0].message.content;
        setMessages(prev=>[...prev,{id:Date.now()+1,sender:'ai',text:aiText}]);
      }  
      else{
          setMessages(prev=>[...prev,{id:Date.now()+1,sender:'ai',text:'AI没有回话，检查账户余额是否充足。'}]);
        }
      }
      catch(error){
        setMessages(prev=>[...prev,{id:Date.now()+1,sender:'ai',text:'网络开小差了，请稍后再试。'}]);
      }
      finally{
        setIsLoading(false);
      }
    };

    return (
      <div style={{background:'#fff',padding:'24px',borderRadius:'8px',display:'flex',flexDirection:"column",
        height:'calc(100vh - 140px)'}}>

          {/* 快捷提问按钮 */}
          <div style={{display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'16px'}}>
            {quickActions.map(action=>(
              <button key={action.label} onClick={()=>handleQuickClick(action)} style={{padding:'6px 12px',borderRadius:'16px',border:'1px solid #d1d5db', backgroundColor:'#f9fafb',color:'#374151',cursor:'pointer',fontSize:'13px'}}>
                {action.label}
              </button>
            ))}

            <button onClick={handleClearAll} style={{padding:'6px 12px',borderRadius:"16px",border:"1px solid #fca5a5", 
              backgroundColor:'#fef2f2',color:'#dc2626',cursor:'pointer',fontSize:'13px',marginLeft:'auto'}}>
                clear all
            </button>
          </div>

          {/* 聊天记录区 */}
          <div style={{flex:1,overflowY:'auto',border:'1px solid #e5e7eb',borderRadius:'8px',padding:'16px',backgroundColor:'#f8fafc',marginBottom:'16px',display:'flex',flexDirection:'column',gap:'12px'}}>
            {messages.map(message=>(
              <div key={message.id} 
                style={{
                  alignSelf:message.sender==='user'?'flex-end':'flex-start',
                  maxWidth:'75%',padding:'10px 14px',borderRadius:'10px',fontSize:'14px',lineHeight:'1.5',
                  backgroundColor:message.sender==='user'?'#3b82f6':'#fff',
                  color:message.sender==='user'?'#fff':'#1f2937',
                  border:message.sender==='user'?'none':'1px solid #e5e7eb',display:'flex',alignItems:'flex-start',gap:'10px'}}>
                <span style={{flex:'1',whiteSpace:'pre-wrap'}}>{message.text}</span>
                {message.id!==1&&(
                  <button onClick={()=>handleDeleteMessage(message.id)} title="delete this record" 
                    style={{background:'transparent',  border:'none',color:message.sender==='user'?'#dbeafe':'#9ca3af',cursor:'pointer',fontSize:'14px',padding:'0 2px',lineHeight:'1'}}>
                      ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* 底部输入框 */}
          <form onSubmit={handleSubmit} style={{display:'flex',gap:'10px',}}>

            <input type="text" placeholder="输入你想问的问题，例如：哪些客户已成交？" value={input} 
              onChange={e=>setInput(e.  target.value)} style={{flex:1,padding:'10px 14px',border:"1px solid #d1d5db",fontSize:'14px'}}/>

            <button type="submit" style={{padding:'10px 20px',borderRadius:'6px',border:'none',color:'#fff',
              backgroundColor:isLoading?'#9ca3af':'#3b82f6',   fontSize:'14px',fontWeight:'bold',   
              cursor:isLoading?'not-allowed':'pointer'}}>
            {isLoading?'Thinking...':'Send'}
            </button>

          </form>

      </div>
    );
  }